import { RegistrationBack } from '../design-system/Controls'
import { useEffect, useState } from 'react'
import { Check, ChevronRight } from 'lucide-react'
import { teamByName, type Opening } from './model'

type Props = {
  sample?: Opening[]
  primary?: string
  selected: string
  choose: (name: string) => void
  back: () => void
  proceed: () => void
  joinNow: (name: string) => void
}

export function TeamPicker({ sample, primary, selected, choose, back, proceed, joinNow }: Props) {
  const [loaded, setList] = useState<Opening[] | null>(null)
  const list = sample ?? loaded
  const [failed, setFailed] = useState(false)
  const [attempt, retry] = useState(0)
  useEffect(() => {
    if (sample) return
    const controller = new AbortController()
    setFailed(false)
    fetch('/api/spring27/teams', { signal: controller.signal, cache: 'no-store' })
      .then((response) => {
        if (!response.ok) throw new Error()
        return response.json()
      })
      .then((data) => {
        if (!controller.signal.aborted) setList(data)
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true)
      })
    return () => controller.abort()
  }, [attempt, sample])
  const choices = list?.filter((t) => t.name !== primary)
  const valid = choices?.some((t) => t.name === selected)
  const unavailable = primary && list && !list.some((t) => t.name === primary)
  return (
    <>
      <p className="sr-picker-intro">
        {primary ? (
          <>
            We’ll ask <strong>{primary}</strong> first. We’ll only try your backup if your first choice declines.
            No charge until you have a spot.
          </>
        ) : (
          'Choose a team with open spots. Instant approval takes you straight to your team shirt.'
        )}
      </p>
      {failed ? (
        <button type="button" className="sr-wide" onClick={() => retry(attempt + 1)}>
          Couldn’t load teams. Try again
        </button>
      ) : !list ? (
        <span role="status">Checking open spots…</span>
      ) : unavailable ? (
        <span role="alert">Your first choice is full. Go back to choose another team.</span>
      ) : !choices?.length ? (
        <span role="status">No other teams are accepting players right now.</span>
      ) : (
        <div
          className="sr-team-grid"
          role="group"
          aria-label={primary ? 'Backup team' : 'Teams accepting players'}
        >
          {choices.map(({ name, spots }) => {
            const team = teamByName(name)!
            return (
              <button type="button" key={name} aria-pressed={selected === name} onClick={() => choose(name)}>
                <img src={'/' + team.logo} alt="" />
                <span>
                  <strong>{name}</strong>
                  <small>
                    {spots} {spots === 1 ? 'spot' : 'spots'} open
                  </small>
                  <span className={team.autoApprove ? 'instant' : ''}>
                    {team.autoApprove ? 'Instant approval' : 'Coach approval'}
                  </span>
                </span>
                {selected === name && <Check size={15} />}
              </button>
            )
          })}
        </div>
      )}
      {primary && valid && !unavailable && teamByName(selected)?.autoApprove && (
        <button type="button" className="sr-switch-team" onClick={() => joinNow(selected)}>
          Join {selected} now instead
        </button>
      )}
      <div className="sr-actions">
        <RegistrationBack onBack={back} />
        {primary && (
          <button type="button" className="sr-continue" disabled={!valid || !!unavailable} onClick={proceed}>
            Continue <ChevronRight size={20} />
          </button>
        )}
      </div>
    </>
  )
}
