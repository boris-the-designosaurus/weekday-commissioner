import { SortHeader, useTableSort } from './TableSort'
import { useId, useRef, useState, type FormEvent } from 'react'
import { Field } from '../Controls'
import './overview.css'

type Team = { name: string; image: string; width: number; height: number }
export type FinalScore = { status: 'final'; homeScore: number; awayScore: number }
type GameResult = FinalScore | { status: 'awaiting' }
export type Game = { id: string; date?: string; home: Team; away: Team; time: string; field: string; crew: string; result?: GameResult }

function team(name: string, image: string, width: number, height: number): Team {
  return { name, image, width, height }
}
export const fridayGames: Game[] = [
  { id: 'kickball-2027-oct24-1', home: team('Aquaholics', 'aquaholics.svg', 30.13, 26.145), away: team('Pitch, Please', 'pitch-please.svg', 30.13, 24.982), time: '6:15 PM', field: 'Field 1', crew: 'Ball of Duty' },
  { id: 'kickball-2027-oct24-2', home: team('Ball Busters', 'ball-busters.svg', 36, 32), away: team('The Pregame', 'pregame.svg', 28, 26), time: '6:15 PM', field: 'Field 2', crew: 'Cocktail Hour' },
  { id: 'kickball-2027-oct24-3', home: team('Ball of Duty', 'ball-busters-alt.svg', 30, 25.658), away: team('Cocktail Hour', 'cocktail-hour.svg', 32, 32), time: '7:15 PM', field: 'Field 1', crew: 'Pitch, Please' },
  { id: 'kickball-2027-oct24-4', home: team('Baby got bunt', 'baby-got-bunt.png', 34, 32), away: team('Bad Pitches', 'bad-pitches.svg', 34, 30), time: '7:15 PM', field: 'Field 2', crew: 'The Pregame' },
  { id: 'kickball-2027-oct24-5', home: team('50 Shades of Pink', 'shades-of-pink.svg', 34, 32), away: team('B-ALL-IN', 'all-in.png', 34, 29), time: '8:15 PM', field: 'Field 1', crew: 'Bad Pitches' },
  { id: 'kickball-2027-oct24-6', home: team('Nightmare Bunt Rotation', 'nightmare.svg', 34, 27), away: team('Los Vecinos', 'los-vecinos.svg', 34, 26), time: '8:15 PM', field: 'Field 2', crew: 'Ball Busters' },
]

export function TeamCell({ team }: { team: Team }) {
  return <td><div className="wc-team-logo"><img alt="" src={'/overview/' + team.image} style={{ width: team.width, height: team.height }} /></div>
    <span title={team.name}>{team.name}</span></td>
}

export const gamesInProgress: Game[] = [
  { ...fridayGames[0], result: { status: 'final', homeScore: 8, awayScore: 5 } },
  { ...fridayGames[1], result: { status: 'awaiting' } },
  ...fridayGames.slice(2),
]

export type GameDayProps = {
  scheduleWeek?: boolean
  games?: Game[]
  date?: string
  onFinalize?: (game: Game, score: FinalScore) => void
}

function ResultCell({ game, onFinalize }: { game: Game; onFinalize: GameDayProps['onFinalize'] }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const [saveError, setSaveError] = useState('')
  const result = game.result
  if (!result) return <td>—</td>
  if (result.status === 'final') return <td>Final · {result.homeScore}–{result.awayScore}</td>
  if (!onFinalize) return <td>Awaiting score</td>

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    try {
      onFinalize?.(game, { status: 'final', homeScore: Number(data.get('home')), awayScore: Number(data.get('away')) })
      dialog.current?.close()
    } catch {
      setSaveError('Couldn’t save the score. Check browser storage and try again.')
    }
  }

  return <td>
    <button type="button" className="wc-awaiting-score" onClick={() => { setSaveError(''); dialog.current?.showModal() }}>Awaiting score</button>
    <dialog className="wc-detail wc-score-dialog" aria-labelledby={titleId} ref={dialog} onClose={event => event.currentTarget.querySelector('form')?.reset()}>
      <form onSubmit={submit}>
        <h2 id={titleId}>Enter final score</h2>
        <p>{game.time} · {game.field}</p>
        {(['home', 'away'] as const).map(side => <Field key={side} label={(side === 'home' ? 'Home' : 'Away') + ' · ' + game[side].name}>
          <input autoFocus={side === 'home'} type="number" inputMode="numeric" required min="0" max={Number.MAX_SAFE_INTEGER} step="1" name={side} />
        </Field>)}
        {saveError && <p role="alert">{saveError}</p>}
        <footer><button type="button" onClick={() => dialog.current?.close()}>Cancel</button>
          <button type="submit">Mark final</button></footer>
      </form>
    </dialog>
  </td>
}

export function GameDay({ games = fridayGames, date = 'Fri, Oct 24', onFinalize, scheduleWeek = false }: GameDayProps) {
  const sort = useTableSort<Game>({
    Home: g => g.home.name, Away: g => g.away.name, Time: g => g.time,
    Field: g => g.field, 'Ref crew': g => g.crew,
    Result: g => g.result?.status === 'final' ? `Final ${g.result.homeScore}–${g.result.awayScore}` : g.result?.status || '',
  })
  const ordered = scheduleWeek ? games : sort.order(games)
  function header(label: string) {
    return scheduleWeek ? <th key={label} scope="col">{label}</th> : <SortHeader key={label} label={label} sort={sort} />
  }
  const showResults = games.some(game => game.result !== undefined)
  const columns = ['Time', 'Field', 'Ref crew']
  if (scheduleWeek) columns.unshift('Date')
  if (showResults) columns.push('Result')

  return <section className={scheduleWeek ? 'wc-game wc-panel sp-game-week' : 'wc-game wc-panel'} aria-label={scheduleWeek ? 'Games for ' + date : 'Game day'}>
    <div className="wc-matchups">
      {!scheduleWeek && <header className="wc-game-title"><h2>Game day</h2><span className="wc-ready">Ready</span></header>}
      <table aria-label={'Matchups for ' + date}>
        <thead><tr>{['Home', 'Away'].map(header)}</tr></thead>
        <tbody>{ordered.map(game => <tr key={game.id}><TeamCell team={game.home} /><TeamCell team={game.away} /></tr>)}</tbody>
      </table>
    </div>
    {!scheduleWeek && <strong className="wc-game-date">Next game: {date}</strong>}
    <div className="wc-table-scroll" role="region" aria-label="Game schedule, scroll for game details" tabIndex={0}>
      <table className={showResults ? 'wc-with-results' : undefined} aria-label={'Schedule details for ' + date}>
        <colgroup>{columns.map(label => <col key={label} />)}</colgroup>
        <thead><tr>{columns.map(header)}</tr></thead>
        <tbody>{ordered.map(game => <tr key={game.id} aria-label={game.home.name + ' vs ' + game.away.name}>
          {scheduleWeek && <td>{game.date ?? date}</td>}<td>{game.time}</td><td>{game.field}</td><td>{game.crew}</td>
          {showResults && <ResultCell game={game} onFinalize={onFinalize} />}
        </tr>)}</tbody>
      </table>
    </div>
  </section>
}
