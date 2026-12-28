// Each game lists the home team, away team, and referee crew.
export const weeklyMatchups = [
  [
    ['Aquaholics', 'Pitch, Please', 'Ball of Duty'],
    ['Ball Busters', 'The Pregame', 'Cocktail Hour'],
    ['Ball of Duty', 'Cocktail Hour', 'Pitch, Please'],
    ['Baby Got Bunt', 'Bad Pitches', 'The Pregame'],
    ['50 Shades of Pink', 'B-ALL-IN', 'Bad Pitches'],
    ['Nightmare Bunt Rotation', 'Los Vecinos', 'Ball Busters'],
  ],
  [
    ['Nightmare Bunt Rotation', 'B-ALL-IN', 'Aquaholics'],
    ['Cocktail Hour', 'Baby Got Bunt', 'Los Vecinos'],
    ['Aquaholics', 'Los Vecinos', 'Baby Got Bunt'],
    ['50 Shades of Pink', 'Ball Busters', 'B-ALL-IN'],
    ['Ball of Duty', 'Pitch, Please', '50 Shades of Pink'],
    ['The Pregame', 'Bad Pitches', 'Nightmare Bunt Rotation'],
  ],
  [
    ['Los Vecinos', 'Ball of Duty', 'Pitch, Please'],
    ['Bad Pitches', '50 Shades of Pink', 'The Pregame'],
    ['Nightmare Bunt Rotation', 'Pitch, Please', 'Ball Busters'],
    ['B-ALL-IN', 'The Pregame', 'Bad Pitches'],
    ['Baby Got Bunt', 'Aquaholics', 'Ball of Duty'],
    ['Ball Busters', 'Cocktail Hour', 'B-ALL-IN'],
  ],
  [
    ['Baby Got Bunt', 'The Pregame', 'B-ALL-IN'],
    ['Ball of Duty', 'Aquaholics', 'Pitch, Please'],
    ['B-ALL-IN', 'Bad Pitches', 'Los Vecinos'],
    ['Pitch, Please', '50 Shades of Pink', 'Cocktail Hour'],
    ['Los Vecinos', 'Ball Busters', 'Baby Got Bunt'],
    ['Cocktail Hour', 'Nightmare Bunt Rotation', 'Ball of Duty'],
  ],
  [
    ['Aquaholics', 'Nightmare Bunt Rotation', 'Ball of Duty'],
    ['Los Vecinos', 'Pitch, Please', 'B-ALL-IN'],
    ['Ball of Duty', 'Cocktail Hour', 'Bad Pitches'],
    ['B-ALL-IN', 'Baby Got Bunt', 'The Pregame'],
    ['Bad Pitches', 'Ball Busters', 'Aquaholics'],
    ['The Pregame', '50 Shades of Pink', 'Los Vecinos'],
  ],
  [
    ['Bad Pitches', 'Baby Got Bunt', 'The Pregame'],
    ['B-ALL-IN', 'Los Vecinos', 'Aquaholics'],
    ['The Pregame', 'Ball Busters', 'Ball of Duty'],
    ['Aquaholics', 'Cocktail Hour', 'Pitch, Please'],
    ['Ball of Duty', '50 Shades of Pink', 'Bad Pitches'],
    ['Pitch, Please', 'Nightmare Bunt Rotation', 'B-ALL-IN'],
  ],
] as const

export type ScheduledGame = { id: number; date: string; time: string; field: string; home: string; away: string; refCrew: string }
export type ScheduleWeek = { number: number; range: string; games: ScheduledGame[] }
export const weeks: ScheduleWeek[] = weeklyMatchups.map((pairs, index) => {
  const date = new Date(Date.UTC(2027, 3, 9 + index * 7))
  const end = new Date(Date.UTC(2027, 3, 15 + index * 7))
  const shortDate = (day: Date) => day.toLocaleDateString('en-US', {month: 'short', day: 'numeric', timeZone: 'UTC'})
  return {
    number: index + 1,
    range: shortDate(date) + '–' + (end.getUTCMonth() === date.getUTCMonth() ? end.getUTCDate() : shortDate(end)),
    games: pairs.map(([home, away, refCrew], i) => ({
      id: index * 6 + i, date: 'Fri ' + (date.getUTCMonth() + 1) + '/' + date.getUTCDate(),
      time: `${6 + Math.floor(i / 2)}:15 PM`, field: 'Field ' + (i % 2 + 1), home, away, refCrew,
    })),
  }
})


export const scheduleSortValues = {
  Home: (g: ScheduledGame) => g.home,
  Away: (g: ScheduledGame) => g.away,
  Date: (g: ScheduledGame) => g.date.split(' ')[1],
  Time: (g: ScheduledGame) => g.time,
  Field: (g: ScheduledGame) => g.field,
  'Ref crew': (g: ScheduledGame) => g.refCrew,
}
