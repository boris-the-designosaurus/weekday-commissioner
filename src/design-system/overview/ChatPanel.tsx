import { WebsiteSettings } from './WebsiteSettings'
import { useSeasonSchedule, openingGameOf, longGameDate } from './seasonEdits'
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { NeedsAttention, type Issue } from './NeedsAttention'
import { Scan, X } from 'lucide-react'
import type { WebsiteSelection } from './websiteSelection'

export function ChatPanel({ editing, selection, setSelection, websiteOpen, announcementSent, messagesOpen, openMessages, playerCount, freeAgents, onIssue, onReview, playersOpen, builder, scheduleOpen, schedulePublished, eligibleCount = 7 }: { editing?: boolean; selection?: WebsiteSelection | null; setSelection?: (value: WebsiteSelection | null) => void; websiteOpen?: boolean; announcementSent: boolean; messagesOpen: boolean; openMessages: () => void; playerCount: number; scheduleOpen?: boolean; schedulePublished?: boolean; builder?: { pending: number; assigned: number; totalPlayers: number; startingFreeAgents: number; openSchedule: () => void; apply: () => void; cancel: () => void }; eligibleCount?: number; playersOpen?: boolean; onReview?: () => void; freeAgents: number; onIssue: (issue: Issue) => void }) {
  const { schedule } = useSeasonSchedule()
  const first = openingGameOf(schedule)
  const complete = builder && builder.pending === 0 && eligibleCount === 0
  const [tab, setTab] = useState('Chat')
  const description = useRef<HTMLTextAreaElement>(null)
  useLayoutEffect(() => {
    if (selection) setTab('Chat')
  }, [selection?.element])
  useLayoutEffect(() => {
    if (selection && tab === 'Chat') description.current?.focus({ preventScroll: true })
  }, [selection?.element, tab])
  const reviewVisible = tab === 'Chat' && !!builder?.pending
  const switchRef = useRef<HTMLDivElement>(null)

  const page = websiteOpen ? 'website' : messagesOpen ? 'messages' : scheduleOpen ? 'schedule' : builder ? 'teams' : playersOpen ? 'players' : 'overview'
  const [pending, setPending] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  const transcript = useRef<HTMLDivElement>(null)
  const follow = useRef(true)
  const lastScrollTop = useRef(0)
  const freeAgentPrompt = `Show me the ${eligibleCount} free agents.`
  let prompt = ''
  let send: (() => void) | undefined
  if ((messagesOpen || websiteOpen) && announcementSent) {
    prompt = 'show me the overview page when the season is underway'
    send = () => window.location.assign('?flow=overview')
  } else if (websiteOpen || (scheduleOpen && schedulePublished)) {
    prompt = 'Show me the announcement.'
    send = openMessages
  } else if (complete) {
    prompt = 'Build my season schedule'
    send = builder.openSchedule
  } else if (onReview && !messagesOpen && !builder && !scheduleOpen) {
    prompt = playersOpen ? 'Show me the team assignments.' : freeAgentPrompt
    send = onReview
  }

  useLayoutEffect(() => {
    const group = switchRef.current
    const selected = group?.querySelector<HTMLButtonElement>('button[aria-pressed="true"]')
    if (!group || !selected) return

    const alignIndicator = () => {
      group.style.setProperty('--indicator-left', selected.offsetLeft + 'px')
      group.style.setProperty('--indicator-width', selected.offsetWidth + 'px')
    }
    alignIndicator()
    const observer = new ResizeObserver(alignIndicator)
    group.querySelectorAll('button').forEach(button => observer.observe(button))
    return () => observer.disconnect()
  }, [tab])

  const reply = websiteOpen ? <div className="season-brief" role="status">
    <strong>{schedulePublished ? 'Your Spring ’27 schedule is live!' : 'Your Spring ’27 website is ready for review.'}</strong>
    <p>{schedulePublished ? 'Players can now view their schedules on the league website.' : 'Preview the homepage and schedule on desktop or phone.'} {announcementSent ? 'Your announcement has been sent.' : `I've drafted an announcement for all ${playerCount} players so they know where and when to play.`}</p>
  </div> : messagesOpen ? <div className="season-brief" role="status">
    {announcementSent ? <>
      <strong>Your announcement has been sent.</strong>
      <p>Once the season starts, Overview shows the game-day schedule.</p>
    </> : <>
    <strong>Your announcement is ready for review.</strong>
    <p>I’ve drafted an email for all {playerCount} registered players.</p>
    <ul><li>✓ {schedule.published ? 'Published season schedule' : 'Season schedule'}</li><li>✓ Opening night details</li><li>✓ Meet &amp; greet and shirt pickup</li></ul>
    <p>Everything is ready to send. (Click the black send button)</p>
    </>}
  </div> : scheduleOpen ? <div className="season-brief" role="status">
        <strong>{schedulePublished ? 'Your Spring ’27 schedule is published' : 'Spring ’27 schedule ready for review'}</strong>
        <p>Using last season’s settings.</p>
        <ul>{['6 games per team', 'No conflicts or byes', 'Fields assigned'].map(item => <li key={item}>✓ {item}</li>)}</ul>
        <p>First game starts {longGameDate(first)} at {first.time}.</p>
        {!schedulePublished && <strong>Publish to share with players, or ask for changes.</strong>}
      </div> : complete ? <div className="tb-assignment-confirmation" role="status">
        <strong>All {builder.startingFreeAgents} free agents now have teams!</strong>
        <p>All {builder.totalPlayers} registered players have been assigned. No free agents left to place.</p>
        <p>Next, I can build your season schedule using last season’s settings.</p>
      </div> : onReview ? <div className="wc-opening-brief">
        {builder ? <>
          <strong>{builder.pending ? 'Team assignments ready for review' : 'Team assignments applied'}</strong>
          <p>{builder.pending ? `I've matched ${builder.assigned} free agents with teams.` : 'The player list and registration counts reflect your assignments.'}</p>
          {builder.pending > 0 && <ul className="tb-checks"><li>✓ Balanced experience levels</li><li>✓ Honored player preferences</li><li>✓ Prioritized teams with open spots</li></ul>}
        </> : playersOpen && eligibleCount === 0 ? <strong>All free agents have team assignments.</strong> : playersOpen ? <>
          <strong>{eligibleCount} free agents are ready to play</strong>
          <p>These players have signed their waivers and paid.</p>
          <p>I've proposed team assignments based on roster needs, experience levels and player preferences.</p>
        </> : <>
        <strong>Opening day in 14 days</strong>
        <p>You have 56 registrations, five more than this time last year. Two waivers and one payment are still pending.</p>
        <p>{eligibleCount ? `I've prepared team assignments for all ${eligibleCount} free agents. They're ready for your review.` : 'All free agents have team assignments.'}</p>
        </>}
      </div> : <>
        <strong>Game day! First pitch at 6:15 PM</strong>
        <ul className="wc-chat-brief">
          <li><img alt="" src="/overview/chat-check.svg" />All six games have a ref assigned.</li>
          <li><img alt="" src="/overview/chat-check.svg" />Every ref team is free during its assignment.</li>
          <li><span className="wc-clock"><img alt="" src="/overview/chat-clock.svg" /><img alt="" src="/overview/chat-clock-hand.svg" /></span>Ref reminders go out automatically at 3:00 PM.</li>
        </ul>
        <strong>Nothing needs your attention right now.</strong>
        <p className="wc-chat-milestone"><img alt="" src="/overview/chat-award.svg" />Attendance goal reached</p>
      </>
  type Message = { user?: boolean; brief?: boolean; published?: boolean; content: ReactNode }
  const [messages, setMessages] = useState<Message[]>(() => [{ brief: true, content: reply }])
  const turns: { start: number; messages: Message[] }[] = []
  messages.forEach((message, i) => {
    const last = turns[turns.length - 1]
    if (last?.messages.length === 1 && last.messages[0].user && !message.user) last.messages.push(message)
    else turns.push({ start: i, messages: [message] })
  })
  const context = [page, !!complete, !!builder?.pending, !!scheduleOpen && !!schedulePublished].join('-')
  const previous = useRef(context)
  // Capture the reply when the workspace changes so earlier turns keep their original wording.
  useLayoutEffect(() => {
    if (previous.current === context) return
    previous.current = context
    window.clearTimeout(timer.current)
    timer.current = undefined
    setPending(false)
    const published = websiteOpen || (scheduleOpen && schedulePublished)
    if (published) follow.current = true
    setMessages(history => [...history, { brief: true, published, content: reply }])
  }, [context, reply, scheduleOpen, schedulePublished, websiteOpen])
  useLayoutEffect(() => () => window.clearTimeout(timer.current), [])
  useLayoutEffect(() => {
    const body = transcript.current
    if (tab !== 'Chat' || !body || !follow.current) return
    const turn = body.querySelector<HTMLElement>('.wc-chat-turn:last-child[data-align-top]')
    const inset = parseFloat(getComputedStyle(body).paddingTop)
    const waiting = body.querySelector<HTMLElement>('.wc-chat-turn:last-child[data-continuation] .wc-chat-typing')
    const top = turn
      ? body.scrollTop + turn.getBoundingClientRect().top - body.getBoundingClientRect().top - inset
      : waiting
        ? body.scrollTop + Math.max(0, waiting.getBoundingClientRect().bottom - body.getBoundingClientRect().bottom + inset)
        : body.scrollHeight
    body.scrollTo({
      top,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }, [messages, pending, tab])

  function sendDescription() {
    if (!selection?.description.trim()) return
    const { page, label, description } = selection
    follow.current = true
    setMessages(history => [...history, { user: true, content: <>
      <strong className="website-request">{page} · {label}</strong>{description.trim()}
    </> }])
    setSelection?.(null)
  }

  function sendMessage(text: string, action?: () => void) {
    if (!action || timer.current !== undefined) return
    follow.current = true
    setMessages(history => {
      const last = history[history.length - 1]
      const snapshot = last.brief ? [...history.slice(0, -1), { ...last, content: reply }] : history
      return [...snapshot, { user: true, content: text }]
    })
    setPending(true)
    timer.current = window.setTimeout(() => {
      timer.current = undefined
      setPending(false)
      action()
    }, 480)
  }
  return <>
    <header className="wc-chat-header"><div ref={switchRef} role="group" aria-label="Assistant views">
      {['Chat', 'Tasks', 'Settings'].map(name => <button key={name} aria-pressed={tab === name} onClick={() => setTab(name)}>{name}</button>)}
    </div></header>
    <div key={tab} ref={transcript} onScroll={e => {
      const body = e.currentTarget
      if (body.scrollHeight - body.clientHeight - body.scrollTop < 32) follow.current = true
      else if (body.scrollTop < lastScrollTop.current) follow.current = false
      lastScrollTop.current = body.scrollTop
    }} className="wc-chat-body">
      {tab === 'Chat' && <div className="wc-chat-thread" role="log" aria-label="Conversation">
        {turns.map(turn => <div key={turn.start} className="wc-chat-turn" data-align-top={turn.messages.length === 2 || turn.messages[0].published || undefined} data-continuation={turn.messages[0].user && turn.start > 1 || undefined}>
          {turn.messages.map((message, i) => message.user
            ? <p key={i} className="wc-user-message">{message.content}</p>
            : <div key={i} className="wc-chat-reply">{message.brief && turn.start + i === messages.length - 1 && previous.current === context ? reply : message.content}</div>)}
          {pending && turn === turns[turns.length - 1] && <p className="wc-chat-typing" aria-label="Assistant is replying">•••</p>}
        </div>)}
      </div>}
      {tab === 'Tasks' && <NeedsAttention freeAgents={freeAgents} onSelect={onIssue} />}
      {tab === 'Settings' && (websiteOpen ? <WebsiteSettings /> : <><strong>League</strong><p>Kickball 2027</p></>)}
    </div>
    <div className="tb-actions tb-review-actions" hidden={!reviewVisible} inert={!reviewVisible}>
      <button disabled={pending} onClick={() => sendMessage('Cancel team assignments', builder?.cancel)}>Cancel</button>
      <button className="tb-primary" disabled={pending} onClick={() => sendMessage('Apply team assignments', builder?.apply)}>Apply team assignments</button>
    </div>
    {tab === 'Chat' && <div className="wc-chat-composer" title={onReview ? undefined : "Messaging preview"}>
      {editing ? selection ? <div className="website-description">
        <div className="website-selection">
          <Scan size={17} aria-hidden="true" />
          <span title={selection.label}><small>{selection.page}</small>{selection.label}</span>
          <button aria-label="Remove selection" onClick={() => setSelection?.(null)}><X size={15} /></button>
        </div>
        <textarea ref={description} aria-label="Describe changes" placeholder="Describe your changes…" rows={2}
          value={selection.description} onChange={event => setSelection?.({ ...selection, description: event.target.value })}
          onKeyDown={event => {
            if (event.key === 'Escape') setSelection?.(null)
            if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault()
              sendDescription()
            }
          }} />
      </div> : <p className="website-hint">Select a component on the website.</p> : prompt && !pending ? <p>{prompt}</p> : <input aria-label="Ask the assistant" placeholder="Ask the assistant" disabled />}
      <div className="wc-chat-composer-tools">
        <img src="/overview/chat-attach.svg" alt="" />
        <img src="/overview/chat-mic.svg" alt="" />
        {editing ? <button aria-label="Send change request" disabled={!selection?.description.trim()} onClick={sendDescription}>
          <img src="/overview/chat-send.svg" alt="" />
        </button> : <button disabled={!send || !!pending} onClick={() => sendMessage(prompt, send)} aria-label={prompt.replace(/\.$/, '') || 'Send message'}><img src="/overview/chat-send.svg" alt="" /></button>}
      </div>
    </div>}
  </>
}
