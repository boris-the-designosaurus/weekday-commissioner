import { initialRoster, leagueTeams, rosterCapacity, type RosterPlayer, type Team } from './teamRosters'

export function Registrations({ roster = initialRoster, teams = leagueTeams }: { roster?: RosterPlayer[]; teams?: Team[] }) {
  const onTeams = roster.filter(player => player.team).length
  const freeAgents = roster.length - onTeams
  return <section className="wc-panel wc-registrations">
    <header><h2>Registrations</h2><small>Closes May 21 · 7 days left.</small></header>
    <dl>{[['Total', onTeams + freeAgents], ['On Teams', onTeams], ['Free agents', freeAgents]].map(([label, value]) =>
      <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
    )}</dl>
    <ul>{teams.map(({ name, logo }) => {
      const players = roster.filter(player => player.team === name).length
      const ready = players >= 8
      return <li key={name} className={ready ? 'ready' : undefined}>
        <div className="wc-roster-label">{logo && <img alt="" src={'/overview/' + logo} />}{name}
          <small>{ready ? 'Ready to play' : (8 - players) + ' more to play'}</small></div>
        <div className="wc-roster-track" role="meter" aria-label={name + ' roster'} aria-valuemin={0} aria-valuemax={rosterCapacity} aria-valuenow={players}><span style={{ width: (players / rosterCapacity * 100) + '%' }}>
          <b aria-label={players + ' players'}>{players}</b>
        </span></div>
      </li>
    })}</ul>
  </section>
}
