import { SortHeader, useTableSort } from './TableSort'
import { toggleRowCheckbox } from './toggleRowCheckbox'
import { Fragment, useLayoutEffect, useRef, useState } from 'react'
import { choices, labels, proposeEdit, useSeasonSchedule, type GameField } from './seasonEdits'
import { ChevronDown } from 'lucide-react'
import { type ScheduleWeek, type ScheduledGame, scheduleSortValues } from './seasonMatchups'

function openScheduleWindow() {
  window.open('/?flow=schedule-preview', '_blank', 'popup,noopener,noreferrer')
}

export function SeasonSchedule() {
  const { schedule, save } = useSeasonSchedule()
  const { weeks, published } = schedule
  const panelRef = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const panel = panelRef.current
    const toolbar = panel?.querySelector<HTMLElement>('.wc-player-toolbar')
    const headers = panel?.querySelector('thead tr')?.children
    if (!panel || !toolbar || !headers) return
    const measure = () => {
      panel.style.setProperty('--season-toolbar-height', toolbar.offsetHeight + 'px')
      panel.style.setProperty('--season-check-width', headers[0].getBoundingClientRect().width + 'px')
      panel.style.setProperty('--season-home-width', headers[1].getBoundingClientRect().width + 'px')
    }
    const observer = new ResizeObserver(measure)
    for (const element of [toolbar, headers[0], headers[1]]) observer.observe(element)
    measure()
    return () => observer.disconnect()
  }, [])
  const [error, setError] = useState('')
  const [review, setReview] = useState<{ original: ScheduleWeek; games: ScheduledGame[] } | null>(null)
  function edit(weekNumber: number, game: ScheduledGame, field: GameField, value: string) {
    setError('')
    const original = weeks.find(w => w.number === weekNumber)!
    try {
      const games = proposeEdit(original, game.id, field, value)
      const changesTeam = field === 'home' || field === 'away'
      if (changesTeam || games.some((g, i) => g.id !== game.id && g[field] !== original.games[i][field])) {
        setReview({ original, games })
      } else {
        save({ ...schedule, weeks: weeks.map(w => w === original ? { ...w, games } : w) })
      }
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not save that change.') }
  }
  const [expanded, setExpanded] = useState(() => weeks.map(week => week.number))
  const sort = useTableSort(scheduleSortValues, 'Date')
  const [field, setField] = useState('')
  const [search, setSearch] = useState(false)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<number[]>([])
  const [more, setMore] = useState(false)
  const [confirmPublish, setConfirmPublish] = useState(false)
  const groups = weeks.map(week => ({...week, games: week.games.filter(game =>
    (!field || game.field === field) && [game.date, game.time, game.field, game.home, game.away, game.refCrew].join(' ').toLowerCase().includes(query.trim().toLowerCase())
  )})).filter(week => week.games.length)
  for (const week of groups) week.games = sort.order(week.games)
  if (sort.column === 'Date' && sort.descending) groups.reverse()
  const open = (n: number) => expanded.includes(n)
  const visible = groups.filter(week => open(week.number)).flatMap(week => week.games.map(game => game.id))
  const all = visible.length > 0 && visible.every(id => selected.includes(id))
  const toggle = (values: number[], n: number) => values.includes(n) ? values.filter(v => v !== n) : [...values, n]
  return <>
    <div className="season-action-row"><div className="tb-actions season-actions">
      {published ? <>
        <span className="season-published-badge">Published</span>
        <button className="tb-primary" onClick={openScheduleWindow}>View live schedule</button>
      </> : <>
      <button className="season-options-trigger" aria-label="Schedule options" aria-expanded={more} onClick={() => setMore(!more)}><img src="/overview/schedule-more.svg" alt="" /></button>
      {more && <div className="season-options">{['Expand all weeks','Collapse all weeks'].map((label,i) => <button key={label} onClick={() => {setExpanded(i ? [] : weeks.map(w => w.number));setMore(false)}}>{label}</button>)}</div>}
      <button onClick={openScheduleWindow}>Preview</button>
      <button className="tb-primary wc-action-cue" onClick={() => setConfirmPublish(true)}>Publish</button></>}
    </div></div>
    <div className="season-scroll"><div className="season-sheet">
    <header className="workspace-heading wc-player-heading season-heading"><h1><img src="/overview/schedule-heading.svg" alt="" />Schedule</h1></header>
    <section ref={panelRef} className="wc-power-players season-panel" aria-label="Season schedule">
      <div className="wc-player-toolbar">
        <button aria-label="Search schedule" aria-expanded={search} onClick={() => {setSearch(!search); setQuery('')}}><img src="/overview/player-search.svg" width="24" height="24" alt=""/></button>
        {search && <input type="search" autoFocus aria-label="Search games" placeholder="Search games" value={query} onChange={e => {setQuery(e.target.value);setExpanded(weeks.map(w=>w.number))}}/>}
        <label className="wc-player-filter">Filter by: <select aria-label="Filter schedule" value={field} onChange={e=>setField(e.target.value)}><option value="">Schedule</option>{['Field 1','Field 2'].map(f=><option key={f}>{f}</option>)}</select></label>
      </div>
      {error && <p role="alert">{error}</p>}
      <table><thead><tr>
        <th><input type="checkbox" aria-label="Select visible games" checked={all} disabled={!visible.length} ref={e=>{if(e)e.indeterminate=!all && visible.some(id=>selected.includes(id))}} onChange={()=>setSelected(all ? selected.filter(id=>!visible.includes(id)) : [...new Set([...selected,...visible])])}/></th>
        {Object.keys(scheduleSortValues).map(label => <SortHeader key={label} label={label} sort={sort} />)}
      </tr></thead><tbody>{groups.map(week=><Fragment key={week.number}><tr><td colSpan={7} className="season-week"><button aria-expanded={open(week.number)} onClick={()=>setExpanded(toggle(expanded,week.number))}>Week {week.number}<img alt="" src="/overview/player-chevron.svg"/><small>{week.range}</small></button></td></tr>
        {week.games.map(game => <tr key={game.id} className="season-game" onClick={toggleRowCheckbox} data-selected={selected.includes(game.id)} inert={!open(week.number)}>
          {[
            <input aria-label={'Select ' + game.home + ' vs ' + game.away} type="checkbox" checked={selected.includes(game.id)} onChange={() => setSelected(toggle(selected, game.id))}/>,
            ...(Object.keys(labels) as GameField[]).map(field => <div className="wc-edit-cell season-edit">
              <div className="wc-edit-value">{game[field]}</div>
              <select aria-label={labels[field] + ' for game ' + (game.id + 1)} value={game[field]}
                onChange={e => { edit(week.number, game, field, e.target.value); e.currentTarget.blur() }}>
                {choices(field, week.number).map(value => <option key={value}>{value}</option>)}
              </select>
              <i className="wc-edit-icon" aria-hidden="true"><ChevronDown size={14}/></i>
            </div>),
          ].map((content, i) => <td key={i}>
            <div className="season-cell-reveal"><div className="season-cell-clip"><div className="season-cell-content">{content}</div></div></div>
          </td>)}
        </tr>)}
      </Fragment>)}</tbody></table>
      {!groups.length && <p>No matching games.</p>}
    </section>
    </div></div>
    {review && <dialog className="wc-detail tb-dialog" aria-label="Review schedule change" ref={d => { if (d && !d.open) d.showModal() }} onClose={() => setReview(null)}>
      <header><h2>Review Week {review.original.number} change</h2></header>
      {review.games.map((g, i) => {
        const old = review.original.games[i]
        const changes = (Object.keys(labels) as GameField[]).filter(f => old[f] !== g[f])
        return changes.length > 0 && <p key={g.id}><strong>Game {g.id + 1} · {old.home} vs {old.away}</strong><br/>{changes.map(f => labels[f] + ': ' + old[f] + ' → ' + g[f]).join(', ')}</p>
      })}
      <div className="tb-actions"><button onClick={() => setReview(null)}>Cancel</button><button className="tb-primary" onClick={() => {
        try {
          if (!weeks.includes(review.original)) throw new Error('The schedule changed. Review your edit again.')
          save({ ...schedule, weeks: weeks.map(w => w === review.original ? { ...w, games: review.games } : w) })
        } catch (e) { setError(e instanceof Error ? e.message : 'Could not save the change.') }
        setReview(null)
      }}>Apply change</button></div>
    </dialog>}
    {confirmPublish && <dialog className="wc-detail tb-dialog" aria-label="Publish schedule" ref={e=>{if(e&&!e.open)e.showModal()}} onClose={()=>setConfirmPublish(false)}>
      <header><h2>Publish schedule?</h2><button onClick={()=>setConfirmPublish(false)}>Close</button></header>
      <p>Publish all 36 games in this demo?</p>
      <button onClick={()=>{try { save({ ...schedule, published: true }) } catch { setError('Could not publish. Review the schedule and try again.') } setConfirmPublish(false)}}>Publish schedule</button>
    </dialog>}
  </>
}
