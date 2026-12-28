import { ChevronDown, Pencil, X } from 'lucide-react'
import { useRef, useState } from 'react'
import type { RosterPlayer, Team } from './teamRosters'

export type SavePlayer = (original: RosterPlayer, updated: RosterPlayer) => string | undefined
export type RosterField = 'name' | 'team' | 'registration' | 'skill' | 'preference'
const labels = { registration: 'Registration', name: 'Player', team: 'Team', skill: 'Skill', preference: 'Play with' }

export function RosterCell({ player, field, teams, onSave, onPeek }: {
  player: RosterPlayer; field: RosterField; teams: Team[]; onSave: SavePlayer; onPeek?: () => void
}) {
  const value = player[field] || ''
  const label = labels[field] + ' for ' + player.name
  const [draft, setDraft] = useState<string | null>(null)
  const [error, setError] = useState('')
  const trigger = useRef<HTMLButtonElement>(null)
  const options = field === 'team' ? ['', ...teams.map(t => t.name)]
    : field === 'registration' ? ['Registered', 'Pending', 'Waitlisted']
    : field === 'skill' ? [...new Set(['Beginner', 'Intermediate', 'Advanced', value])] : null

  function save(next: string) {
    const problem = next === value ? undefined : onSave(player, { ...player, [field]: next })
    setError(problem || '')
    if (!problem) setDraft(null)
    return !problem
  }

  function cancel() {
    setDraft(null)
    setError('')
  }

  return <div className={'wc-edit-cell wc-edit-' + field}>
    <div className="wc-edit-value" aria-hidden="true"><span>{value || (options ? 'Unassigned' : '—')}</span></div>
    {options ? <select aria-label={label} value={value} onChange={e => { if (save(e.target.value)) e.currentTarget.blur() }}>
      {options.map(option => <option key={option} value={option}>{option || 'Unassigned'}</option>)}
    </select> : <button className="wc-edit-trigger" type="button" ref={trigger} tabIndex={draft === null ? 0 : -1}
      aria-label={'Edit ' + label} onClick={() => setDraft(value)} />}
    {draft === null && onPeek ? <button type="button" className="wc-peek-trigger" aria-label={'Open details for ' + player.name}
      aria-haspopup="dialog" onClick={onPeek}><img src="/overview/player-sidepeek.svg" alt="" width="16" height="16" /></button> : draft === null ? <i className="wc-edit-icon" aria-hidden="true">{options ? <ChevronDown size={14}/> : <Pencil size={13}/>}</i> : <>
      <input aria-label={label} autoFocus value={draft}
        onFocus={e => e.target.select()} onChange={e => { setDraft(e.target.value); setError('') }}
        onBlur={() => save(draft.trim())}
        onKeyDown={e => {
          if (e.key === 'Escape') { e.preventDefault(); cancel(); requestAnimationFrame(() => trigger.current?.focus()) }
          if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); save(draft.trim()) }
        }} />
      <button type="button" tabIndex={-1} className="wc-edit-cancel" aria-label="Cancel edit"
        onMouseDown={e => e.preventDefault()} onClick={cancel}><X size={14}/></button>
    </>}
    {error && <small role="alert">{error}</small>}
  </div>
}
