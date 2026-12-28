import { useEffect, useRef } from 'react'

const confirmations = {
  free_agent: {
    title: <>You’re on the free<br /> agent list</>,
    summary: 'You’re all set for now.',
    steps: [
      ['Signup received', 'We have your free agent registration.'],
      ['We’ll match you with a team', 'Watch for an email and text when you’re assigned.'],
      ['Pay to confirm your spot', 'We’ll send your payment link with your team assignment.'],
    ],
  },
  existing_team: {
    title: 'Team request sent',
    summary: 'You’re all set for now. We’ll email you when there’s a decision.',
    steps: [
      ['Request sent', 'We sent your request to the coach.'],
      ['Coach reviews your request', 'We’ll let you know when the coach responds.'],
      ['Confirm your spot', 'If you’re approved, we’ll email you a payment link to confirm your spot.'],
    ],
  },
  coach: {
    title: 'Coaching request sent',
    summary: 'We’ve received your request to coach a team this spring. We’ll email you when the league reviews it.',
    steps: [
      ['Request received', 'Your coaching request is with the league.'],
      ['League approval', 'The commissioner will review your request.'],
      ['Set up your team and invite players', 'Once approved, you can name your team and share its signup link so players can join.'],
    ],
  },
}

export function RegistrationConfirmation({ role, team }: { role: keyof typeof confirmations; team?: string }) {
  const { title, summary, steps } = confirmations[role]
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    heading.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [])
  return <main className="wc-registration-frame wc-confirmation">
    <div className="wc-confirmation-content">
      <img className="wc-confirmation-badge" src="/registration/confirmation-badge.svg" alt="" />
      <header>
        <h1 className="registration-title" tabIndex={-1} ref={heading}>{title}</h1>
        <p>{role === 'existing_team' && `The coach of ${team || 'your selected team'} will review your request. `}{summary}</p>
      </header>
      <ol aria-label="Registration next steps">
        {steps.map(([label, details], index) => <li key={label}>
          <span className="wc-confirmation-icon" aria-hidden="true"><img src={`/registration/confirmation-${index === 0 ? 'check' : 'next'}.svg`} alt="" /></span>
          <div><strong>{label}</strong><p>{details}</p></div>
        </li>)}
      </ol>
    </div>
    <div className="wc-registration-photo"><img className="wc-confirmation-photo" src="/registration/confirmation-photo.png" alt="" /></div>
  </main>
}
