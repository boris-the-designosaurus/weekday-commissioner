import './overview.css'
export type Issue = 'Free agents' | 'Payments' | 'No coach' | 'Shirt sizes' | 'Referee'
export function NeedsAttention({ freeAgents = 6, onSelect }: { freeAgents?: number; onSelect: (issue: Issue) => void }) {
  const issues: [Issue, string][] = [
    ['Free agents', freeAgents === 1 ? '1 free agent needs a team' : freeAgents + ' free agents need teams'],
    ['Payments', '4 players haven’t paid'], ['No coach', '2 teams need coaches'],
    ['Shirt sizes', '7 players need shirt sizes'], ['Referee', '1 game needs a referee'],
  ]
  return <section className="wc-panel wc-list-card"><h2>Needs attention</h2><ul className="wc-issues">{issues.map(([issue, label]) =>
    <li key={issue}><button onClick={() => onSelect(issue)}><img src="/overview/action.svg" alt="" />{label}</button></li>)}</ul></section>
}
