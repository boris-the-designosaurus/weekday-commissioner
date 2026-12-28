import { useEffect, useLayoutEffect, useState, useCallback, useRef } from 'react'
import { Check, ChevronRight, X } from 'lucide-react'
import { fridayGames, gamesInProgress } from '../design-system/overview/GameDay'
import { useSeasonSchedule } from '../design-system/overview/seasonEdits'
import { teams, type Draft } from './model'
import './member.css'

type Post = {
  id: string
  author: string
  text: string
  created?: string
  liked: number
  likes: number
  replies: { author: string; text: string }[]
}
const asset = '/registration/spring/'
function timestamp(created?: string) {
  if (!created) return ''
  const date = new Date(created)
  const today = new Date()
  if (date.toDateString() === today.toDateString())
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
  today.setDate(today.getDate() - 1)
  if (date.toDateString() === today.toDateString()) return 'Yesterday'
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}
function gameDate(date: string) {
  const parts = date.match(/(\d+)\/(\d+)$/)
  return parts
    ? new Date(2027, Number(parts[1]) - 1, Number(parts[2])).toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
      })
    : date
}
function More({ children, onClick }: { children: string; onClick: () => void }) {
  return (
    <button className="member-more" onClick={onClick}>
      {children}
      <ChevronRight size={20} strokeWidth={3} />
    </button>
  )
}
function Composer({ label, send }: { label: string; send: (text: string) => void }) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        const value = String(new FormData(e.currentTarget).get('text')).trim()
        if (value) {
          send(value)
          e.currentTarget.reset()
        }
      }}
    >
      <input required name="text" aria-label={label} placeholder={label} maxLength={500} />
      <button>{label === 'Share with the league' ? 'Post' : 'Send'}</button>
    </form>
  )
}

