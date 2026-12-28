import { useWebsiteSettings } from './websiteSettings'
import { useSeasonSchedule } from './design-system/overview/seasonEdits'
import './leagueFooter.css'

export function LeagueFooter({ page }: { page: 'home' | 'schedule' | 'custom' }) {
  const site = useWebsiteSettings()
  const home = page === 'home' ? '#home' : '?flow=home'
  const schedule = page === 'schedule' ? '#schedule' : '?flow=schedule-preview'
  const { schedule: season } = useSeasonSchedule()
  const csv = ['Home,Away,Date,Time,Field,Ref crew', ...season.weeks.flatMap(week =>
    week.games.map(game => [game.home, game.away, game.date, game.time, game.field, game.refCrew]
      .map(value => '"' + value.replaceAll('"', '""') + '"').join(',')))].join('\r\n')

  return <footer id="contact" className="league-footer">
    <a href={home}><img src={site.darkLogo || "/home/crest.svg"} alt="Local Legends home" /></a>
    <div className="lh-footer">
      <strong>Creating community through friendly competition, socials, and introductions.</strong>
      <nav aria-label="Footer">
        <strong>Navigation links</strong>
        <a href={home}>Home</a><a href="?flow=home#league">League Info</a>{site.registration && <a href="?flow=home#register">Register</a>}
        {site.schedule && <a href={schedule}>Schedules</a>}<a href={'data:text/csv;charset=utf-8,' + encodeURIComponent(csv)} download="spring-schedule.csv">Downloads</a><a href="#contact">Contact Us</a>
      </nav>
      <div className="lh-social"><strong>Social</strong>
        <a href="https://www.facebook.com/"><img src="/home/facebook.svg" alt="Facebook" /></a>
        <a href="https://www.instagram.com/"><img src="/home/instagram.svg" alt="Instagram" /></a>
      </div>
      <form onSubmit={event => {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        const body = data.get('message') + '\n\n' + data.get('name') + '\n' + data.get('email')
        location.href = 'mailto:' + (import.meta.env.VITE_LEAGUE_EMAIL || '') + '?subject=Kickball%20inquiry&body=' + encodeURIComponent(body)
      }}>
        <strong>Send us a message</strong>
        <label>Name<input name="name" autoComplete="name" required /></label>
        <label>Email<input type="email" name="email" autoComplete="email" required /></label>
        <label>How can we help?<textarea name="message" required /></label>
        <button>Send a Message</button>
      </form>
    </div>
  </footer>
}
