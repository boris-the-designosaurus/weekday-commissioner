import { ArrowLeft, ArrowRight, GitBranch } from 'lucide-react'
import { newDraft, newClub, teamByName, teams, type Draft, type Step } from './model'
import './joinFlows.css'

const instant = 'Ball Busters'
const first = 'Aquaholics'
const other = 'Bad Pitches'
const review = { request: first, team: first, backup: instant }
const second = { ...review, backup: other, team: other }
const card = { paymentMethod: 'test-card', adult: true, waiver: true }
const decline = { ...card, paymentMethod: 'decline' }
export const declinedMessage =
  'Test card declined. No charge was made. Choose a different test card and try again.'
function scene(id: string, title: string, step: Step, fields: Partial<Draft> = {}, error = '') {
  return { id, title, step, fields, error }
}
const coach = {
  role: 'coach',
  email: 'coach@example.com',
  request: 'Shore Breakers',
  club: { ...newClub(), name: 'Shore Breakers', recipients: 'casey@example.com, lee@example.com' },
}
const routes = [
  {
    title: 'Join as a free agent',
    text: 'Set your preferences, try different matches and customize your shirt.',
    screens: [
      scene('free-agent', 'Find a team', 'questions', { role: 'free_agent' }),
      scene('match', 'Review a match', 'match', { role: 'free_agent', team: instant }),
    ],
  },
  {
    title: 'Create and coach a team',
    text: 'Preapproved coaches can prepare a team without publishing it. Email delivery is disabled in previews.',
    screens: [
      scene('coach', 'Start preapproved coach walkthrough', 'identity', coach),
      scene('coach-new', 'New coach · sign in', 'start', { email: coach.email, name: '' }),
      scene('coach-returning', 'Returning coach · sign in', 'start', { email: 'returning.coach@example.com' }),
      scene('coach-name', 'Team name and logo', 'identity', { ...coach, club: newClub() }),
      scene('coach-settings', 'Free agents and message', 'recruit', coach),
      scene('coach-invites', 'Invite players', 'invite', coach),
      scene('coach-profile', 'Coach profile and waiver', 'profile', coach),
      scene('coach-review', 'Review draft', 'reviewClub', { ...coach, adult: true, waiver: true }),
      scene('coach-saved', 'Saved team', 'club', { ...coach, adult: true, waiver: true }),
      scene('coach-request', 'Approval required', 'request', { role: 'coach', request: 'Friday Flyers' }),
    ],
  },
  {
    title: 'Choose a team',
    text: 'Only teams with open spots appear. Look for the approval type under each name.',
    screens: [
      scene('start', 'Sign in', 'start'),
      scene('role', 'How are you joining?', 'role', { email: coach.email }),
      scene('teams', 'Teams accepting players', 'request'),
    ],
  },
  {
    title: 'Instant approval',
    logo: instant,
    text: 'Ball Busters accepts players immediately. Payment confirms the spot.',
    screens: [
      scene('shirt', 'Customize the shirt', 'shirt'),
      scene('profile', 'Profile, age and waiver', 'profile'),
      scene('pay', 'Pay now', 'pay', card),
      scene('declined', 'Card declined · retry', 'pay', decline, declinedMessage),
      scene('joined', 'Ball Busters overview', 'member', card),
    ],
  },
  {
    title: 'Coach approval',
    logo: first,
    text: 'Wait for Aquaholics while keeping a backup. Finish onboarding now and pay $0 today.',
    screens: [
      scene('backup', 'Choose a backup', 'backup', { ...review, backup: '' }),
      scene('switch', 'Wait or join Ball Busters now', 'backup', review),
      scene('review-shirt', 'First-choice shirt', 'shirt', review),
      scene('review-profile', 'Profile, age and waiver', 'profile', review),
      scene('review', 'Save payment method', 'pay', { ...review, ...card }),
      scene('review-declined', 'Card declined · retry', 'pay', { ...review, ...decline }, declinedMessage),
      scene('pending', 'Waiting for Aquaholics', 'pending', { ...review, ...card }),
      scene('approved', 'Aquaholics approved', 'member', { ...review, ...card }),
    ],
  },
  {
    title: 'First choice declines',
    logo: other,
    text: 'An instant backup confirms immediately. A second coach review keeps the request pending at $0.',
    screens: [
      scene('fallback', 'Instant backup · Ball Busters', 'member', { ...review, ...card, team: instant }),
      scene('manual', 'Bad Pitches chosen as backup', 'pending', { ...review, ...card, backup: other }),
      scene('waiting', 'Waiting for Bad Pitches', 'pending', { ...second, ...card }),
      scene('placed', 'Bad Pitches approved', 'member', { ...second, ...card }),
    ],
  },
  {
    title: 'Availability changes',
    text: 'See what happens when spots disappear during onboarding.',
    screens: [
      scene('empty', 'No teams available', 'request'),
      scene('full', 'First choice filled up', 'backup', review),
      scene('no-backup', 'No backup available', 'backup', { ...review, backup: '' }),
      scene(
        'unavailable',
        'Team full at checkout',
        'pay',
        card,
        'A selected team is no longer accepting players. Go back to choose another team. No charge was made.',
      ),
    ],
  },
]
const scenes = routes.flatMap((route) => route.screens)
export type Scene = (typeof scenes)[number]
export const previewLink = '?flow=registration&preview='
const clientDemo = import.meta.env.MODE === 'client-demo'
export const previewId = clientDemo || import.meta.env.DEV
  ? new URLSearchParams(location.search).get('preview') ?? (clientDemo ? 'role' : null)
  : null
