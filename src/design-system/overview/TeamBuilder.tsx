import { RosterCell, type RosterField, type SavePlayer } from './RosterEditor'
import { SortHeader, useTableSort } from './TableSort'
import { useLayoutEffect, useRef, useState } from 'react'
import { Check, Eye, Plus, TriangleAlert, Upload } from 'lucide-react'
import { readyCount, rosterCapacity, type RosterPlayer, type Team } from './teamRosters'
import './team-builder.css'

type Props = {
  teams: Team[]; roster: RosterPlayer[]; proposed: Set<string>; published: boolean
  onSave: SavePlayer; onMove: (name: string, team: string) => void; onNew: (team: string) => void; onPublish: () => void
}
export function TeamBuilder({ teams, roster, proposed, published, onSave, onMove, onNew, onPublish }: Props) {
  const sort = useTableSort<RosterPlayer>({ Player: p => p.name, Team: p => p.team || 'Unassigned', Skill: p => p.skill, 'Play with': p => p.preference || '' })
  const [list, setList] = useState(false)
  const headingRef = useRef<HTMLElement>(null)
  const [pinned, setPinned] = useState(false)
  useLayoutEffect(() => {
    const heading = headingRef.current
    const workspace = heading?.closest('main')
    if (!heading || !workspace) return
    const chatHeader = workspace.parentElement?.querySelector<HTMLElement>('.wc-chat-header')
    const tabs = chatHeader?.querySelector('div')
    const toolbar = workspace.querySelector<HTMLElement>('.tb-toolbar')
    let travel = 0
    const onScroll = () => {
      const atTop = workspace.scrollTop >= travel
      setPinned(atTop)
      if (atTop && chatHeader && toolbar) {
        // Align the toolbar shadow with the inner edge of the chat header border.
        const borderTop = chatHeader.getBoundingClientRect().bottom - parseFloat(getComputedStyle(chatHeader).borderBottomWidth)
        workspace.style.setProperty('--teams-line-offset', (borderTop - toolbar.getBoundingClientRect().bottom) + 'px')
      }
      workspace.style.setProperty('--teams-reserve', Math.max(0, travel - workspace.scrollTop) + 'px')
    }
    const measure = () => {
      const titleSpace = heading.offsetHeight + parseFloat(getComputedStyle(heading).marginBottom)
      const inset = parseFloat(getComputedStyle(workspace).paddingTop)
      const tabCenter = chatHeader && tabs ? tabs.getBoundingClientRect().top - chatHeader.getBoundingClientRect().top + tabs.getBoundingClientRect().height / 2 : inset + 16
      const offset = tabCenter - inset - 26
      travel = Math.ceil(titleSpace - offset)
      workspace.style.setProperty('--teams-title-space', titleSpace + 'px')
      workspace.style.setProperty('--teams-pin-top', offset + 'px')
      workspace.style.setProperty('--teams-travel', travel + 'px')
      onScroll()
    }
    const observer = new ResizeObserver(measure)
    if (chatHeader) observer.observe(chatHeader)
    observer.observe(heading)
    observer.observe(workspace)
    measure()
    workspace.addEventListener('scroll', onScroll, { passive: true })
    return () => { observer.disconnect(); workspace.removeEventListener('scroll', onScroll) }
  }, [])
  const [search, setSearch] = useState(false)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All')
  const [modal, setModal] = useState<'new' | 'preview' | 'publish' | null>(null)
  const [teamName, setTeamName] = useState('')
  const [dragging, setDragging] = useState('')
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const count = (team: string) => roster.filter(p => p.team === team).length
  const matches = (p: RosterPlayer) => (p.name + ' ' + p.team).toLowerCase().includes(query.toLowerCase()) &&
    (filter === 'All' || (filter === 'Proposed' ? proposed.has(p.name) : Boolean(p.issue)))
  const cell = (player: RosterPlayer, field: RosterField) => <RosterCell player={player} field={field} teams={teams} onSave={onSave} />
  const visiblePlayers = roster.filter(matches)
  const selectedCount = visiblePlayers.filter(player => selected.has(player.id)).length
  const allSelected = selectedCount > 0 && selectedCount === visiblePlayers.length
  function toggleSelection(names: string[], checked: boolean) {
    setSelected(previous => {
      const next = new Set(previous)
      for (const name of names) {
        if (checked) next.add(name)
        else next.delete(name)
      }
      return next
    })
  }
  const groups = [{ name: '', logo: undefined }, ...teams]
  const publishLabel = published ? 'Rosters published' : 'Publish rosters'
  const PublishIcon = published ? Check : Upload
  const rosterActions = <>
    <button className="tb-compact-action" aria-label="Preview" onClick={() => setModal('preview')}><Eye size={18} aria-hidden="true"/><span>Preview</span></button>
    <button className="tb-primary tb-compact-action" aria-label={publishLabel} disabled={published} onClick={() => setModal('publish')}><PublishIcon size={18} aria-hidden="true"/><span>{publishLabel}</span></button>
  </>
  return <>
    <header ref={headingRef} className="workspace-heading wc-player-heading tb-heading">
      <h1><img src="/overview/teams-heading.svg" alt="" />Teams</h1></header>
    <section className="tb-panel" aria-label="Team builder">
      <div className="wc-player-toolbar tb-toolbar" data-pinned={pinned}>
        <button aria-label="Search rosters" aria-expanded={search} onClick={() => { setSearch(!search); setQuery('') }}><img src="/overview/roster-search.svg" alt="" width="20" height="20"/></button>
        <label className="wc-player-filter"><span>Filter by:</span> <select aria-label="Filter rosters" value={filter} onChange={e=>setFilter(e.target.value)}>{['All','Proposed','Issues'].map(f=><option key={f}>{f}</option>)}</select></label>
        <div className="tb-search-space">{search && <input autoFocus type="search" aria-label="Search teams or players" placeholder="Search teams or players" value={query} onChange={e=>setQuery(e.target.value)}/>}</div>
        <div className="tb-views">{[true,false].map(v=><button key={String(v)} aria-label={v?'List view':'Board view'} aria-pressed={v===list} onClick={()=>setList(v)}><span className={v ? "tb-view-list" : "tb-view-board"} aria-hidden="true"/></button>)}</div>
        <div className="tb-actions">
          <button className="tb-compact-action" aria-label="New team" onClick={() => { setTeamName(''); setModal('new') }}><Plus size={18} aria-hidden="true"/><span>New team</span></button>
          <div className="tb-roster-slot"><div className="tb-roster-actions">{rosterActions}</div></div>
        </div>
      </div>
      {list ? <div className="wc-player-table-scroll"><table className="tb-list"><thead><tr>{['Player', 'Team', 'Skill', 'Play with'].map(label => <SortHeader key={label} label={label} sort={sort} />)}</tr></thead>
        <tbody>{sort.order(visiblePlayers).map(p => <tr key={p.id}>
          {(['name', 'team', 'skill', 'preference'] as const).map(field => <td key={field}>{cell(p, field)}</td>)}
        </tr>)}</tbody></table></div> :
        <div className="tb-board" tabIndex={0} role="region" aria-label="Team rosters, scroll horizontally">
          {groups.map(({name,logo})=>{
            const members = roster.filter(p=>p.team===name)
            const visible = members.filter(matches)
            if (name && (query || filter !== 'All') && !visible.length) return null
            return <section key={name} className={'tb-column' + (!name && !members.length ? ' tb-empty-lane' : '')}
              onDragOver={e=>{if(dragging && (!name || members.length<rosterCapacity))e.preventDefault()}}
              onDrop={e=>{e.preventDefault();if(dragging) onMove(dragging,name);setDragging('')}}>
              {!name && <label className="tb-select-all" title="Select all visible players">
                <input type="checkbox" aria-label="Select all visible players" checked={allSelected}
                  disabled={!visiblePlayers.length}
                  ref={input => { if (input) input.indeterminate = selectedCount > 0 && !allSelected }}
                  onChange={e => toggleSelection(visiblePlayers.map(player => player.id), e.target.checked)} />
              </label>}
              <h2>
                {logo && <img src={'/overview/'+logo} alt=""/>}
                {name ? <span className="tb-team-name" title={name}>{name}</span> : 'Unassigned'}
                <small>({members.length}{name && '/'+readyCount})</small>
              </h2>
              {visible.length > 0 && <div className="tb-roster-scroll" role="region" aria-label={(name || "Unassigned") + " roster"} tabIndex={0}>
              {visible.map(p => {
                const selecting = selected.size > 0
                const Card = selecting ? 'button' : 'div'
                return <Card key={p.id} className={'tb-card' + (proposed.has(p.name) ? ' proposed' : '')}
                  aria-pressed={selecting ? selected.has(p.id) : undefined} draggable
                  onDragStart={e => { if ((e.target as Element).closest('input,select')) { e.preventDefault(); return } e.dataTransfer.setData('text/plain', p.name); setDragging(p.name) }}
                  onDragEnd={() => setDragging('')} onClick={selecting ? () => toggleSelection([p.id], !selected.has(p.id)) : undefined}>
                  <div className="tb-person">{p.photo ? <img alt="" src={p.photo}/> : <span className="tb-initials">{p.name.split(' ').map(v=>v[0]).join('')}</span>}
                    {selecting ? p.name : cell(p, 'name')}</div>
                  <div><em>Skill:</em> {selecting ? p.skill : cell(p, 'skill')}</div>
                  <div><em>Play with:</em> {selecting ? p.preference || '—' : cell(p, 'preference')}</div>
                  {p.issue && <span className="tb-issue"><TriangleAlert size={15}/> {p.issue}</span>}
                </Card>
              })}
              </div>}
            </section>
          })}
        </div>}
      {!roster.some(matches) && <p>No matching players.</p>}
    </section>
    {modal && <dialog className="wc-detail tb-dialog" aria-label={modal} ref={d=>{if(d&&!d.open)d.showModal()}} onClose={()=>setModal(null)}>
      <header><h2>{modal==='new'?'New team':modal==='preview'?'Roster preview':'Publish rosters?'}</h2><button onClick={()=>setModal(null)}>Close</button></header>
      {modal==='new' && <form onSubmit={e=>{e.preventDefault();onNew(teamName.trim());setModal(null)}}><label>Team name<input autoFocus value={teamName} onChange={e=>setTeamName(e.target.value)}/></label><button disabled={!teamName.trim()||teams.some(t=>t.name.toLowerCase()===teamName.trim().toLowerCase())}>Create team</button></form>}
      {modal==='preview' && groups.filter(t=>count(t.name)>0).map(t=><section key={t.name}><strong>{t.name || 'Unassigned'} ({count(t.name)})</strong><p>{roster.filter(p=>p.team===t.name).map(p=>p.name).join(', ')}</p></section>)}
      {modal==='publish' && <><p>Apply the current assignments and publish these rosters in the demo?</p><button onClick={()=>{onPublish();setModal(null)}}>Publish rosters</button></>}
    </dialog>}
  </>
}
