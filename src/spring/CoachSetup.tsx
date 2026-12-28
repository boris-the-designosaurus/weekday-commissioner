import { useState } from 'react'
import { Crown, Flame, Mountain, Sparkles, Sun, Waves, Zap, Mail, Copy, RefreshCw } from 'lucide-react'
import { coachColors, policies, teams, type Draft, type Club } from './model'
import { coachAccess, invitation, invitees } from './coach'

import { teamColors } from './teamColors'
import './coach.css'

const marks = [Waves, Zap, Mountain, Sun, Flame, Crown]
const localIdeas = [
  'Shore Breakers',
  'Voltage Club',
  'Summit Strikers',
  'Golden Hour',
  'The Fireballs',
  'Diamond Royals',
]
type Idea = { name: string; mark: number; color: number }
export function clubError(d: Draft) {
  const name = d.club.name.trim().replace(/\s+/g, ' ')
  if (!name) return 'Enter a working team name or choose a suggestion.'
  if (teams.some((t) => t.name.toLowerCase() === name.toLowerCase()))
    return 'That team name is taken. Try a different name.'
  return ''
}
export function ClubPreview({ club: c }: { club: Club }) {
  const Mark = marks[c.mark]
  const initials = c.name
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 3)
    .toUpperCase()
  return (
    <aside className="coach-preview" style={teamColors(c.color)}>
      <span>Spring ’27 kickball</span>
      {c.image ? (
        <img src={c.image} alt="Uploaded team logo" />
      ) : (
        <div className="coach-badge" style={{ color: c.color }}>
          <Mark size={76} strokeWidth={2.4} />
          <b>{initials || 'WC'}</b>
        </div>
      )}
      <h2>{c.name.trim() || 'Your team'}</h2>
      <small>Working draft</small>
      <blockquote>{c.message.trim() || 'Your join message will appear here.'}</blockquote>
      <strong>{policies[c.policy][0]}</strong>
    </aside>
  )
}
export function CoachSetup({
  draft: d,
  update,
  preview,
  logout,
  edit,
}: {
  draft: Draft
  update: (p: Partial<Club>) => void
  preview: boolean
  logout: () => void
  edit: () => void
}) {
  const c = d.club
  const [ideas, show] = useState<Idea[]>([])
  const [status, tell] = useState('')
  const [busy, wait] = useState(false)
  const [imageError, warn] = useState('')
  const { addresses, duplicates } = invitees(c.recipients, d.email)
  const returning = coachAccess(d.email) === 'returning'
  async function suggest() {
    wait(true)
    let suggestions: Idea[] = []
    if (import.meta.env.MODE !== 'client-demo') try {
      const res = await fetch('/api/spring27/coach-ideas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brief: c.theme }),
      })
      if (res.ok) suggestions = (await res.json()).ideas || []
    } catch {
      /* Local examples are available offline. */
    }
    if (suggestions.length) tell('AI suggestions · Choose a name and badge to edit.')
    else {
      tell('AI unavailable. Try one of these starter designs.')
      const start = ideas[0]?.name === localIdeas[0] ? 3 : 0
      suggestions = localIdeas
        .slice(start, start + 3)
        .map((name, i) => ({ name, mark: start + i, color: [0, 1, 3, 2, 4, 5][start + i] }))
    }
    show(suggestions)
    wait(false)
  }
  async function upload(file?: File) {
    if (!file) return
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 5000000)
      return warn('Choose a PNG, JPG or WebP up to 5 MB.')
    try {
      const bitmap = await createImageBitmap(file)
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = 320
      const scale = 320 / Math.max(bitmap.width, bitmap.height)
      const w = bitmap.width * scale,
        h = bitmap.height * scale
      canvas.getContext('2d')!.drawImage(bitmap, (320 - w) / 2, (320 - h) / 2, w, h)
      bitmap.close()
      update({ image: canvas.toDataURL('image/webp', 0.9) })
      warn('')
    } catch {
      warn('That image could not be opened. Choose another file.')
    }
  }
  const body = invitation(c, d.name)
  const mail =
    'mailto:?bcc=' +
    addresses.map(encodeURIComponent).join(',') +
    '&subject=' +
    encodeURIComponent('Join ' + c.name.trim() + ' · Spring kickball') +
    '&body=' +
    encodeURIComponent(body)
  if (d.step === 'identity')
    return (
      <>
        <div className="sr-deferred">
          <strong>{returning ? 'Welcome back, coach!' : 'You’re preapproved to coach!'}</strong>
          {returning
            ? 'Start with last season’s team or change it below. Your old roster won’t carry over.'
            : 'Start with a working name and logo.'}{' '}
          Everything stays editable. Nothing is published.
        </div>
        <label>
          Team name
          <input
            value={c.name}
            maxLength={32}
            placeholder="Give your team a working name"
            onChange={(e) => update({ name: e.target.value })}
          />
        </label>
        <div>
          <label>
            Team theme (optional)
            <input
              value={c.theme}
              maxLength={140}
              placeholder="Beach sunsets, bad puns…"
              onChange={(e) => update({ theme: e.target.value })}
            />
          </label>
          <button className="sr-wide coach-tool" type="button" disabled={busy} onClick={suggest}>
            <Sparkles size={17} />
            {busy ? 'Finding ideas…' : 'Suggest names & logos with AI'}
          </button>
          {status && <small role="status">{status}</small>}
          {ideas.map((i) => {
            const Icon = marks[i.mark]
            return (
              <button
                type="button"
                className="sr-wide coach-tool"
                key={i.name}
                onClick={() => update({ name: i.name, mark: i.mark, color: coachColors[i.color], image: '' })}
              >
                <Icon color={coachColors[i.color]} size={22} />
                {i.name}
              </button>
            )
          })}
        </div>
        <div>
          Team color
          <div className="coach-colors">
            {coachColors.map((color, i) => (
              <button
                key={color}
                type="button"
                aria-label={['Navy', 'Purple', 'Red', 'Green', 'Charcoal', 'Pink'][i]}
                aria-pressed={c.color === color}
                style={{ background: color }}
                onClick={() => update({ color })}
              />
            ))}
          </div>
        </div>
        <div>
          Team logo
          <div className="coach-tools">
            <button
              className="sr-wide coach-tool"
              type="button"
              onClick={() => update({ mark: (c.mark + 1) % marks.length, image: '' })}
            >
              <RefreshCw size={15} />
              Generate logo
            </button>
            <label className="coach-upload">
              Upload logo
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => {
                  void upload(e.target.files?.[0])
                  e.target.value = ''
                }}
              />
            </label>
          </div>
          {imageError && <div role="alert">{imageError}</div>}
        </div>
      </>
    )
  if (d.step === 'recruit')
    return (
      <>
        <p>How should players join once your team is live? You can change this before the season starts.</p>
        {Object.entries(policies).map(([key, [title, detail]]) => (
          <label className="coach-policy" key={key}>
            <input
              type="radio"
              name="policy"
              checked={c.policy === key}
              onChange={() => update({ policy: key as Club['policy'] })}
            />
            <span>
              <strong>{title}</strong>
              {detail}
            </span>
          </label>
        ))}
        <label>
          Join my team message
          <textarea maxLength={400} value={c.message} onChange={(e) => update({ message: e.target.value })} />
        </label>
      </>
    )
  if (d.step === 'invite')
    return (
      <>
        <p>
          Invite potential players now or leave this blank for later. You’ll review the message before opening your
          email app.
        </p>
        <label>
          Player emails (optional)
          <textarea
            placeholder="taylor@example.com, casey@example.com"
            value={c.recipients}
            maxLength={1600}
            onChange={(e) => update({ recipients: e.target.value })}
          />
        </label>
        <small>
          {addresses.length} recipients · Bcc keeps addresses private.
          {duplicates > 0 ? ' Duplicate addresses will be removed.' : ''}
        </small>
        <div className="sr-deferred">
          <strong>Invitation preview</strong>
          {body}
        </div>
      </>
    )
  const saved = d.step === 'club'
  return (
    <>
      <div className="sr-deferred">
        <strong>
          {saved ? (preview ? 'Preview only' : 'Draft saved on this device') : 'Nothing is final yet'}
        </strong>
        You’re approved to coach. Your team isn’t published, no spots are reserved and no payment has been taken.
      </div>
      <div className="sr-placement">
        <div>
          Team<b>{c.name}</b>
        </div>
        <div>
          Coach<b>{d.name}</b>
        </div>
        <div>
          Free agents<b>{policies[c.policy][0]}</b>
        </div>
        <div>
          Invitations<b>{addresses.length} prepared</b>
        </div>
      </div>
      <div className="coach-copy">{body}</div>
      {saved && (
        <>
          {addresses.length > 0 && !preview && (
            <a className="coach-mail" href={mail}>
              <Mail size={18} />
              Open invitations in email
            </a>
          )}
          {preview && <small>Sending is disabled in previews.</small>}
          {!preview && addresses.length > 0 && (
            <small>Check your Bcc list and press Send in your email app. Replies go directly to you.</small>
          )}
          <button
            type="button"
            className="sr-wide coach-tool"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(body)
                tell('Invitation copied.')
              } catch {
                tell('Select the invitation above to copy it.')
              }
            }}
          >
            <Copy size={16} />
            Copy invitation
          </button>
          {status && <small role="status">{status}</small>}
          <button className="sr-wide" type="button" onClick={edit}>
            Edit team & invitations
          </button>
          <button className="sr-link" type="button" onClick={logout}>
            Sign out
          </button>
        </>
      )}
    </>
  )
}
