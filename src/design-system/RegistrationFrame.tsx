import { useState, type ReactNode } from 'react'
import { RegistrationProgress } from './RegistrationProgress'
import { Field } from './Controls'

function RegistrationStepKick({ step, animate }: { step: 2 | 3; animate: boolean }) {
  const [landed, setLanded] = useState(false)
  return <div className="wc-step-kick" onAnimationEnd={event => {
    if (event.animationName === 'registration-squash') setLanded(true)
  }}>
    {animate && !landed && <RegistrationProgress step={step} />}
    <img hidden={animate && !landed} src={step === 2 ? '/registration/account-progress.svg' : '/registration/profile-progress.svg'}
      alt={step === 2 ? 'Registration step 2 of 6: Create your account' : 'Registration step 3 of 6: Complete your profile'} />
  </div>
}

export function RegistrationFrame({ children, teamDetailsRole, welcome = false, account = false, step = 1, animate = false }: { children: ReactNode; teamDetailsRole?: 'existing_team' | 'coach' | 'free_agent'; welcome?: boolean; account?: boolean; step?: number; animate?: boolean }) {
  return <div className={'wc-registration-frame' + (welcome ? ' is-welcome' : account ? ' is-account' : step === 3 ? ' is-profile' : '')}>
    <div className="wc-registration-column">
      {welcome
        ? <img className="wc-registration-logo" src="/registration/logo.svg" width="50" height="50" alt="" />
        : (account || step === 3) ? <RegistrationStepKick key={step} step={account ? 2 : 3} animate={animate} />
        : <div className="wc-step-kick"><RegistrationProgress step={step} animate={animate} /></div>}
      {children}
    </div>
    <div className="wc-registration-photo">
      {account
        ? <img className="wc-registration-portrait" src="/registration/account-field.png" alt="A player in a red jersey kicks under the field lights at dusk" />
        : step === 3 ? <img className="wc-profile-portrait" src="/registration/profile-team.png" alt="Kickball teammates celebrating with a trophy" />
        : step === 4 ? <img className="wc-joining-photo" src="/registration/joining-field.png" alt="A kickball player running as a teammate throws a red ball behind her" />
        : teamDetailsRole ? <img className={teamDetailsRole === 'coach' ? 'wc-coach-photo' : 'wc-team-welcome-photo'} src="/registration/team-welcome.png" alt="A player running through a tunnel of high fives" />
        : <img src="/registration/beach.png" alt="A kickball game on the beach in Santa Barbara" />}
    </div>
  </div>
}

export function RegistrationWelcome({ onContinue }: { onContinue: () => void }) {
  return <main className="wc-registration-welcome">
    <h1>Become a local legend</h1>
    <p>Big plays. New friends. Beach days worth showing up for.</p>
    <ul>
      <li><span className="wc-group-icon"><img src="/registration/group-fill.svg" alt="" /><img src="/registration/group.svg" alt="" /></span>Join solo, with friends, or as a team</li>
      <li><img src="/registration/skills.svg" alt="" />All skill levels welcome</li>
      <li><span className="wc-postgame-icon"><img src="/registration/postgame.svg" alt="" /></span>Postgame hangs at our sponsor bar</li>
    </ul>
    <section>
      <h2>Spring ’27 Kickball</h2>
      <p>Fridays · East Beach<br />Starts May 28th · 5:30 PM</p>
      <button type="button" className="wc-registration-solid-button" onClick={onContinue}>Sign up<img src="/registration/continue-chevron.svg" alt="" /></button>
    </section>
  </main>
}

type AccountProps = { email: string; onEmailChange: (email: string) => void; onContinue: () => void; onGoogle?: () => void }

export function RegistrationStart(props: AccountProps) {
  return <main className="registration-start">
    <section>
      <img src="/registration/start-progress.svg" alt="Start of registration" />
      <h1>Spring Kickball 2027</h1>
      <p>Fridays · East Beach · May 28<br />$40 · 8 weeks · Team shirt included</p>
      <RegistrationAccountForm {...props} />
    </section>
    <div className="registration-start-photo">
      <img src="/registration/account-field.png" alt="Kickball player in a red jersey kicking under the field lights at dusk" />
    </div>
  </main>
}

export function RegistrationAccountForm({ email, onEmailChange, onContinue, onGoogle }: AccountProps) {
  return <form className="form-panel account-panel" onSubmit={event => { event.preventDefault(); onContinue() }}>
      <button className="wc-subtle-button" type="button" onClick={onGoogle} disabled={!onGoogle}><span className="wc-account-icon"><img src="/registration/google.svg" alt="" /></span>Continue with Google</button>
      <div className="divider"><span>or</span></div>
      <div className="wc-account-email">
        <Field label="Email address"><input required type="email" value={email} onChange={(e) => onEmailChange(e.target.value)} placeholder="name@email.com" /></Field>
        <button className="wc-subtle-button" type="submit"><img src="/registration/email.svg" alt="" />Continue with Email</button>
      </div>
    </form>
}
