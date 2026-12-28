import { DatabaseSync } from 'node:sqlite'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'
import { initialRoster, leagueTeams, rosterCapacity } from '../src/design-system/overview/teamRosters.ts'
import { fee, upgrade, validation, teamByName, type Draft } from '../src/spring/model.ts'

let database: DatabaseSync
function store() {
  if (!database) {
    database = new DatabaseSync(process.env.WC_SPRING_DB || join(homedir(), '.weekday-spring27-test.sqlite'))
    database.exec(`
      CREATE TABLE IF NOT EXISTS spring27 (
        email TEXT PRIMARY KEY, token TEXT UNIQUE NOT NULL, receipt TEXT UNIQUE NOT NULL,
        state TEXT NOT NULL, amount INTEGER NOT NULL, details TEXT NOT NULL, created TEXT DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE IF NOT EXISTS spring_posts (id TEXT PRIMARY KEY, parent TEXT REFERENCES spring_posts(id), author TEXT, body TEXT);
      CREATE TABLE IF NOT EXISTS spring_post_times (post TEXT PRIMARY KEY REFERENCES spring_posts(id), created TEXT DEFAULT CURRENT_TIMESTAMP);
      CREATE TRIGGER IF NOT EXISTS timestamp_post AFTER INSERT ON spring_posts WHEN NEW.parent IS NULL
      BEGIN
        INSERT INTO spring_post_times(post) VALUES (NEW.id);
      END;
      CREATE TABLE IF NOT EXISTS spring_likes (post TEXT REFERENCES spring_posts(id), member TEXT, PRIMARY KEY(post,member));
      CREATE TRIGGER IF NOT EXISTS welcome AFTER INSERT ON spring27 WHEN NEW.state='member'
      BEGIN
        INSERT INTO spring_posts VALUES (NEW.receipt,NULL,'League Updates',
          json_extract(NEW.details,'$.name') || ' joined the ' || json_extract(NEW.details,'$.team') || '!');
      END;
      CREATE TRIGGER IF NOT EXISTS welcome_approved AFTER UPDATE OF state ON spring27
      WHEN OLD.state='pending' AND NEW.state='member'
      BEGIN
        INSERT INTO spring_posts VALUES (NEW.receipt,NULL,'League Updates',
          json_extract(NEW.details,'$.name') || ' joined the ' || json_extract(NEW.details,'$.team') || '!');
      END;
      CREATE TABLE IF NOT EXISTS spring_help (token TEXT PRIMARY KEY, email TEXT, message TEXT);
    `)
  }
  return database
}

export function springOpenings() {
  const counts = store()
    .prepare(
      "SELECT json_extract(details,'$.team') AS team, count(*) AS n FROM spring27 WHERE state='member' GROUP BY team",
    )
    .all()
  return leagueTeams.flatMap(({ name }) => {
    const team = teamByName(name === 'Baby got bunt' ? 'Baby Got Bunt' : name)
    if (!team?.accepting) return []
    const initial = initialRoster.filter((player) => player.team === name).length
    const spots = rosterCapacity - initial - Number(counts.find((row) => row.team === team.name)?.n ?? 0)
    return spots > 0 ? [{ name: team.name, spots }] : []
  })
}

const price = (draft: Draft) => fee + (draft.personalized ? upgrade : 0)

