// Run with node --test server/spring.test.mjs on Node 24.
import test from 'node:test'
import assert from 'node:assert/strict'
import { springCheckout, springFeed, springOpenings } from './spring.ts'
import { newDraft } from '../src/spring/model.ts'
process.env.WC_SPRING_DB = ':memory:'
function applicant() {
  const draft = newDraft()
  return {
    ...draft,
    email: draft.key + '@example.com',
    team: 'Ball Busters',
    gender: 'Woman',
    name: 'Sam',
    size: 'M',
    contact: 'Alex',
    relationship: 'Friend',
    adult: true,
    waiver: true,
    phone: '8055550100',
    emergency: '8055550101',
  }
}
test('declines can retry, payments are idempotent by token and unique by email', () => {
  const draft = { ...applicant(), personalized: true, lettering: 'Rivera' }
  assert.match(springCheckout({ draft, method: 'decline' }).error, /declined/)
  const paid = springCheckout({ draft, method: 'test-card' })
  assert.equal(paid.amount, 50)
  assert.equal(paid.state, 'member')
  assert.ok(paid.receipt)
  assert.equal(springCheckout({ draft, method: 'test-google' }).receipt, paid.receipt)
  const duplicate = { ...draft, key: crypto.randomUUID(), email: draft.email.toUpperCase() }
  assert.match(springCheckout({ draft: duplicate, method: 'test-card' }).error, /already/)
  const feed = springFeed({ key: draft.key, action: 'read' })
  assert.equal(feed.posts.length, 1)
  assert.equal(feed.posts[0].author, 'League Updates')
})
test('required fields block checkout and approval requests cannot pay or access the feed', () => {
  const draft = applicant()
  for (const patch of [
    { waiver: false },
    { adult: false },
    { emergency: '' },
    { contact: '' },
    { size: '' },
    { gender: '' },
    { team: '' },
  ]) {
    assert.ok(springCheckout({ draft: { ...draft, ...patch }, method: 'test-card' }).error)
  }
  for (const role of ['coach', 'existing_team']) {
    const request = { ...application(), role }
    assert.ok(springCheckout({ draft: request, method: 'test-card' }).error)
    const pending = springCheckout({ draft: request, method: 'request' })
    assert.equal(pending.state, 'pending')
    assert.equal(pending.amount, 0)
    assert.ok(springFeed({ key: request.key, action: 'read' }).error)
  }
})
test('standard test payment and shared feed support posts, reactions and replies', () => {
  const a = applicant(),
    b = applicant()
  for (const draft of [a, b]) assert.equal(springCheckout({ draft, method: 'test-google' }).amount, 40)
  const post = springFeed({ key: a.key, action: 'post', text: 'Hello!' }).posts[0].id
  springFeed({ key: b.key, action: 'like', post })
  springFeed({ key: b.key, action: 'reply', post, text: 'Welcome!' })
  const result = springFeed({ key: a.key, action: 'read' }).posts[0]
  assert.equal(result.likes, 1)
  assert.equal(result.replies[0].text, 'Welcome!')
})

function application() {
  return {
    ...applicant(),
    role: 'existing_team',
    team: 'Aquaholics',
    request: 'Aquaholics',
    backup: 'Ball Busters',
    paymentMethod: 'test-card',
  }
}
test('review requires a distinct backup and charges once after placement', () => {
  const draft = { ...application(), personalized: true, lettering: 'Rivera' }
  for (const patch of [
    { backup: '' },
    { backup: draft.team },
    { team: 'Ball Busters' },
    { paymentMethod: 'decline' },
  ]) {
    assert.ok(springCheckout({ draft: { ...draft, ...patch }, method: 'request' }).error)
  }
  const pending = springCheckout({ draft, method: 'request' })
  assert.equal(pending.amount, 0)
  assert.equal(springCheckout({ draft, method: 'request' }).receipt, pending.receipt)
  const member = springCheckout({ draft, method: 'demo-approve' })
  assert.equal(member.amount, 50)
  assert.equal(member.draft.lettering, 'Rivera')
  assert.equal(member.draft.team, draft.team)
  assert.equal(member.draft.paymentMethod, 'test-card')
  assert.equal(member.receipt, pending.receipt)
  assert.deepEqual(springCheckout({ draft, method: 'demo-approve' }), member)
})
test('instant backup waits until first choice declines', () => {
  const draft = application()
  assert.equal(springCheckout({ draft, method: 'request' }).amount, 0)
  const placed = springCheckout({ draft, method: 'demo-decline' })
  assert.equal(placed.draft.team, draft.backup)
  assert.equal(placed.amount, 40)
  assert.deepEqual(springCheckout({ draft, method: 'demo-decline' }), placed)
  assert.equal(
    springFeed({ key: draft.key, action: 'read' }).posts.filter((p) => p.id === placed.receipt).length,
    1,
  )
})
test('full teams disappear and stale primary and backup selections cannot register', () => {
  const team = 'The Pregame'
  const spots = springOpenings().find((t) => t.name === team).spots
  const direct = () => ({ ...application(), team, request: team, backup: '' })
  for (let i = 0; i < spots; i++) assert.equal(springCheckout({ draft: direct(), method: 'test-card' }).amount, 40)
  assert.ok(!springOpenings().some((t) => t.name === team))
  assert.match(springCheckout({ draft: direct(), method: 'test-card' }).error, /no longer accepting/)
  assert.match(
    springCheckout({ draft: { ...application(), backup: team }, method: 'request' }).error,
    /no longer accepting/,
  )
})
