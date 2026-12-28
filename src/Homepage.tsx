import { defaults, useWebsiteSettings } from './websiteSettings'
import { LeagueHeader } from './LeagueHeader'
import { LeagueFooter } from './LeagueFooter'
import './homepage.css'

const facts = [
  ['When', 'Friday nights', '6:15 pm'],
  ['Where', 'Cabrillo Ball Park', 'Santa Barbara, CA'],
  ['Season', 'Eight weeks', 'Starts May 28, 2027'],
  ['Cost', '$40 per player', 'Team shirt included'],
]
const lineup = [
  ['crew', 'Meet your crew', 'Find your teammates on the field, learn a few names and warm up.'],
  ['play', 'Play ball', 'Take your turn at the plate and cheer your crew around the bases.'],
  ['bar', 'Stick around', 'Join both teams at the sponsor bar for drinks and a replay of the best kicks.'],
]
const reviews = [
  ['valerie', 'Valerie Handerson', 14, "I had just moved to Santa Barbara and didn't know anyone. I signed up as a free agent and ended up meeting some of my closest friends."],
  ['danielle', 'Danielle Morrison', 3, 'I played with work colleagues as we wanted a team building activity outside of work. We had fun and got to know each other.'],
  ['adrian', 'Adrian Delgado', 8, "I wanted to develop my leadership skills, so I decided to captain a team. It turned out to be one of the most rewarding things I've done."],
]
const options = [
  ['Join solo', "No team? No problem. Sign up as a free agent and we'll help you find your crew.", 'Join as a free agent'],
  ['Join a team', 'Already know someone playing? Get registered and join their roster.', 'Join a team'],
  ['Become a coach', 'Rally your friends or coworkers, start a team and lead your crew.', 'Start a team'],
]
const seasons = [
  ['Spring', 'Cabrillo Field', 'Classic kickball on the grass. Get outside, meet new people and kick off the season.'],
  ['Summer', 'West Beach', 'Take the game to the sand for sunny evenings and beachside fun.'],
  ['Fall', 'Cabrillo Field', 'Keep the good times going with evening games under the lights.'],
]
const questions = [
  ['Where are games played?', 'Spring and fall games are at Cabrillo Field in Santa Barbara. Summer games are at West Beach.'],
  ['What if I’ve never played kickball?', 'All skill levels are welcome. Join your teammates before the game to learn the basics and warm up.'],
  ['What should I bring to a game?', 'Bring water, comfortable athletic shoes and your team shirt.'],
  ['When can I play?', 'Spring games start Friday, May 28, 2027 at 6:15 pm and run for eight weeks.'],
  ['Can I sign up without a team?', 'Yes. Register as a free agent and we’ll help you find a team.'],
  ['How do I sign up?', 'Choose Join the league and register solo, join an existing team or start your own.'],
]
const intro = "It's more than kickball. It's about finding your people, building connections and making Friday nights something to look forward to."
const register = '?flow=registration'

export function Homepage() {
  const site = useWebsiteSettings()
  const sport = site.sport.toLowerCase()
  return <div className="league-home" id="home">
    <LeagueHeader page="home" />
    <main>
      <div className="lh-hero">
        <picture><source media="(max-width: 1100px)" srcSet="/home/field-small.png" />
          <img src="/home/field.png" alt="Friday night kickball at Cabrillo Field by the ocean" /></picture>
        <h1>Become a<br />local legend.</h1>
        <p>Friday night {sport} at Cabrillo field, then drinks with the team. Come solo or bring your crew.</p>
        {site.registration && <a href={register}>{site.heroLabel.trim() || defaults.heroLabel}</a>}
      </div>
      <section id="league">
        <h2>{site.sport === defaults.sport ? <picture><source media="(max-width: 1100px)" srcSet="/home/spring-title-small.svg" />
          <img src="/home/spring-title.svg" alt="Spring ’27 kickball" /></picture> : <>Spring ’27 {sport}</>}</h2>
        <div className="lh-facts">{facts.map(([label, value, note]) =>
          <div key={label}><b>{label}</b><strong>{value}</strong><span>{note}</span></div>)}</div>
      </section>
      <section className="lh-lineup">
        <h2>Your Friday night lineup</h2>
        <div>{lineup.map(([photo, title, description]) => <figure key={photo}>
          <div><img src={'/home/' + photo + '.png'} alt="" /></div>
          <figcaption>{title}<p>{description}</p></figcaption>
        </figure>)}</div>
      </section>
      <section className="lh-stats">
        <h2>More than a game</h2>
        <div>{['24+ teams', '1000+ players', '200+ games', '3 years running'].map((alt,i) =>
          <img key={alt} src={'/home/stat' + i + '.png'} alt={alt} />)}</div>
      </section>
      <section className="lh-reviews">
        <h2>Everyone has a reason to play.</h2><p>{intro.replace('kickball', sport)}</p>
        <div>{reviews.map(([photo, name, days, quote]) => <figure key={photo}>
          <blockquote>“{quote}”</blockquote>
          <figcaption><span><img src={'/home/' + photo + '.png'} alt="" /></span>
            <div><strong>{name}</strong><br />{days} days ago</div></figcaption>
        </figure>)}</div>
      </section>
      {site.registration && <section id="register">
        <h2>Ready to play?</h2>
        <div>{options.map(([title, description, action], index) => <article key={title}>
          <div>{index === 2 ? <img src="/home/whistle.svg" alt="" /> : <><i />{index === 1 && <i />}</>}</div>
          <h3>{title}</h3><p>{description}</p><a href={register}>{action}</a>
        </article>)}</div>
      </section>}
      <section className="lh-seasons">
        <h2>Three seasons of {sport}</h2><p>{intro.replace('kickball', sport)}</p>
        <div>{seasons.map(([season, field, description]) => <article key={season}>
          <div><img src={'/home/' + season.toLowerCase() + '.png'} alt="" /></div>
          <h3>{season} {site.sport}</h3><p>{field}</p><p>{description.replace('kickball', sport)}</p>
        </article>)}</div>
      </section>
      <section className="lh-faq">
        <span>Take a look</span><h2>Frequently asked questions</h2>
        <div>{[0,3].map(start => <div key={start}>{questions.slice(start,start+3).map(([q,a]) =>
          <details key={q}><summary>{q.replace('kickball', sport)}</summary><div className="lh-answer"><p>{a}</p></div></details>)}</div>)}</div>
      </section>
      <section className="lh-sponsors">
        <h2>Sponsors</h2>
        <div>{[1,2,3,4].map(i => <div key={i}><img src={'/home/sponsor' + i + '.png'} alt={'Sponsor ' + i} /></div>)}</div>
      </section>
    </main>
    <LeagueFooter page="home" />
  </div>
}
