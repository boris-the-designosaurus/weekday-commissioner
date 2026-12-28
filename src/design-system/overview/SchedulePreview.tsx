import { LeagueFooter } from '../../LeagueFooter'
import { LeagueHeader } from '../../LeagueHeader'
import { SortButton, useTableSort } from './TableSort'
import { useLayoutEffect, useRef, useState } from 'react'
import { fridayGames, GameDay } from './GameDay'
import { useSeasonSchedule, openingGameOf, longGameDate } from './seasonEdits'
import { scheduleSortValues } from './seasonMatchups'
import './schedulePreview.css'

const teams = new Map(fridayGames.flatMap(game => [game.home, game.away]).map(team => [team.name.toLowerCase(), team]))

export function SchedulePreview() {
  const { schedule } = useSeasonSchedule()
  const { weeks } = schedule
  const openingGame = openingGameOf(schedule)
  const daysUntilOpening = 6 + Number(openingGame.date.split('/')[1]) - 9
  const [team, setTeam] = useState('')
  const [search, setSearch] = useState(false)
  const [query, setQuery] = useState('')
  const sort = useTableSort(scheduleSortValues, 'Date')
  const [closed, setClosed] = useState<number[]>([])
  const nav = useRef<HTMLElement>(null)
  const marker = useRef<HTMLDivElement>(null)
  const labels = useRef<HTMLDivElement>(null)
  const rows = useRef<HTMLDivElement>(null)
  const [navHeight, setNavHeight] = useState(0)
  const [pinned, setPinned] = useState(false)

  useLayoutEffect(() => {
    const header = nav.current!
    const measure = () => setNavHeight(header.offsetHeight)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(header)
    return () => observer.disconnect()
  }, [])

  const pinnedTop = navHeight + 40
  useLayoutEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setPinned(entry.boundingClientRect.bottom <= pinnedTop)
    }, { rootMargin: '-' + pinnedTop + 'px 0px 0px 0px' })
    observer.observe(marker.current!)
    return () => observer.disconnect()
  }, [pinnedTop])

  const groups = weeks.map(week => ({ ...week, games: week.games.filter(game =>
    (!team || [game.home, game.away].some(name => name.toLowerCase() === team)) &&
    [game.home, game.away, game.time, game.field, game.date, game.refCrew].join(' ').toLowerCase().includes(query.trim().toLowerCase())
  ) })).filter(week => week.games.length)
  for (const week of groups) week.games = sort.order(week.games)
  if (sort.column === 'Date' && sort.descending) groups.reverse()

  return <div id="schedule" className="schedule-preview">
    <LeagueHeader page="schedule" ref={nav} />
    <main><h1><img src="/schedule-preview/calendar-heading.svg" alt="" />Spring ’27 Schedule</h1>
      <div className="sp-cards">
        <article><h2>Opening day in <em>{daysUntilOpening}</em> days</h2><div className="sp-versus">
          {(['home', 'away'] as const).map(side => <div key={side}><img src={'/overview/' + teams.get(openingGame[side].toLowerCase())!.image} alt="" />{openingGame[side]}</div>)}<b>VS</b>
        </div><p><strong>Game 1:</strong> {longGameDate(openingGame)} · {openingGame.time} · {openingGame.field}<br/>Ref: {openingGame.refCrew}</p></article>
        <article><h2>Meet your team</h2><img className="sp-social" src="/schedule-preview/social.png" alt="League players at a team social" />
          <p><strong>Mon, Apr 5 · 6 PM</strong> · Baja Sharkeez<br/>Pick up your team shirt</p></article>
      </div>
      <div className="sp-sticky-marker" ref={marker} />
      <div className="sp-schedule-controls" style={{top: pinnedTop}} data-pinned={pinned}>
      <div className="wc-player-toolbar">
        <button aria-label="Search schedule" aria-expanded={search} onClick={() => {setSearch(!search); setQuery('')}}><img src="/overview/player-search.svg" width="24" alt=""/></button>
        {search && <input aria-label="Search games" type="search" autoFocus value={query} onChange={e => setQuery(e.target.value)} />}
        <label className="wc-player-filter">Filter by: <select aria-label="Filter by team" value={team} onChange={e => setTeam(e.target.value)}><option value="">All teams</option>
          {Array.from(teams).map(([key, value]) => <option value={key} key={key}>{value.name}</option>)}</select></label>
      </div>
      <div className="sp-scroll sp-label-scroll" ref={labels} onScroll={e => { if (rows.current) rows.current.scrollLeft = e.currentTarget.scrollLeft }}>
        <div className="sp-schedule">
        <div className="sp-column-labels">
          <div className="sp-team-labels">{['Home', 'Away'].map(label => <SortButton key={label} label={label} sort={sort} />)}</div>
          <div className="sp-detail-labels">{['Date', 'Time', 'Field', 'Ref crew'].map(label =>
            <SortButton key={label} label={label} display={{ Field: 'Location', 'Ref crew': 'Ref' }[label] || label} sort={sort} />)}</div>
        </div>
        </div>
      </div>
      </div>
      <div className="sp-scroll" ref={rows} onScroll={e => { if (labels.current) labels.current.scrollLeft = e.currentTarget.scrollLeft }}><div className="sp-schedule">
        {groups.map(week => <section key={week.number}>
          <div className="sp-week"><button aria-expanded={!closed.includes(week.number)} onClick={() => setClosed(closed.includes(week.number) ? closed.filter(n => n !== week.number) : [...closed, week.number])}>
            Week {week.number}<img src="/overview/player-chevron.svg" width="16" alt="" /><small>{week.range}{!schedule.published && week.number > 1 && ' · Draft'}</small></button></div>
          {!closed.includes(week.number) && <GameDay scheduleWeek date={week.games[0].date} games={week.games.map(game => ({
            id: String(game.id), date: game.date, home: teams.get(game.home.toLowerCase())!, away: teams.get(game.away.toLowerCase())!,
            time: game.time, field: game.field, crew: game.refCrew,
          }))} />}
        </section>)}
      </div></div>{!groups.length && <p>No matching games.</p>}
    </main>
    <LeagueFooter page="schedule" />
  </div>
}
