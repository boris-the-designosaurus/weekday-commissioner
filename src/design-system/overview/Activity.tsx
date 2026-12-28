import { useState } from 'react'
import './overview.css'

const events = [
  { icon: 'registered', title: '6 new players registered', detail: '2 hours ago' },
  { icon: 'milestone', title: 'Your league reached 120 players', detail: 'New season record · Today', highlight: true },
  { icon: 'feedback', title: '4 players shared positive feedback', detail: 'Yesterday', highlight: true },
  { icon: 'rescheduled', title: 'Red Rockets game rescheduled', detail: '24 players notified · Monday' },
]

export function Activity() {
  const [highlights, setHighlights] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const visible = highlights ? events.filter(event => event.highlight) : events.slice(0, expanded ? events.length : 3)
  return <section className="wc-panel wc-list-card"><h2>Activity</h2>
    <div className="wc-activity-switch" role="group" aria-label="Activity feed">
      {['League', 'My Highlights'].map((name, i) => <button key={name} aria-pressed={highlights === Boolean(i)} onClick={() => { setHighlights(Boolean(i)); setExpanded(false) }}>{name}</button>)}
      <button className="wc-view-all" onClick={() => { setHighlights(false); setExpanded(highlights || !expanded) }}>{expanded ? 'Show less' : 'View all'}</button>
    </div>
    <ul className="wc-events">{visible.map(event => <li key={event.icon}>
      <span className={'wc-event-icon ' + event.icon}><img alt="" src={'/overview/' + event.icon + '.svg'} /></span>
      <div>{event.title}<small>{event.detail}</small></div></li>)}</ul>
  </section>
}
