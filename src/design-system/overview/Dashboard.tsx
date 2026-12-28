import type { WebsiteSelection } from './websiteSelection'
import { Website } from './Website'
import { WorkspaceHeading } from './WorkspaceHeading'
import overviewTask from './overview-task.svg?url'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { ChatPanel } from './ChatPanel'
import { useCallback, useId, useEffect, useRef, useState } from 'react'
import { SummaryCard } from '../SummaryCard'
import { Messages, initialMail, useAnnouncementReply } from './Messages'
import { useSeasonSchedule, openingGameOf } from './seasonEdits'
import { SeasonSchedule } from './SeasonSchedule'
import type { SavePlayer } from './RosterEditor'
import { TeamBuilder } from './TeamBuilder'
import { initialRoster, leagueTeams, rosterCapacity, suggestedRoster } from './teamRosters'
import { PowerPlayers } from './PowerPlayers'
import { Registrations } from './Registrations'
import { Activity } from './Activity'
import { GameDay, type GameDayProps } from './GameDay'
import { NeedsAttention, type Issue } from './NeedsAttention'
import { Sidebar, type Destination } from './Sidebar'

export const seasonMetrics = [
  { label: 'Registered players', value: 39, detail: '+6 this week' },
  { label: 'Active teams', value: 12, detail: '+1 this week' },
  { label: 'Revenue', prefix: '$', value: '8,400', detail: '+1 this week' },
  { label: 'AI requests handled', value: 28, detail: 'This week' },
]

type Props = {
  powerFlow?: boolean
  schedule?: GameDayProps
  freeAgents?: number
  onNavigate?: (destination: Destination) => void
  onIssue?: (issue: Issue) => void
}