// The registration and simulated payment receipt are one atomic record. Never accept card details.
export function springCheckout(body: { draft: Draft; method: string }) {
  const { draft: d, method } = body
  if (
    !d ||
    typeof d.key !== 'string' ||
    !/^[a-f0-9-]{36}$/.test(d.key) ||
    typeof d.email !== 'string' ||
    !/^\S+@\S+\.\S+$/.test(d.email.trim())
  )
    return { error: 'Enter a valid email address.' }
  const email = d.email.trim().toLowerCase()
  const db = store()
  if (method === 'help') {
    if (typeof d.help !== 'string' || !d.help.trim()) return { error: 'Enter a question.' }
    db.prepare('INSERT OR REPLACE INTO spring_help VALUES (?,?,?)').run(d.key, email, d.help)
    return { state: 'help' }
  }
  const existing = () =>
    db
      .prepare('SELECT token, receipt, state, amount, details FROM spring27 WHERE email=? OR token=?')
      .get(email, d.key)
  function result(row: ReturnType<typeof existing>) {
    if (!row || row.token !== d.key)
      return {
        error:
          'This email already has a Spring 2027 registration. Return to the original browser to continue. No charge was made.',
      }
    return { receipt: row.receipt, state: row.state, amount: row.amount, draft: JSON.parse(String(row.details)) }
  }
  const previous = existing()
  // Simulate a coach response in the local test checkout, using only the stored request.
  if (
    previous?.state === 'pending' &&
    previous.token === d.key &&
    ['demo-approve', 'demo-decline'].includes(method)
  ) {
    const saved = JSON.parse(String(previous.details))
    if (saved.role !== 'existing_team' || !saved.backup || saved.team !== d.team) return result(previous)
    const backup = method === 'demo-decline'
    if (backup && saved.team === saved.backup) return result(previous)
    const placement = backup ? saved.backup : saved.team
    if (!springOpenings().some((t) => t.name === placement))
      return { error: 'This team is full. No charge was made.' }
    const confirmed = !backup || teamByName(placement)?.autoApprove
    const details = JSON.stringify({ ...saved, team: placement })
    const update = db.prepare(
      "UPDATE spring27 SET state=?, amount=?, details=? WHERE token=? AND state='pending' AND json_extract(details,'$.team')=?",
    )
    update.run(confirmed ? 'member' : 'pending', confirmed ? price(saved) : 0, details, d.key, saved.team)
    return result(existing())
  }
  if (previous) return result(previous)
  const error = validation(d)
  if (error) return { error }
  const direct = d.role === 'existing_team'
  const pending = d.role === 'coach' || (direct && !teamByName(d.request)?.autoApprove)
  if (direct) {
    const openings = springOpenings()
    if (![d.request, ...(pending ? [d.backup] : [])].every((name) => openings.some((t) => t.name === name)))
      return {
        error:
          'A selected team is no longer accepting players. Go back to choose another team. No charge was made.',
      }
    if (pending && !['test-card', 'test-google'].includes(d.paymentMethod))
      return { error: 'Select a valid test payment method. No charge was made.' }
  }
  if (pending ? method !== 'request' : !['test-card', 'test-google', 'decline'].includes(method))
    return { error: 'Choose a test payment method.' }
  if (method === 'decline')
    return { error: 'Test card declined. No charge was made. Choose a different test card and try again.' }
  const amount = pending ? 0 : price(d)
  db.prepare(
    'INSERT INTO spring27(email,token,receipt,state,amount,details) VALUES (?,?,?,?,?,?) ON CONFLICT DO NOTHING',
  ).run(
    email,
    d.key,
    randomUUID(),
    pending ? 'pending' : 'member',
    amount,
    JSON.stringify({ ...d, email, method, waiverVersion: 'demo-1' }),
  )
  return result(existing())
}

// Access to the demo feed requires the private token of a completed registration.
export function springFeed({
  key,
  action,
  text,
  post,
}: {
  key: string
  action: string
  text?: string
  post?: string
}) {
  const db = store()
  const account = db.prepare("SELECT details, receipt FROM spring27 WHERE token=? AND state='member'").get(key)
  if (!account) return { error: 'Complete registration before opening the feed.' }
  const author = String(JSON.parse(String(account.details)).name)
  const member = String(account.receipt)
  const message = text?.trim()
  if (action === 'post' || action === 'reply') {
    if (!message || message.length > 500) return { error: 'Enter a message up to 500 characters.' }
    if (action === 'reply' && !post) return { error: 'Choose a post.' }
    db.prepare('INSERT INTO spring_posts (id,parent,author,body) VALUES (?,?,?,?)').run(
      randomUUID(),
      action === 'reply' ? post! : null,
      author,
      message,
    )
  }
  if (post && action === 'like') db.prepare('INSERT OR IGNORE INTO spring_likes VALUES (?,?)').run(post, member)
  if (post && action === 'unlike')
    db.prepare('DELETE FROM spring_likes WHERE post=? AND member=?').run(post, member)
  const rows = db
    .prepare(
      `SELECT id,author,body as text,
     strftime('%Y-%m-%dT%H:%M:%SZ', COALESCE(t.created, r.created)) AS created,
     (SELECT COUNT(*) FROM spring_likes WHERE post=p.id) as likes,
     EXISTS(SELECT 1 FROM spring_likes WHERE post=p.id AND member=?) as liked
     FROM spring_posts p
     LEFT JOIN spring_post_times t ON t.post=p.id
     LEFT JOIN spring27 r ON r.receipt=p.id
     WHERE parent IS NULL ORDER BY p.rowid DESC LIMIT 100`,
    )
    .all(member)
  const replies = db.prepare('SELECT author,body as text FROM spring_posts WHERE parent=? ORDER BY rowid')
  return { posts: rows.map((row) => ({ ...row, replies: replies.all(row.id) })) }
}