export function Member({
  preview = false,
  draft: d,
  team,
  logout,
}: {
  preview?: boolean
  draft: Draft
  team: (typeof teams)[number]
  logout: () => void
}) {
  const [tab, show] = useState('Overview')
  const [welcome, dismiss] = useState(true)
  const [reply, respond] = useState('')
  const [expanded, expand] = useState(false)
  const waiver = useRef<HTMLDialogElement>(null)
  const [thread, open] = useState(0)
  const key = 'wc.spring27.member.' + d.key
  const coach = 'Coach ' + team.coach
  const senders = [coach, 'League Commissioner', 'League Commissioner']
  const received = ['9:27 AM', 'Yesterday', 'Mon']
  const navigation = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const nav = navigation.current
    const active = nav?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')
    if (!nav || !active) return
    const align = () => {
      const bounds = active.getBoundingClientRect()
      const x = bounds.left - nav.getBoundingClientRect().left + nav.scrollLeft
      nav.style.setProperty('--tab-x', x + 'px')
      nav.style.setProperty('--tab-width', bounds.width + 'px')
    }
    align()
    const observer = new ResizeObserver(align)
    nav.querySelectorAll('button').forEach((button) => observer.observe(button))
    active.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    window.scrollTo(0, 0)
    return () => observer.disconnect()
  }, [tab])
  const [posts, setPosts] = useState<Post[]>(() =>
    preview
      ? [
          {
            id: 'welcome',
            author: 'League Updates',
            text: d.name + ' joined the ' + team.name + '!',
            likes: 0,
            liked: 0,
            replies: [],
          },
        ]
      : [],
  )
  const [feedError, setFeedError] = useState('')
  const sequence = useRef(0)
  const feed = useCallback(
    async (action = 'read', post?: string, text?: string) => {
      if (preview) {
        if (action === 'read') return
        const author = d.name
        if (action === 'post' && text) {
          const item = { id: crypto.randomUUID(), author, text, likes: 0, liked: 0, replies: [] }
          setPosts((items) => [item, ...items])
        } else
          setPosts((items) =>
            items.map((item) => {
              if (item.id !== post) return item
              if (action === 'reply' && text) return { ...item, replies: [...item.replies, { author, text }] }
              const liked = Number(action === 'like')
              return { ...item, liked, likes: liked }
            }),
          )
        return
      }
      const id = ++sequence.current
      try {
        const res = await fetch('/api/spring27/feed', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ key: d.key, action, post, text }),
        })
        const result = await res.json()
        if (id !== sequence.current) return
        if (!res.ok) throw new Error(result.error)
        setPosts(result.posts)
        setFeedError('')
      } catch {
        setFeedError('Unable to update the feed. Try again.')
      }
    },
    [d.key, d.name, preview],
  )
  useEffect(() => {
    if (tab !== 'Overview') return
    const refresh = () => {
      void feed()
    }
    refresh()
    window.addEventListener('focus', refresh)
    return () => window.removeEventListener('focus', refresh)
  }, [feed, tab])
  const [messages, setMessages] = useState<string[][]>(() => {
    const saved = preview ? null : JSON.parse(localStorage.getItem(key + '.messages') || 'null')
    return [
      saved?.[0] ?? [
        'Hey ' + team.name + '! Please arrive 15 minutes early Friday at Cabrillo Field. Bring cleats and water!',
      ],
      saved?.[1] ?? ['Pick up your team shirt before your first game.'],
      saved?.[2] ?? ['Welcome to the season! Check your team tab to meet the crew.'],
    ]
  })
  useEffect(() => {
    if (!preview) localStorage.setItem(key + '.messages', JSON.stringify(messages))
  }, [key, messages, preview])
  const { schedule } = useSeasonSchedule()
  const games = schedule.weeks.flatMap((w) => w.games).filter((g) => [g.home, g.away].includes(team.name))
  const final = gamesInProgress.find(
    (g) => g.result?.status === 'final' && [g.home.name, g.away.name].includes(team.name),
  )
  const next = games.find((g) => !final || g.home !== final.home.name || g.away !== final.away.name)
  const standings = gamesInProgress
    .flatMap((game) =>
      [game.home, game.away].map((side) => {
        const final = game.result?.status === 'final' ? game.result : null
        const difference = final ? (final.homeScore - final.awayScore) * (side === game.home ? 1 : -1) : 0
        return {
          name: side.name,
          wins: Number(difference > 0),
          losses: Number(difference < 0),
          ties: Number(!!final && difference === 0),
        }
      }),
    )
    .sort((a, b) => b.wins - a.wins || a.losses - b.losses || a.name.localeCompare(b.name))
  const result =
    final?.result?.status === 'final'
      ? final.home.name + ' ' + final.result.homeScore + ' – ' + final.result.awayScore + ' ' + final.away.name
      : 'No results yet'
  const logo = (name: string) =>
    '/' +
    (teams.find((t) => t.name === name)?.logo ||
      'overview/' + fridayGames.flatMap((g) => [g.home, g.away]).find((t) => t.name === name)?.image)
  const avatar = (author: string) =>
    author === 'League Updates'
      ? '/home/crest.svg'
      : author === coach
        ? '/registration/spring/alex.png'
        : author === 'League Commissioner'
          ? '/overview/mail/ProfileImage.png'
          : author === d.name
            ? asset + 'member.png'
            : asset + 'avatar.png'
  return (
    <div className="member">
      <header>
        <b>
          <img src={logo(team.name)} alt="" />
          {team.name}
        </b>
        <nav ref={navigation} aria-label="Member navigation">
          <span className="member-pill" aria-hidden="true" />
          {['Overview', 'Schedule & Results', 'My team', 'Standings', 'Messages'].map((name) => (
            <button key={name} aria-pressed={tab === name} onClick={() => show(name)}>
              {name}
            </button>
          ))}
        </nav>
        <div className="member-account">
          <img src={asset + 'member.png'} alt={d.name} />
          <button onClick={logout}>Logout</button>
        </div>
      </header>
      <main>
        <img src="/registration/spring/overview.svg" width="48" alt="" />
        <h1>{tab}</h1>
        {tab === 'Overview' && (
          <>
            {welcome && (
              <section className="member-welcome">
                <img src={logo(team.name)} alt="" />
                <button aria-label="Dismiss welcome" onClick={() => dismiss(false)}>
                  <X size={16} />
                </button>
                <h2>You’re on the team! 🎉</h2>
                <p>Welcome to the {team.name}. Your season starts here.</p>
              </section>
            )}
            <section className="member-requirements" aria-label="Outstanding requirements">
              {d.waiver ? (
                <span className="member-complete">
                  <Check size={24} />
                </span>
              ) : (
                <img src={asset + 'warning.svg'} alt="" />
              )}
              <div>
                <b>{d.waiver ? 'All requirements complete' : 'Before you play: sign your waiver'}</b>
                <p>
                  {d.waiver
                    ? 'Waiver signed, age confirmed and emergency contact saved.'
                    : 'Your release of liability is still outstanding.'}
                </p>
              </div>
              <More onClick={() => waiver.current?.showModal()}>{d.waiver ? 'View waiver' : 'Sign waiver'}</More>
            </section>
            <dialog ref={waiver} className="member-waiver">
              <h2>Liability Waiver · Demo</h2>
              <p>
                I understand that kickball involves risks of injury. I voluntarily participate, accept those risks
                and release the league and its organizers from liability to the extent permitted by law.
              </p>
              <p>{d.waiver ? 'Signed by ' + d.name : 'Contact the commissioner to complete your waiver.'}</p>
              <button onClick={() => waiver.current?.close()}>Close</button>
            </dialog>
            <section className="member-game">
              <small>YOUR NEXT GAME</small>
              {next ? (
                <>
                  <h2>
                    <span>
                      {next.home}
                      <img src={logo(next.home)} alt="" />
                    </span>
                    <b>VS</b>
                    <span>
                      <img src={logo(next.away)} alt="" />
                      {next.away}
                    </span>
                  </h2>
                  <p>
                    {gameDate(next.date)} {next.time} {next.field}
                  </p>
                </>
              ) : (
                <p>Schedule coming soon</p>
              )}
              <More onClick={() => show('Schedule & Results')}>View full schedule</More>
              {final && (
                <p>
                  <b>Latest result</b> · {result}
                </p>
              )}
            </section>
          </>
        )}
        {tab === 'Schedule & Results' && (
          <section>
            <h2>Latest result</h2>
            <p>{result}</p>
            {games.map((g, i) => (
              <p key={i}>
                {g.date} · {g.home} vs {g.away} · {g.time} · {g.field}
              </p>
            ))}
          </section>
        )}
        {tab === 'My team' && (
          <section>
            <h2>{team.name}</h2>
            <p>
              {coach} · {team.style} · {team.color}
            </p>
            <p>{team.quote}</p>
            <p>
              Your shirt · {d.size} {d.personalized && d.lettering} {d.numbered && d.number}
            </p>
          </section>
        )}
        {tab === 'Standings' && (
          <section>
            <h2>League standings</h2>
            <table>
              <thead>
                <tr>
                  <th>Team</th>
                  <th>W</th>
                  <th>L</th>
                  <th>T</th>
                </tr>
              </thead>
              <tbody>
                {standings.map((row) => (
                  <tr key={row.name}>
                    <td>{row.name}</td>
                    <td>{row.wins}</td>
                    <td>{row.losses}</td>
                    <td>{row.ties}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
        {(tab === 'Overview' || tab === 'Messages') && (
          <section className="member-messages">
            <div className="member-heading">
              <h2>{tab === 'Overview' ? 'Messages' : 'Private messages'}</h2>
              {tab === 'Overview' && <More onClick={() => show('Messages')}>View messages</More>}
            </div>
            {senders.map((name, i) => (
              <button
                key={i}
                className="member-message"
                onClick={() => {
                  open(i)
                  show('Messages')
                }}
              >
                <img src={avatar(name)} alt="" />
                <span>
                  <span className="member-byline">
                    <b>{name}</b>
                    <small>{messages[i].length > 1 ? 'You replied' : received[i]}</small>
                  </span>
                  {messages[i].at(-1)}
                </span>
              </button>
            ))}
            {tab === 'Messages' && (
              <div key={thread}>
                <h3>{senders[thread]}</h3>
                {messages[thread].map((m, i) => (
                  <p key={i}>
                    {i ? 'You · ' : ''}
                    {m}
                  </p>
                ))}
                <Composer
                  label="Private reply"
                  send={(text) => setMessages(messages.map((list, i) => (i === thread ? [...list, text] : list)))}
                />
              </div>
            )}
          </section>
        )}
        {tab === 'Overview' && (
          <section className="member-feed">
            <div className="member-heading">
              <h2>League feed</h2>
              <More onClick={() => expand(!expanded)}>{expanded ? 'Show less' : 'View all feeds'}</More>
            </div>
            {expanded && <Composer label="Share with the league" send={(text) => feed('post', undefined, text)} />}
            {feedError && <p role="alert">{feedError}</p>}
            {(expanded ? posts : posts.slice(0, 3)).map((post) => (
              <article key={post.id}>
                <img src={avatar(post.author)} alt="" />
                <div>
                  <div className="member-byline">
                    <b>{post.author}</b>
                    <small>{timestamp(post.created)}</small>
                  </div>
                  {post.text}
                  <div className="member-reactions">
                    <button
                      aria-label="Like post"
                      aria-pressed={!!post.liked}
                      onClick={() => feed(post.liked ? 'unlike' : 'like', post.id)}
                    >
                      <img src={asset + 'like.svg'} alt="" /> {post.likes}
                    </button>
                    <button
                      aria-label="Reply"
                      aria-expanded={reply === post.id}
                      onClick={() => respond(reply === post.id ? '' : post.id)}
                    >
                      <img src={asset + 'replies.svg'} alt="" /> {post.replies.length}
                    </button>
                  </div>
                  {(expanded || reply === post.id) &&
                    post.replies.map((r, j) => (
                      <p key={j}>
                        <b>{r.author}</b> {r.text}
                      </p>
                    ))}
                  {reply === post.id && (
                    <Composer
                      label="Write a reply"
                      send={(text) => {
                        feed('reply', post.id, text)
                      }}
                    />
                  )}
                </div>
              </article>
            ))}
          </section>
        )}
        <small>Demo · Private replies stay in this browser.</small>
      </main>
    </div>
  )
}
