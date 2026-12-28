import { RosterCell, type SavePlayer } from './RosterEditor'
import { SortHeader, useTableSort } from './TableSort'
import { toggleRowCheckbox } from './toggleRowCheckbox'
import { WorkspaceHeading } from './WorkspaceHeading'
import { useState } from 'react'

import type { RosterPlayer, Team } from './teamRosters'

export function PowerPlayers({ players, teams, onSave }: { players: RosterPlayer[]; teams: Team[]; onSave: SavePlayer }) {
  const [peek, setPeek] = useState<RosterPlayer | null>(null)
  const [selected, setSelected] = useState<string[]>([])
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const sort = useTableSort<RosterPlayer>({
    Player: p => p.name, Team: () => 'Unassigned', Registration: p => p.registration,
    Experience: p => p.skill, 'Play with': p => p.preference || '',
  })
  const visible = sort.order(players.filter(({ name }) => name.toLowerCase().includes(query.trim().toLowerCase())))
  const allChecked = visible.length > 0 && visible.every(({ id }) => selected.includes(id))

  return <>
    <WorkspaceHeading actions={<a href="?flow=registration">Add player</a>}>
      <img src="/overview/players-heading.svg" width="52.155" height="38.192" alt="" />Players
    </WorkspaceHeading>
    <section className="wc-power-players" aria-label="Free agent players">
      <div className="wc-player-toolbar">
        <button aria-label="Search players" aria-expanded={searchOpen} onClick={() => { setSearchOpen(!searchOpen); setQuery('') }}><img src="/overview/player-search.svg" width="24" height="24" alt="" /></button>
        {searchOpen && <input autoFocus type="search" aria-label="Player name" placeholder="Search players" value={query} onChange={e => setQuery(e.target.value)} />}
        <label className="wc-player-filter">Filter by:
          <select aria-label="Filter players"><option>Eligible free agents ({players.length})</option></select>
        </label>
      </div>
      <div className="wc-player-table-scroll"><table>
        <thead><tr><th><input type="checkbox" aria-label="Select all visible players" checked={allChecked}
          ref={input => { if (input) input.indeterminate = !allChecked && visible.some(({ id }) => selected.includes(id)) }}
          onChange={() => setSelected(allChecked ? selected.filter(id => !visible.some(player => player.id === id)) : [...new Set([...selected, ...visible.map(player => player.id)])])} /></th>
          {['Player', 'Team', 'Registration', 'Experience', 'Play with'].map(label => <SortHeader key={label} label={label} sort={sort} />)}</tr></thead>
        <tbody>{visible.map(player => {
          const { id, name } = player
          return <tr key={id} onClick={toggleRowCheckbox} data-selected={selected.includes(id)}>
          <td><input type="checkbox" aria-label={'Select ' + name} checked={selected.includes(id)} onChange={e => setSelected(e.target.checked ? [...selected, id] : selected.filter(player => player !== id))} /></td>
          {(['name', 'team', 'registration', 'skill', 'preference'] as const).map(field =>
            <td key={field}><RosterCell player={player} field={field} teams={teams} onSave={onSave} onPeek={field === 'name' ? () => setPeek(player) : undefined} /></td>)}

        </tr>})}</tbody>
      </table></div>
      {!visible.length && <p>No matching players.</p>}
    </section>
    {peek && <dialog className="wc-player-peek" aria-labelledby="player-peek-title"
      ref={dialog => { if (dialog && !dialog.open) dialog.showModal() }} onClose={() => setPeek(null)}>
      <header><h2 id="player-peek-title">{peek.name}</h2><button type="button" autoFocus onClick={e => e.currentTarget.closest('dialog')?.close()}>Close</button></header>
      <dl>{Object.entries({ Team: peek.team || 'Unassigned', Registration: peek.registration, Experience: peek.skill, 'Play with': peek.preference || '—' }).map(([label, value]) =>
        <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    </dialog>}
  </>
}
