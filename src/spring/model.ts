export const coachColors = ['#19365b', '#61299b', '#9e2531', '#12634f', '#292b32', '#b33675']
export const policies = {
  review: ['Review requests', 'You decide who joins. Players wait for your approval.'],
  auto: ['Auto-approve', 'Players can join immediately while spots are available.'],
  closed: ['Invitations only', 'Hide your team from free agents and public team searches.'],
}
export const inviteMessage =
  'Come play Friday night kickball with us at East Beach! All experience levels welcome.'
export function newClub(returning = false) {
  return {
    name: returning ? 'Pacific Rollers' : '',
    color: coachColors[0],
    mark: 0,
    image: '',
    policy: 'review' as keyof typeof policies,
    message: inviteMessage,
    recipients: '',
    theme: '',
  }
}
export type Club = ReturnType<typeof newClub>
const matchingTeams = [
  {
    name: 'Ball Busters',
    logo: 'overview/ball-busters.svg',
    color: 'Charcoal Gray',
    hex: '#333333',
    style: 'Social',
    coach: 'Alex',
    players: 12,
    position: 'Outfield',
    quote:
      'We’re a laid-back crew that loves a good game and a drink afterward. We’ve got plenty of first-timers, so you’ll fit right in. Hope you’ll join us!',
  },
  {
    name: 'Aquaholics',
    logo: 'overview/aquaholics.svg',
    color: 'Navy',
    hex: '#16345a',
    style: 'Balanced',
    coach: 'Jordan',
    players: 10,
    position: 'Infield',
    quote: 'We mix it up on the field and make sure everyone gets a chance to play. Come warm up with us!',
  },
  {
    name: 'Bad Pitches',
    logo: 'overview/bad-pitches.svg',
    color: 'Red',
    hex: '#a1252c',
    style: 'Competitive',
    coach: 'Riley',
    players: 13,
    position: 'Pitcher',
    quote: 'We practice before each game and love a close finish. Bring your best kick and cheer on the crew.',
  },
  {
    name: 'The Pregame',
    logo: 'overview/pregame.svg',
    color: 'Forest Green',
    hex: '#185441',
    style: 'Social',
    coach: 'Morgan',
    players: 11,
    position: 'Catcher',
    quote: 'We start every Friday with a team stretch and finish with a group dinner. Everyone is welcome.',
  },
]
// Direct-join policies for the demo. Free-agent matching has a separate pool.
function squad(
  name: string,
  logo: string,
  color: string,
  hex: string,
  coach: string,
  style: string,
  autoApprove: boolean,
) {
  return {
    name,
    logo: 'overview/' + logo,
    color,
    hex,
    coach,
    style,
    autoApprove,
    accepting: true,
    quote: 'Welcome to ' + name + '! See you at the field on Friday.',
  }
}
export const teams = [
  ...matchingTeams.map((t) => ({
    ...t,
    accepting: true,
    autoApprove: ['Ball Busters', 'The Pregame'].includes(t.name),
  })),
  squad('Pitch, Please', 'pitch-please.svg', 'Magenta', '#a31560', 'Sofia', 'Social', true),
  squad('Ball of Duty', 'ball-busters-alt.svg', 'Olive', '#545731', 'Rowan', 'Competitive', false),
  squad('Cocktail Hour', 'cocktail-hour.svg', 'Teal', '#087878', 'Bea', 'Social', true),
  squad('Baby Got Bunt', 'baby-got-bunt.png', 'Berry', '#a33f70', 'Arlo', 'Balanced', false),
  squad('50 Shades of Pink', 'shades-of-pink.svg', 'Pink', '#db4182', 'Alma', 'Social', true),
  squad('B-ALL-IN', 'all-in.png', 'Black', '#151515', 'Zara', 'Competitive', false),
  squad('Nightmare Bunt Rotation', 'nightmare.svg', 'Purple', '#522078', 'Ivy', 'Competitive', false),
  squad('Los Vecinos', 'los-vecinos.svg', 'Royal Blue', '#22449e', 'Lucia', 'Balanced', true),
]
export type Opening = { name: string; spots: number }
export const teamByName = (name: string) => teams.find((t) => t.name === name)
export const sizes = ['S', 'M', 'L', 'XL', '2XL']
export const fee = 40
export const upgrade = 10
export type Step =
  | 'start'
  | 'identity'
  | 'recruit'
  | 'invite'
  | 'reviewClub'
  | 'club'
  | 'role'
  | 'questions'
  | 'match'
  | 'help'
  | 'shirt'
  | 'profile'
  | 'pay'
  | 'backup'
  | 'request'
  | 'pending'
  | 'member'
export function newDraft() {
  return {
    key: crypto.randomUUID(),
    step: 'start' as Step,
    email: '',
    name: '',
    role: 'free_agent',
    club: newClub(),
    request: '',
    backup: '',
    paymentMethod: '',
    note: '',
    style: 'Social',
    experience: 'New',
    gender: 'Prefer not to say',
    position: 'Outfield',
    friend: '',
    together: false,
    team: '',
    size: 'L',
    personalized: false,
    lettering: '',
    numbered: false,
    number: '',
    logo: true,
    profilePrefilled: false,
    phone: '',
    contact: '',
    relationship: '',
    emergency: '',
    adult: false,
    waiver: false,
    help: '',
    helpSent: false,
  }
}
export type Draft = ReturnType<typeof newDraft>
export function matches(d: Draft) {
  const score = (t: (typeof matchingTeams)[number]) =>
    Number(t.style === d.style) * 5 +
    Number(t.position === d.position) * 2 +
    Number(d.experience === 'New' && t.style === 'Social') +
    Number(d.experience === 'A lot' && t.style === 'Competitive')
  return matchingTeams.filter((t) => t.players + (d.together ? 2 : 1) <= 16).sort((a, b) => score(b) - score(a))
}
export function validation(d: Draft) {
  const present = (s: string) => typeof s === 'string' && s.trim().length > 0
  const phone = (s: string) => present(s) && /^\+?[\d ().-]+$/.test(s) && /^\d{10,15}$/.test(s.replace(/\D/g, ''))
  if (
    !present(d.name) ||
    !phone(d.phone) ||
    !present(d.contact) ||
    !present(d.relationship) ||
    !phone(d.emergency)
  )
    return 'Enter your name, emergency contact and both phone numbers with area codes.'
  if (d.adult !== true || d.waiver !== true) return 'Confirm your age and sign the waiver.'
  if (d.role === 'coach') return present(d.request) ? '' : 'Choose a team.'
  if (d.role === 'existing_team') {
    const primary = teamByName(d.request)
    if (!primary?.accepting || d.team !== primary.name) return 'Choose an available team.'
    if (!primary.autoApprove && (!teamByName(d.backup)?.accepting || d.backup === d.request))
      return 'Choose a different team as your backup.'
  } else if (
    d.role !== 'free_agent' ||
    !matchingTeams.some((t) => t.name === d.team) ||
    !present(d.gender) ||
    !present(d.style) ||
    !present(d.experience) ||
    (d.together && !present(d.friend))
  )
    return 'Complete your team preferences.'
  if (
    !sizes.includes(d.size) ||
    (d.personalized && (!present(d.lettering) || d.lettering.length > 14)) ||
    (d.numbered && !/^\d{1,2}$/.test(d.number))
  )
    return 'Check your shirt size, name and number.'
  return ''
}
