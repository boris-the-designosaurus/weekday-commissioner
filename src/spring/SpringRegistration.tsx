import { CoachSetup, ClubPreview, clubError } from './CoachSetup'
import { coachAccess, invitees } from './coach'
import {
  FlowIndex,
  FlowLink,
  previewId,
  preview,
  previewDraft,
  previewOpenings,
  declinedMessage,
} from './JoinFlows'
import { RegistrationBack } from '../design-system/Controls'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ChevronRight, RotateCcw } from 'lucide-react'
import { RegistrationProgress } from '../design-system/RegistrationProgress'
import { RegistrationStart } from '../design-system/RegistrationFrame'
import { TeamPicker } from './TeamPicker'
import { shirtPreviewColors, teamColors } from './teamColors'
import {
  fee,
  matches,
  newDraft,
  newClub,
  sizes,
  teams,
  teamByName,
  upgrade,
  validation,
  type Draft,
  type Step,
} from './model'
import { Member } from './Member'
import { useRegistrationMotion } from './useRegistrationMotion'
import './spring.css'

const asset = '/registration/spring/'
const storage = 'wc.spring27.application.v1'
const googleDemoKey = storage + '.googleDemo'
const googleDemoEmail = () => localStorage.getItem(googleDemoKey) || 'sam.rivera@example.com'
const steps = {
  identity: 1,
  recruit: 2,
  invite: 3,
  reviewClub: 5,
  club: 5,
  role: 0,
  questions: 1,
  match: 2,
  help: 2,
  request: 1,
  backup: 2,
  shirt: 3,
  profile: 4,
  pay: 5,
  pending: 5,
}
const roles = [
  ['free_agent', 'free', 'Join as a free agent', 'We’ll match you with a team.'],
  ['existing_team', 'team', 'Join an existing team', 'Choose a team with open spots.'],
  ['coach', 'coach', 'Create and coach a team', 'Requires commissioner approval.'],
]
const titles = {
  identity: 'Create your team',
  recruit: 'Welcome new players',
  invite: 'Invite your players',
  reviewClub: 'Review your team',
  club: 'Your team draft',
  role: 'How are you joining?',
  questions: 'Help us find your team',
  match: 'We found you a match!',
  help: 'Talk to commissioner',
  shirt: 'Make it yours',
  profile: 'Complete your profile',
  pay: 'Review & pay',
  pending: 'Pending approval',
  request: 'Team request',
  backup: 'Choose a backup team',
}
function SpringProgress({ step }: { step: keyof typeof steps }) {
  const target = steps[step] + 1
  const [landed, setLanded] = useState(target)
  const moving = landed < target && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!moving && landed !== target) setLanded(target)
  return (
    <div className="sr-progress">
      <RegistrationProgress
        step={moving ? landed + 1 : target}
        label={`Registration step ${target} of 6: ${titles[step]}`}
        animate={moving}
        onLand={() => setLanded(landed + 1)}
      />
    </div>
  )
}

function Choice({
  icon,
  title,
  detail,
  choose,
}: {
  icon: string
  title: string
  detail: string
  choose: () => void
}) {
  return (
    <button className="sr-choice" type="button" onClick={choose}>
      <span className={'sr-icon ' + icon}>
        <img src={asset + icon + '.svg'} alt="" />
        {icon === 'hands' && <img src={asset + 'spark.svg'} alt="" />}
        {icon === 'team' && title === 'Try another team' && <img src={asset + 'glass.svg'} alt="" />}
      </span>
      <span>
        <strong>{title}</strong>
        {detail}
      </span>
    </button>
  )
}
function demoTeam(role: string) {
  if (role === 'coach') return 'Friday Flyers'
  return ''
}

function restoreDraft(): Draft {
  const saved: Draft | null = JSON.parse(localStorage.getItem(storage) || 'null')
  if (!saved) return newDraft()
  if (saved.step === 'member' || saved.step === 'pending') return saved
  const defaults = newDraft()
  return prefillDemoProfile({
    ...defaults,
    ...saved,
    ...(saved.role === 'existing_team' && !saved.team && saved.step === 'profile'
      ? { step: 'request' as const }
      : {}),
    gender: saved.gender || defaults.gender,
    size: saved.size || defaults.size,
    request: saved.request || demoTeam(saved.role),
  })
}

