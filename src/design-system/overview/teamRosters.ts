export const rosterCapacity = 12
export const readyCount = 8
export const freeAgentNames = ['Maya Chen', 'Daniel Brooks', 'Aisha Patel', 'Marcus Chen', 'Janis Jones', 'Mia Chien', 'Marcus Reed']

export type Team = { name: string; logo?: string }
export type RosterPlayer = { registration: string; id: string; name: string; team: string; skill: string; photo?: string; preference?: string; issue?: string }

const seeds: [string, string, string[]][] = [
  ['Aquaholics', 'aquaholics.svg', ['Jordan Ellis', 'Franchesca Aspen', 'Maya Bennett', 'Ethan Brooks', 'Avery Chen', 'Sam Rivera']],
  ['Pitch, Please', 'pitch-please.svg', ['Ethan Rivera', 'Sofia Patel', 'Sofia Martinez', 'Noah Williams', 'Randy Savage', 'Casey Lane', 'Inez Cruz', 'Theo Grant']],
  ['Ball Busters', 'ball-busters.svg', ['Leo Santos', 'Maya Desai']],
  ['The Pregame', 'pregame.svg', ['Darius Cole', 'Nina Park', 'Ada Green', 'Oscar Lin', 'Tess Walker', 'Remy Scott', 'Kai Allen', 'Wren Stone', 'Hugo West', 'Jules Price']],
  ['Ball of Duty', 'ball-busters-alt.svg', ['Rowan Miles', 'Leah Kim']],
  ['Cocktail Hour', 'cocktail-hour.svg', ['Bea Moore', 'Ellis Day', 'Mateo Diaz', 'June Wells', 'Ty Ross', 'Priya Shah']],
  ['Baby got bunt', 'baby-got-bunt.png', ['Arlo James', 'Nora Ford', 'Max Bell', 'Luca Reed']],
  ['Bad Pitches', 'bad-pitches.svg', ['Riley Hart', 'Cleo Knox', 'Isaac Lane']],
  ['50 Shades of Pink', 'shades-of-pink.svg', ['Felix King', 'Alma Lake', 'Harper Gray']],
  ['B-ALL-IN', 'all-in.png', ['Zara Cole', 'Milo Fox']],
  ['Nightmare Bunt Rotation', 'nightmare.svg', ['Ivy Sun', 'Owen Park']],
  ['Los Vecinos', 'los-vecinos.svg', ['Lucia Flores']],
]
export const leagueTeams: Team[] = seeds.map(([name, logo]) => ({ name, logo }))
const skills = ['Beginner', 'Intermediate', 'Advanced']
const portraits = [
  ['Janis Jones','Mia Chien','Jordan Ellis','Franchesca Aspen','Maya Bennett','Ethan Brooks','Avery Chen','Sam Rivera'],
  ['Marcus Chen','Aisha Patel','Ethan Rivera','Sofia Patel','Sofia Martinez','Noah Williams','Randy Savage'],
  ['Darius Cole','Nina Park','Leo Santos','Maya Desai'],
]
const photos = new Map(portraits.flatMap((group,i) => group.map((name,j) => [name, '/overview/roster/' + i + '-' + j + '.jpg'] as const)))
const notes: Record<string, Partial<RosterPlayer>> = {
  'Maya Chen': { skill: 'Intermediate', preference: 'Jamie Patel' },
  'Daniel Brooks': { skill: 'Beginner' },
  'Marcus Reed': { skill: 'Beginner', preference: 'Sam Taylor' },
  'Janis Jones': { skill: 'Beginner' },
  'Mia Chien': { skill: 'Beginner', preference: 'Casey Brooks' },
  'Jordan Ellis': { skill: 'Advanced' },
  'Marcus Chen': { skill: 'Intermediate', preference: 'Jordan Davis' },
  'Aisha Patel': { skill: 'Advanced', preference: 'Alex Rivera' },
  'Leo Santos': { skill: 'Intermediate' },
  'Maya Desai': { skill: 'Beginner' },
  'Franchesca Aspen': { skill: 'Advanced', preference: 'Maya Bennett', issue: 'Waiver unsigned' },
  'Maya Bennett': { skill: 'Beginner', preference: 'Franchesca Aspen' },
  'Sofia Martinez': { skill: 'Intermediate', preference: 'Aisha Patel' },
  'Randy Savage': { skill: 'Mega Powers' },
  'Hugo West': { issue: 'Payment pending' },
  'Leah Kim': { issue: 'Waiver unsigned' },
}
const proposals: Record<string,string> = {
  'Janis Jones': 'Aquaholics', 'Mia Chien': 'Aquaholics', 'Marcus Chen': 'Pitch, Please', 'Aisha Patel': 'Pitch, Please',
  'Daniel Brooks': 'Ball Busters', 'Maya Chen': 'Ball Busters', 'Marcus Reed': 'Los Vecinos',
}
export const initialRoster: RosterPlayer[] = [...freeAgentNames, ...seeds.flatMap(([, , members]) => members)].map((name,i) => ({
  registration: 'Registered', id: name, name, team: seeds.find(([, , members]) => members.includes(name))?.[0] ?? '',
  skill: skills[i % skills.length], photo: photos.get(name), ...notes[name],
}))
export function suggestedRoster(roster: RosterPlayer[]) {
  return roster.map(player => ({ ...player, team: player.team || proposals[player.id] || '' }))
}
