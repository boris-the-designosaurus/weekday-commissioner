import { useMemo, useSyncExternalStore } from 'react'
import { weeks, type ScheduledGame, type ScheduleWeek } from './seasonMatchups'

const key = 'wc.spring27.schedule.v1'
const initial = { weeks, published: false }
type Schedule = typeof initial
export type GameField = Exclude<keyof ScheduledGame, 'id'>
export const labels: Record<GameField, string> = { home: 'Home', away: 'Away', date: 'Date', time: 'Time', field: 'Field', refCrew: 'Ref crew' }
const teams = weeks[0].games.flatMap(g => [g.home, g.away]).sort()
const times = [...new Set(weeks[0].games.map(g => g.time))]
const fields = [...new Set(weeks[0].games.map(g => g.field))]

export function choices(field: GameField, week: number) {
  if (field === 'time') return times
  if (field === 'field') return fields
  if (field !== 'date') return teams
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(Date.UTC(2027, 3, 9 + (week - 1) * 7 + i))
    return day.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' }) + ' ' + (day.getUTCMonth() + 1) + '/' + day.getUTCDate()
  })
}

export function proposeEdit(week: ScheduleWeek, id: number, field: GameField, value: string) {
  const games = week.games.map(game => ({ ...game }))
  const current = games.find(g => g.id === id)!
  const before = current[field]
  if (!choices(field, week.number).includes(value)) throw new Error('Choose a listed value.')
  if (field === 'home' || field === 'away') {
    // Exchange the two appearances, including a home/away flip within one game.
    const partner = games.find(g => g.home === value || g.away === value)!
    partner[partner.home === value ? 'home' : 'away'] = before
  } else if (field === 'field' || field === 'time') {
    const next = { ...current, [field]: value }
    const occupied = games.find(g => g.id !== id && g.field === next.field && g.date === next.date && g.time === next.time)
    if (occupied) occupied[field] = before
  }
  current[field] = value
  for (const game of games) {
    if (game.home === game.away) throw new Error('A team cannot play itself.')
    const simultaneous = games.filter(g => g.date === game.date && g.time === game.time)
    if (simultaneous.some(g => g.id !== game.id && g.field === game.field)) throw new Error('That field is already booked.')
    if (simultaneous.some(g => [g.home, g.away].includes(game.refCrew) || (g.id !== game.id && g.refCrew === game.refCrew))) {
      throw new Error(game.refCrew + ' would be playing or refereeing another assignment at that time. Change the referee or choose another slot.')
    }
  }
  return games
}

function snapshot() { return localStorage.getItem(key) }
function subscribe(notify: () => void) {
  window.addEventListener('storage', notify)
  window.addEventListener(key, notify)
  return () => { window.removeEventListener('storage', notify); window.removeEventListener(key, notify) }
}
export function useSeasonSchedule() {
  const raw = useSyncExternalStore(subscribe, snapshot)
  const schedule: Schedule = useMemo(() => raw ? JSON.parse(raw) : initial, [raw])
  function save(next: Schedule) {
    if (raw !== snapshot()) throw new Error('The schedule changed. Review the latest version and try again.')
    localStorage.setItem(key, JSON.stringify(next))
    window.dispatchEvent(new Event(key))
  }
  return { schedule, save }
}
export function resetSeasonSchedule() { localStorage.removeItem(key); window.dispatchEvent(new Event(key)) }
export function openingGameOf(schedule: Schedule) {
  return [...schedule.weeks[0].games].sort((a, b) => choices('date', 1).indexOf(a.date) - choices('date', 1).indexOf(b.date) ||
    times.indexOf(a.time) - times.indexOf(b.time) || a.field.localeCompare(b.field))[0]
}
export function longGameDate(game: ScheduledGame) {
  const [month, day] = game.date.split(' ')[1].split('/').map(Number)
  return new Date(Date.UTC(2027, month - 1, day)).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' })
}