export const preview = scenes.find((s) => s.id === previewId)
export function previewDraft(s: Scene): Draft {
  const details = ['shirt', 'profile', 'pay', 'member', 'pending'].includes(s.step)
  return {
    ...newDraft(),
    step: s.step,
    name: 'Sam Rivera',
    email: 'sam.rivera@example.com',
    role: 'existing_team',
    phone: '805-555-0142',
    contact: 'Alex Rivera',
    relationship: 'Sibling',
    emergency: '805-555-0168',
    ...(details
      ? { team: instant, request: instant, personalized: true, lettering: 'Rivera', numbered: true, number: '7' }
      : {}),
    ...s.fields,
  }
}
const openings = teams.filter((t) => t.accepting).map((t, i) => ({ name: t.name, spots: 1 + (i % 5) }))
export function previewOpenings(s: Scene, step: Step) {
  if (s.id === 'empty') return []
  if (step === 'backup' && s.id === 'full') return openings.filter((t) => t.name !== first)
  if (step === 'backup' && s.id === 'no-backup') return openings.filter((t) => t.name === first)
  return openings
}
export function FlowIndex() {
  return (
    <main className="join-map">
      <a href={clientDemo ? previewLink + 'role' : '?flow=registration'}>
        <ArrowLeft size={16} />
        Return to registration
      </a>
      <h1>Registration flows</h1>
      <p>
        Open any step and try it out. Preview changes stay on this page. Your registration, payments and team
        rosters are untouched.
      </p>
      <div>
        {routes.map((route) => (
          <section key={route.title}>
            {route.logo && <img src={'/' + teamByName(route.logo)!.logo} alt="" />}
            <h2>{route.title}</h2>
            <p>{route.text}</p>
            {route.screens.map((s) => (
              <a key={s.id} href={previewLink + s.id} className={s.id === 'coach' ? 'coach-walkthrough' : undefined}>
                {s.title}
                <ArrowRight size={17} />
              </a>
            ))}
          </section>
        ))}
      </div>
    </main>
  )
}
export function FlowLink() {
  return (
    <a className="reset-button join-flow-link" href={previewLink + 'map'}>
      <GitBranch size={15} />
      {preview ? 'Preview · All flows' : 'Registration flows'}
    </a>
  )
}