function prefillDemoProfile(draft: Draft): Draft {
  if (draft.step !== 'profile' || draft.profilePrefilled) return draft
  return {
    ...draft,
    profilePrefilled: true,
    name: draft.name || 'Sam Rivera',
    phone: draft.phone || '805-555-0142',
    contact: draft.contact || 'Alex Rivera',
    relationship: draft.relationship || 'Sibling',
    emergency: draft.emergency || '805-555-0168',
  }
}

export function SpringRegistration() {
  if (previewId !== null && !preview) return <FlowIndex />
  return <RegistrationForm />
}
function RegistrationForm() {
  const [d, set] = useState<Draft>(() => (preview ? previewDraft(preview) : restoreDraft()))
  const [error, fail] = useState(preview?.error || '')
  const [busy, setBusy] = useState(false)
  const method = d.paymentMethod || ''
  const pick = (paymentMethod: string) => change({ paymentMethod })
  const [editName, edit] = useState(!d.name)
  const waiver = useRef<HTMLDialogElement>(null)
  const step = d.step
  const device = useRegistrationMotion([
    step,
    d.team,
    d.together,
    d.personalized,
    d.numbered,
    d.helpSent,
    editName,
    method,
    error,
  ])
  const team = teams.find((t) => t.name === d.team) || teams[0]
  const direct = d.role === 'existing_team'
  const deferred = direct && !team.autoApprove
  const access = coachAccess(d.email)
  const approved = d.role === 'coach' && !!access
  const setup = ['identity', 'recruit', 'invite', 'reviewClub', 'club'].includes(step)
  const coachRequest = d.role === 'coach' && !approved
  function chooseTeam(name: string) {
    const choice = teamByName(name)!
    go(choice.autoApprove ? 'shirt' : 'backup', {
      request: name,
      team: name,
      backup: d.request === name && !choice.autoApprove ? d.backup : '',
    })
  }
  const total = fee + (d.personalized ? upgrade : 0)
  useEffect(() => {
    if (preview) return
    try {
      localStorage.setItem(storage, JSON.stringify(d))
      if (approved && (setup || step === 'profile'))
        localStorage.setItem(storage + '.coach.' + d.email, JSON.stringify(d))
    } catch {
      fail('Unable to save on this device. Free some browser storage and try again.')
    }
  }, [d])
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [step])
  function change(patch: Partial<Draft>) {
    fail('')
    set((prev) =>
      prefillDemoProfile({
        ...prev,
        ...patch,
        ...('email' in patch || 'name' in patch ? { waiver: false } : {}),
      }),
    )
  }
  function go(step: Step, patch: Partial<Draft> = {}) {
    change({ ...patch, step })
  }
  function signIn(value: string, google = false) {
    const email = value.trim().toLowerCase()
    const saved =
      !preview &&
      (localStorage.getItem(storage + '.saved.' + email) || localStorage.getItem(storage + '.coach.' + email))
    if (saved) {
      const account: Draft = JSON.parse(saved)
      edit(!account.name)
      set(prefillDemoProfile(account))
      return
    }
    const returning = coachAccess(email) === 'returning'
    edit(!google && !returning)
    fail('')
    set({
      ...newDraft(),
      step: 'role',
      email,
      name: returning ? 'Alex Rivera' : google ? 'Sam Rivera' : '',
      club: newClub(returning),
    })
  }
  function logout() {
    set(newDraft())
    edit(true)
    fail('')
  }
  function resetOnboarding() {
    if (
      busy ||
      !window.confirm(
        'Restart onboarding? Your current draft will be cleared. Completed registrations and pending requests will be kept.',
      )
    )
      return
    // A saved Google demo would otherwise skip onboarding on the next sign-in.
    if (localStorage.getItem(storage + '.saved.' + googleDemoEmail())) {
      localStorage.setItem(googleDemoKey, `sam.rivera+${crypto.randomUUID().slice(0, 8)}@example.com`)
    }
    logout()
    window.scrollTo(0, 0)
  }
  const resetButton = preview ? (
    <FlowLink />
  ) : (
    <>
      {import.meta.env.DEV && <FlowLink />}
      <button type="button" className="reset-button sr-reset" disabled={busy} onClick={resetOnboarding}>
        <RotateCcw size={14} aria-hidden="true" /> Reset onboarding
      </button>
    </>
  )
  async function submit(action: string) {
    if (busy) return
    if (preview) {
      if (action === 'help') return change({ helpSent: true })
      if (action === 'decline') return fail(declinedMessage)
      if (action === 'request') return go('pending')
      if (action === 'demo-decline') {
        return go(teamByName(d.backup)?.autoApprove ? 'member' : 'pending', { team: d.backup })
      }
      return go('member')
    }
    setBusy(true)
    try {
      const res = await fetch('/api/spring27', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ draft: { ...d, club: undefined }, method: action }),
      })
      const result = await res.json()
      if (!res.ok) return fail(result.error)
      if (action === 'help') change({ helpSent: true })
      else if (result.state === 'member' || result.state === 'pending') {
        const account = { ...result.draft, step: result.state, receipt: result.receipt }
        localStorage.setItem(storage + '.saved.' + account.email, JSON.stringify(account))
        set(prefillDemoProfile(account))
      } else fail('Could not verify your registration. Please retry.')
    } catch {
      fail('Could not confirm your request. Retry here to check the same registration.')
    } finally {
      setBusy(false)
    }
  }
  if (step === 'member')
    return (
      <>
        <Member preview={!!preview} draft={d} team={team} logout={logout} />
        {resetButton}
      </>
    )
  if (step === 'start')
    return (
      <div className="site-shell">
        <div ref={device} className="device">
          <RegistrationStart
            email={d.email}
            onEmailChange={(email) => change({ email })}
            onContinue={() => signIn(d.email)}
            onGoogle={() => signIn(preview ? preview.fields.email || 'sam.rivera@example.com' : googleDemoEmail(), true)}
          />
        </div>
        {resetButton}
      </div>
    )

  function input(key: keyof Draft, label: string, type = 'text', placeholder = '', maxLength = 80) {
    return (
      <label>
        {key !== 'lettering' && key !== 'number' && label}
        <input
          required
          type={type}
          aria-label={label}
          placeholder={placeholder}
          maxLength={maxLength}
          pattern={
            type === 'tel' ? undefined : key === 'number' ? '[0-9]{1,2}' : type === 'email' ? undefined : '.*\\S.*'
          }
          value={String(d[key])}
          onChange={(e) => change({ [key]: e.target.value })}
        />
      </label>
    )
  }
  function select(key: keyof Draft, label: string, values: string[], required = true) {
    return (
      <label>
        {label}
        <select required={required} value={String(d[key])} onChange={(e) => change({ [key]: e.target.value })}>
          <option hidden={required} value="">
            {required ? 'Select…' : 'No preference'}
          </option>
          {values.map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </label>
    )
  }
  function segments(key: 'style' | 'experience' | 'size' | 'together', label: string, values: string[]) {
    const selected = key === 'together' ? Number(d.together) : values.indexOf(d[key])
    function choose(value: string, index: number) {
      if (key === 'together')
        change(
          index ? { together: true, friend: d.friend || 'jordan@example.com' } : { together: false, friend: '' },
        )
      else change({ [key]: value })
    }
    return (
      <div className={key === 'size' ? 'sr-size' : key === 'together' ? 'sr-friend' : undefined}>
        {label}
        <div className="sr-segments" role="group" aria-label={label}>
          {selected >= 0 && (
            <span
              aria-hidden="true"
              style={{ transform: `translateX(calc(${selected} * (100% + var(--segment-gap))))` }}
            />
          )}
          {values.map((v, index) => (
            <button type="button" key={v} aria-pressed={selected === index} onClick={() => choose(v, index)}>
              {v}
            </button>
          ))}
        </div>
      </div>
    )
  }
  function check(key: keyof Draft, label: ReactNode, required = false) {
    return (
      <label className="sr-check">
        <input
          type="checkbox"
          required={required}
          checked={Boolean(d[key])}
          onChange={(e) => {
            const checked = e.target.checked
            if (key === 'numbered' && checked && !d.number) {
              change({ numbered: true, number: '7' })
              return
            }
            if (key === 'personalized' && checked && !d.lettering) {
              const parts = (d.name.trim() || 'Sam Rivera').split(/\s+/)
              const surname = parts[parts.length - 1]
              if (parts.length > 1 && surname.length <= 14) {
                change({ personalized: true, lettering: surname })
                return
              }
            }
            change({ [key]: checked })
          }}
        />
        <span>{label}</span>
      </label>
    )
  }
  function actions(back: Step, label = '', disabled = false) {
    return (
      <div className="sr-actions">
        <RegistrationBack onBack={() => go(back)} />
        {label && (
          <button type="submit" disabled={disabled || busy}>
            {busy ? 'Checking…' : label}
            <ChevronRight size={20} />
          </button>
        )}
      </div>
    )
  }
  function advance() {
    if (step === 'identity') {
      const problem = clubError(d)
      if (problem) return fail(problem)
      return go('recruit', { request: d.club.name.trim(), club: { ...d.club, name: d.club.name.trim() } })
    }
    if (step === 'recruit')
      return d.club.message.trim() ? go('invite') : fail('Write a short message for players.')
    if (step === 'invite') {
      const { addresses, error } = invitees(d.club.recipients, d.email)
      if (error) return fail(error)
      return go('profile', { club: { ...d.club, recipients: addresses.join(', ') } })
    }
    if (step === 'reviewClub') return go('club')
    if (step === 'questions') go('match', { team: matches(d)[0].name, helpSent: false })
    if (step === 'request' && coachRequest) go('profile')
    if (step === 'shirt') d.size ? go('profile') : fail('Choose a shirt size.')
    if (step === 'profile') {
      const message = validation(d)
      if (message) return fail(message)
      if (approved) return go('reviewClub')
      if (coachRequest) void submit('request')
      else go('pay')
    }
    if (step === 'help') void submit('help')
    if (step === 'pay' && method) {
      if (deferred && method === 'decline')
        return fail('Test card declined. No charge was made. Choose a different test card.')
      void submit(deferred ? 'request' : method)
    }
  }
  const photo =
    step === 'questions' || (step === 'request' && direct) || step === 'backup'
      ? 'profile-team'
      : step === 'profile'
        ? 'team-welcome'
        : 'joining-field'
  return (
    <div className="site-shell">
      <div ref={device} className="device">
        <main className={'registration-start sr sr-' + step}>
          <section>
            <SpringProgress step={step} />
            <h1>
              {step === 'pay' && deferred
                ? 'Review your request'
                : step === 'request' && direct
                  ? 'Choose your team'
                  : step === 'request'
                    ? roles.find((r) => r[0] === d.role)?.[2]
                    : titles[step]}
            </h1>
            <form
              key={step}
              onSubmit={(e) => {
                e.preventDefault()
                advance()
              }}
            >
              <fieldset disabled={busy}>
                {step === 'role' && (
                  <>
                    {roles.map(([role, icon, title, detail]) => (
                      <Choice
                        key={role}
                        icon={icon}
                        title={title}
                        detail={role === 'coach' && access ? 'Preapproved · Set up your team.' : detail}
                        choose={() =>
                          go(
                            role === 'coach' && access
                              ? 'identity'
                              : role === 'free_agent'
                                ? 'questions'
                                : 'request',
                            {
                              role,
                              request: role === d.role && d.request ? d.request : demoTeam(role),
                              team: '',
                              backup: role === d.role ? d.backup : '',
                            },
                          )
                        }
                      />
                    ))}
                    {actions('start')}
                  </>
                )}
                {setup && (
                  <>
                    <CoachSetup
                      draft={d}
                      update={(patch) => change({ club: { ...d.club, ...patch } })}
                      preview={!!preview}
                      logout={logout}
                      edit={() => go('identity')}
                    />
                    {step === 'identity' && actions('role', 'Continue')}
                    {step === 'recruit' && actions('identity', 'Continue')}
                    {step === 'invite' &&
                      actions('recruit', d.club.recipients.trim() ? 'Continue' : 'Skip for now')}
                    {step === 'reviewClub' && actions('profile', 'Save draft')}
                  </>
                )}
                {step === 'questions' && (
                  <>
                    {segments('style', 'Playing style', ['Social', 'Balanced', 'Competitive'])}
                    {segments('experience', 'Kickball experience', ['New', 'Some', 'A lot'])}
                    {select('gender', 'Gender', ['Woman', 'Man', 'Nonbinary', 'Prefer not to say'])}
                    {select(
                      'position',
                      'Preferred position (optional)',
                      ['Outfield', 'Infield', 'Pitcher', 'Catcher'],
                      false,
                    )}
                    {segments('together', 'Are you joining with a friend?', ['No', 'Yes'])}
                    {d.together && input('friend', 'Friend’s email', 'email')}
                    {actions('role', 'Continue')}
                  </>
                )}
                {direct && (step === 'request' || step === 'backup') && (
                  <TeamPicker
                    sample={preview ? previewOpenings(preview, step) : undefined}
                    primary={step === 'backup' ? d.request : undefined}
                    selected={step === 'backup' ? d.backup : d.request}
                    choose={(name) => (step === 'backup' ? change({ backup: name }) : chooseTeam(name))}
                    joinNow={chooseTeam}
                    back={() => go(step === 'backup' ? 'request' : 'role')}
                    proceed={() => go('shirt')}
                  />
                )}
                {step === 'request' && coachRequest && (
                  <>
                    {input('request', 'Team name')}
                    <label>
                      Message (optional)
                      <textarea value={d.note} onChange={(e) => change({ note: e.target.value })} />
                    </label>
                    <small>Commissioner approval is required. No payment is due now.</small>
                    {actions('role', 'Continue')}
                  </>
                )}
                {step === 'match' && (
                  <>
                    <div className="sr-reasons">
                      Based on your preferences, we think the {team.name} would be a great fit.
                      <ul>
                        <li>
                          {team.style === d.style
                            ? 'Matches your ' + d.style.toLowerCase() + ' playing style'
                            : team.style + ' playing style'}
                        </li>
                        <li>
                          {d.experience === 'New' ? 'Welcomes first-time players' : 'Mixed experience levels'}
                        </li>
                        <li>{d.together ? 'Room for you and a friend' : 'Space on the roster'}</li>
                      </ul>
                    </div>
                    <Choice
                      icon="hands"
                      title={'Join the ' + team.name}
                      detail="Customize your team shirt next."
                      choose={() => go('shirt')}
                    />
                    <Choice
                      icon="team"
                      title="Try another team"
                      detail="Show me another available match."
                      choose={() => {
                        const options = matches(d)
                        change({
                          team: options[(options.findIndex((t) => t.name === team.name) + 1) % options.length]
                            .name,
                        })
                      }}
                    />
                    <Choice
                      icon="chat"
                      title="Talk to commissioner"
                      detail="Get help finding the right team."
                      choose={() => go('help', { help: d.help || 'Can you help me find the right team?' })}
                    />
                    {actions('questions')}
                  </>
                )}
                {step === 'help' && (
                  <>
                    {d.helpSent ? (
                      <div role="status">
                        Your question is saved in the demo help queue. Your match is unchanged.
                      </div>
                    ) : (
                      <label>
                        How can we help?
                        <textarea required value={d.help} onChange={(e) => change({ help: e.target.value })} />
                      </label>
                    )}
                    {actions('match', d.helpSent ? '' : 'Submit question')}
                  </>
                )}
                {step === 'shirt' && (
                  <>
                    <div className="sr-intro">
                      {direct && (
                        <>
                          <strong>{team.name}</strong>
                          <br />
                        </>
                      )}
                      Your {team.color.toLowerCase()} team shirt is included.
                      <br />
                      {deferred
                        ? 'If you join your backup, the color and logo will change automatically.'
                        : 'Choose a size and any extras you want.'}
                    </div>
                    {segments('size', 'Shirt size', sizes)}
                    <div>
                      {check('personalized', 'Name on back (+$10)')}
                      {d.personalized && input('lettering', 'Name on back', 'text', 'Enter a name', 14)}
                    </div>
                    <div>
                      {check('numbered', 'Shirt number')}
                      {d.numbered && input('number', 'Shirt number', 'text', '0–99', 2)}
                    </div>
                    {check('logo', 'Team logo on front')}
                    {actions(direct ? (deferred ? 'backup' : 'request') : 'match', 'Continue')}
                  </>
                )}
                {step === 'profile' && (
                  <>
                    {editName ? (
                      <>
                        {input('name', 'Full name')}
                        {d.role === 'coach' ? <div>{d.email}</div> : input('email', 'Email address', 'email')}
                      </>
                    ) : (
                      <div className="sr-user">
                        <button type="button" onClick={() => edit(true)}>
                          Edit
                        </button>
                        {d.name}
                        <br />
                        {d.email}
                      </div>
                    )}
                    {input('phone', 'Your phone number', 'tel', '( ___ )   –   ___   –   ____')}
                    <strong>Emergency contact</strong>
                    <div className="sr-pair">
                      {input('contact', 'Emergency contact name')}
                      {input('relationship', 'Relationship')}
                    </div>
                    {input('emergency', 'Emergency phone number', 'tel', '( ___ )   –   ___   –   ____')}
                    {check('adult', 'I’m 21 or older', true)}
                    {check(
                      'waiver',
                      <>
                        I have read and agree to the{' '}
                        <button type="button" className="sr-link" onClick={() => waiver.current?.showModal()}>
                          Liability Waiver
                        </button>{' '}
                        and electronically sign it by checking this box.
                      </>,
                      true,
                    )}
                    {actions(
                      approved ? 'invite' : coachRequest ? 'request' : 'shirt',
                      coachRequest ? 'Request approval' : 'Continue',
                    )}
                  </>
                )}
                {step === 'pay' && (
                  <>
                    {deferred && (
                      <div className="sr-deferred">
                        <strong>$0 due today</strong>Choose a test payment method. We’ll only charge ${total} once{' '}
                        {d.request} or your backup confirms a spot.
                      </div>
                    )}
                    <button
                      type="button"
                      className="sr-pay-option"
                      aria-pressed={method === 'test-google'}
                      onClick={() => {
                        pick('test-google')
                        fail('')
                      }}
                    >
                      {deferred ? 'Save' : 'Buy with'} <img src={asset + 'google.svg'} alt="Google" />
                      <img src={asset + 'pay.svg'} alt="Pay" />
                    </button>
                    <div className="sr-or">{deferred ? 'or save a test card' : 'or pay by credit card'}</div>
                    <button
                      type="button"
                      className="sr-pay-option"
                      aria-pressed={method.includes('card') || method === 'decline'}
                      onClick={() => {
                        pick('test-card')
                        fail('')
                      }}
                    >
                      {deferred ? 'Save credit card' : 'Pay with credit card'}
                    </button>
                    {method && method !== 'test-google' && (
                      <label>
                        Test card
                        <select
                          value={method}
                          onChange={(e) => {
                            pick(e.target.value)
                            fail('')
                          }}
                        >
                          <option value="test-card">Approved · 4242</option>
                          <option value="decline">Declined · 0002</option>
                        </select>
                      </label>
                    )}
                    {actions('profile', deferred ? 'Submit request' : 'Pay $' + total + '.00', !method)}
                    <small>Test checkout only. No real payment will be taken.</small>
                  </>
                )}
                {step === 'pending' && (
                  <>
                    {direct && d.backup ? (
                      <>
                        <div className="sr-deferred">
                          <strong>You’re all set, {d.name.split(' ')[0]}!</strong>
                          {d.team === d.backup ? (
                            <>Your first choice declined. We’re waiting for {d.backup} to approve your spot.</>
                          ) : (
                            <>
                              We’re waiting for {d.request} to approve your spot. We’ll only try {d.backup} if they
                              decline.
                            </>
                          )}
                        </div>
                        <div className="sr-placement">
                          <div>
                            First choice <b>{d.request}</b>
                          </div>
                          <div>
                            Backup <b>{d.backup}</b>
                          </div>
                          <div>
                            Shirt{' '}
                            <b>
                              {d.size} · {team.color}
                            </b>
                          </div>
                          <div>
                            Charged today <b>$0</b>
                          </div>
                          <div>
                            Due on placement <b>${total}</b>
                          </div>
                        </div>
                        <details className="sr-demo">
                          <summary>Demo coach controls</summary>
                          <button type="button" className="sr-wide" onClick={() => submit('demo-approve')}>
                            Simulate approval by {team.name}
                          </button>
                          {d.team !== d.backup && (
                            <button type="button" className="sr-wide" onClick={() => submit('demo-decline')}>
                              Simulate decline and try backup
                            </button>
                          )}
                        </details>
                      </>
                    ) : (
                      <div>
                        Your request for {d.request} is waiting for {coachRequest ? 'commissioner' : 'coach'}{' '}
                        approval. You haven’t been charged.
                      </div>
                    )}
                    <button type="button" className="sr-wide" onClick={logout}>
                      Sign out
                    </button>
                  </>
                )}
                {error && <div role="alert">{error}</div>}
              </fieldset>
            </form>
            <dialog ref={waiver}>
              <h2>Liability Waiver · Demo</h2>
              <p>
                I understand that kickball involves risks of injury. I voluntarily participate, accept those risks
                and release the league and its organizers from liability to the extent permitted by law.
              </p>
              <button onClick={() => waiver.current?.close()}>Close</button>
            </dialog>
          </section>
          {setup ? (
            <ClubPreview club={d.club} />
          ) : step === 'pay' ? (
            <aside className="sr-summary">
              <h2>Summary</h2>
              <h3>Spring 2027 Kickball</h3>
              {deferred && (
                <>
                  <div>
                    First choice<span>{d.request}</span>
                  </div>
                  <div>
                    Backup<span>{d.backup}</span>
                  </div>
                </>
              )}
              <div>
                Season registration<span>$40.00</span>
              </div>
              <div>
                Team shirt<span>Included</span>
                <small>
                  {team.name} · {team.color} · {d.size} {d.personalized && d.lettering.toUpperCase()}{' '}
                  {d.numbered && d.number}
                </small>
              </div>
              {d.personalized && (
                <div>
                  Premium shirt upgrade<span>$10.00</span>
                </div>
              )}
              <div>
                <b>{deferred ? 'Due on placement' : 'Total'}</b>
                <b>${total}.00</b>
              </div>
            </aside>
          ) : step === 'shirt' ? (
            <aside className="sr-shirts" style={shirtPreviewColors(team.hex)}>
              {['Front', 'Back'].map((side) => (
                <div key={side}>
                  <div className="sr-jersey" style={{ background: team.hex }}>
                    {side === 'Front' ? (
                      d.logo && <img src={'/' + team.logo} alt={team.name} />
                    ) : (
                      <>
                        <b>{d.personalized && d.lettering}</b>
                        <strong>{d.numbered && d.number}</strong>
                      </>
                    )}
                  </div>
                  {side}
                </div>
              ))}
            </aside>
          ) : step === 'match' ? (
            <aside className="sr-team" style={teamColors(team.hex)}>
              <img src={'/' + team.logo} alt="" />
              <h2>{team.name}</h2>
              <blockquote>“{team.quote}”</blockquote>
              <strong>
                <img src={asset + 'alex.png'} alt="" />
                Coach {team.coach}
              </strong>
              <dl>
                {[
                  ['Playing style', team.style],
                  ['Experience', 'Mixed'],
                  ['Players', matches(d).find((t) => t.name === team.name)?.players + ' of 16'],
                  ['Team color', team.color],
                  ['Established', '2024'],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </aside>
          ) : (
            <div className="registration-start-photo">
              <img src={'/registration/' + photo + '.png'} alt="" />
            </div>
          )}
        </main>
      </div>
      {resetButton}
    </div>
  )
}
