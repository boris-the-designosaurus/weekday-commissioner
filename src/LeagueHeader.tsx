import { defaults, useWebsiteSettings } from './websiteSettings'
import { useRef, useState, type Ref } from 'react'
import { fridayGames } from './design-system/overview/GameDay'
import './leagueHeader.css'

type HeaderProps = { page: 'home' | 'schedule' | 'custom'; ref?: Ref<HTMLElement> }

export function LeagueHeader({ page, ref }: HeaderProps) {
  const site = useWebsiteSettings()
  const home = page === 'home'
  const schedule = '?flow=schedule-preview'
  const dialog = useRef<HTMLDialogElement>(null)
  const [panel, setPanel] = useState('')
  function open(title: string) {
    setPanel(title)
    dialog.current?.showModal()
  }
  return <header ref={ref} className="league-header">
    <nav aria-label="League">
      <a href={home ? '#home' : '?flow=home'} aria-current={home ? 'page' : undefined}><span className="league-home-label">Home</span></a>
      {site.schedule && <a href={schedule} aria-current={page === 'schedule' ? 'page' : undefined}><span className="league-schedule-label">Schedule</span></a>}
      {site.standings && <button onClick={() => open('Standings')}>Standings</button>}
      {site.teams && <button onClick={() => open('Teams')}>Teams</button>}
    </nav>
    <div><button onClick={() => open('Login')}>Login</button>{site.registration && <a href={home ? '#register' : '?flow=home#register'}>{site.headerLabel.trim() || defaults.headerLabel}</a>}</div>
    <dialog ref={dialog} aria-label={panel}>
      <form method="dialog"><button aria-label="Close">×</button></form>
      <h3>{panel}</h3>
      {panel === 'Login' ? <p>Player login isn’t available in this preview.</p> : panel === 'Teams' ? fridayGames.flatMap(g => [g.home, g.away]).map(team =>
        <p key={team.name}><img src={'/overview/' + team.image} alt="" />{team.name}</p>)
        : <p>Standings will appear after the first games of the season.</p>}
      {site.schedule && <a href={schedule}>View schedule</a>}
    </dialog>
  </header>
}