export function Dashboard({ powerFlow = false, freeAgents = 6, onNavigate, onIssue, schedule }: Props) {
  const [websiteVisit, setWebsiteVisit] = useState(0)
  const startOnWebsite = powerFlow && new URLSearchParams(location.search).get('page') === 'website'
  const [chatOpen, setChatOpen] = useState(() => powerFlow && !(startOnWebsite && matchMedia('(max-width: 600px)').matches))
  const [editing, setEditing] = useState(false)
  const [selection, setSelection] = useState<WebsiteSelection | null>(null)
  const selectComponent = useCallback((next: WebsiteSelection | null) => {
    setSelection(next)
    if (next) setChatOpen(true)
  }, [])
  const [page, setPage] = useState<'Overview' | 'Players' | 'Teams' | 'Schedule' | 'Messages' | 'Website'>(startOnWebsite ? 'Website' : 'Overview')
  const { schedule: season } = useSeasonSchedule()
  const [mail, setMail] = useState<ReturnType<typeof initialMail>>([])
  useAnnouncementReply(mail, setMail)
  const [month, day] = openingGameOf(season).date.split(' ')[1].split('/').map(Number)
  const openingDate = new Date(Date.UTC(2027, month - 1, day)).toLocaleDateString('en-US', { weekday:'long', month:'long', day:'numeric', timeZone:'UTC' })
  const playersOpen = page === 'Players'
  const builderOpen = page === 'Teams'
  const [teams, setTeams] = useState(leagueTeams)
  const [roster, setRoster] = useState(initialRoster)
  const [draft, setDraft] = useState(() => suggestedRoster(initialRoster))
  const [published, setPublished] = useState(false)
  const proposed = new Set(draft.filter((p,i) => p.team !== roster[i].team).map(p => p.name))
  const eligible = roster.filter(p => !p.team)
  function movePlayer(name: string, team: string) {
    setDraft(current => {
      if (team && current.filter(p => p.team === team).length >= rosterCapacity) return current
      return current.map(p => p.name === name ? { ...p, team } : p)
    })
    setPublished(false)
  }
  const savePlayer: SavePlayer = (original, updated) => {
    if (!updated.name) return 'Enter a player name.'
    if (roster.some(p => p.id !== original.id && p.name.toLowerCase() === updated.name.toLowerCase())) return 'That player name is in use.'
    const moved = updated.team !== original.team
    if (moved && updated.team && [draft, ...(playersOpen ? [roster] : [])].some(list =>
      list.filter(p => p.id !== original.id && p.team === updated.team).length >= rosterCapacity
    )) return 'That team is full.'
    function update(list: typeof roster, changeTeam: boolean) {
      return list.map(p => p.id === original.id
        ? { ...updated, team: changeTeam && moved ? updated.team : p.team }
        : p.preference === original.name ? { ...p, preference: updated.name } : p)
    }
    setDraft(list => update(list, true))
    setRoster(list => update(list, playersOpen))
    setPublished(false)
  }
  const chatId = useId()
  const [detail, setDetail] = useState<Destination | Issue | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (detail && !dialog.current?.open) dialog.current?.showModal()
  }, [detail])

  function navigate(destination: Destination, keepChat = false) {
    if (page === 'Website') {
      if (destination === 'Website') setWebsiteVisit(v => v + 1)
      setEditing(false)
      setSelection(null)
    }
    if (destination === 'Website' || (powerFlow && destination !== 'Profile' && destination !== 'Help')) {
      if (powerFlow && (destination === 'Website' || page === 'Website')) {
        const url = new URL(location.href)
        if (destination === 'Website') url.searchParams.set('page', 'website')
        else url.searchParams.delete('page')
        history.replaceState(history.state, '', url)
      }
      if (destination === 'Messages' && !mail.length) setMail(initialMail(roster.length, openingDate))
      setPage(destination)
      if (!keepChat && window.matchMedia('(max-width: 600px)').matches) setChatOpen(false)
      return
    }
    if (destination === 'Overview') { setPage('Overview'); window.scrollTo(0, 0); return }
    if (onNavigate && ['Players', 'Teams', 'Messages'].includes(destination)) onNavigate(destination)
    else setDetail(destination)
  }
  function selectIssue(issue: Issue) {
    if (onIssue && issue !== 'Referee') onIssue(issue)
    else setDetail(issue)
  }

  return <div className="wc-dashboard">
    <Sidebar active={page} onNavigate={navigate} />
    <div className={'wc-workspace-shell' + (chatOpen ? ' chat-open' : '')}>
      <aside id={chatId} className="wc-chat-panel" aria-label="League assistant" inert={!chatOpen} aria-hidden={!chatOpen}>
        <ChatPanel editing={editing} selection={selection} setSelection={setSelection} websiteOpen={page === 'Website'} announcementSent={mail.some(item => item.id === 'season' && item.state === 'Sent')} messagesOpen={page === 'Messages'} openMessages={() => navigate('Messages', page !== 'Website')} playerCount={roster.length} scheduleOpen={page === 'Schedule'} schedulePublished={season.published} builder={builderOpen ? { pending: proposed.size,
          totalPlayers: roster.length, startingFreeAgents: initialRoster.filter(player => !player.team).length,
          openSchedule: () => navigate('Schedule', true), assigned: draft.filter(p => !roster.find(r => r.name === p.name)?.team && p.team).length,
          apply: () => setRoster(draft), cancel: () => { setDraft(suggestedRoster(roster)); navigate('Players', true) } } : undefined}
          eligibleCount={eligible.length} playersOpen={playersOpen} onReview={powerFlow ? () => navigate(playersOpen ? 'Teams' : 'Players', true) : undefined} freeAgents={freeAgents} onIssue={selectIssue} />
      </aside>
      <button className="wc-toggle" aria-label={chatOpen ? 'Close chat' : 'Open chat'} aria-expanded={chatOpen}
        aria-controls={chatId} onClick={() => setChatOpen(!chatOpen)}>
        {chatOpen ? <ArrowLeft size={18} /> : <ArrowRight size={18} />}
      </button>
    <main key={page} data-page={page} className={powerFlow ? 'wc-workspace wc-power-workspace' : 'wc-workspace'}><div className="wc-overview-content">
      {page === 'Website' ? <Website key={websiteVisit} editing={editing} selected={selection?.element} select={selectComponent} toggleEdit={() => {
        setEditing(!editing)
        setSelection(null)
      }} /> : page === 'Messages' ? <Messages mail={mail} setMail={setMail} date={openingDate}/> : page === 'Schedule' ? <SeasonSchedule /> : builderOpen ? <TeamBuilder teams={teams} roster={draft} proposed={proposed} published={published} onMove={movePlayer} onSave={savePlayer}
        onNew={name=>{setTeams(current=>[...current,{name}]);setPublished(false)}} onPublish={()=>{setRoster(draft);setPublished(true)}} />
        : playersOpen ? <PowerPlayers players={eligible} teams={teams} onSave={savePlayer} /> : <>
      <WorkspaceHeading><img src={overviewTask} width={48} height={53.53846} alt="" />Overview</WorkspaceHeading>
      <div className="wc-top-row">{powerFlow ? <Registrations roster={roster} teams={teams} /> : <GameDay {...schedule} />}<SummaryCard metrics={seasonMetrics} /></div>
      <div className="wc-bottom-row"><Activity /><NeedsAttention freeAgents={freeAgents} onSelect={selectIssue} /></div>
      </>}
    </div></main>
    </div>
    <dialog className="wc-detail" ref={dialog} aria-labelledby="wc-detail-title" onClose={() => setDetail(null)}>
      <header><h2 id="wc-detail-title">{detail}</h2><button autoFocus onClick={() => dialog.current?.close()}>Close</button></header>
      {(detail === 'Schedule' || detail === 'Referee') && <GameDay {...schedule} />}
      {detail === 'Profile' && <p>League commissioner · Kickball 2027</p>}
      {detail === 'Help' && <p>Use Game day for matchups, field assignments, and referee crews. Select an item in Needs attention to open the corresponding league view.</p>}
      {detail && !['Profile','Help','Schedule','Referee'].includes(detail) && <p>This action opens the corresponding commissioner view in the app.</p>}
    </dialog>
  </div>
}
