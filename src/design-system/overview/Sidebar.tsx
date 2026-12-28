import './overview.css'

const destinations = ['Overview', 'Players', 'Teams', 'Schedule', 'Messages', 'Website'] as const
export type Destination = typeof destinations[number] | 'Help' | 'Profile'
export function Sidebar({ onNavigate, active = 'Overview' }: { active?: Destination; onNavigate: (destination: Destination) => void }) {
  return <aside className="wc-sidebar">
    <div className="wc-season"><i className="wc-navigation-icon" aria-hidden="true" style={{ maskImage: "url(/overview/league.svg)" }} />Kickball 2027</div>
    <nav aria-label="League navigation">{destinations.map(name => <button key={name} aria-current={name === active ? 'page' : undefined} onClick={() => onNavigate(name)}>
      <span>{name === 'Overview' ? <img src={active === name ? '/overview/overview.svg' : '/overview/overview-inactive.svg'} alt="" /> :
        name === 'Website' && active === name ? <img src="/overview/website-active.svg" width="28" height="28" alt="" /> :
        name === 'Messages' && active === name ? <img src="/overview/messages-active.svg" width="28" height="28" alt="" /> :
        name === 'Schedule' && active === name ? <img src="/overview/schedule-active.svg" alt="" /> :
        name === 'Teams' && active === name ? <img src="/overview/teams-active.svg" alt="" /> :
        name === 'Players' && active === name ? <img src="/overview/players-active.svg" alt="" /> :
        <i className="wc-navigation-icon" aria-hidden="true" style={{ maskImage: `url(/overview/${name.toLowerCase()}.svg)` }} />}</span>{name}</button>)}</nav>
    <div className="wc-utilities"><button aria-label="Help" onClick={() => onNavigate('Help')}><img src="/overview/help.svg" alt="" /></button>
      <button aria-label="Commissioner profile" onClick={() => onNavigate('Profile')}><img className="wc-avatar" src="/overview/avatar.png" alt="" /></button></div>
  </aside>
}
