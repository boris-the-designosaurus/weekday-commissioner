import { useRef, useState } from 'react'
import { SortHeader, useTableSort } from './TableSort'
import type { SitePage } from '../../sitePages'

export const builtins = { home: 'Homepage', 'schedule-preview': 'Schedule', registration: 'Registration' }
const sample = [
  { id: 'home', title: 'Home', visitors: 824, views: 1204, conversions: 42, date: '2 hours ago' },
  { id: 'schedule-preview', title: 'Schedule', visitors: 324, views: 489, conversions: 38, date: 'Yesterday' },
  { id: 'registration', title: 'Registration', visitors: 286, views: 648, conversions: null, date: 'Dec 18' },
]
type Row = typeof sample[number] & { status: string; order: number }
const columns = {
  Registration: (row: Row) => row.title,
  Status: (row: Row) => row.status,
  Visitors: (row: Row) => String(row.visitors),
  Views: (row: Row) => String(row.views),
  Conversions: (row: Row) => String(row.conversions ?? 0),
  'Last Updated': (row: Row) => String(row.order),
}

export function WebsiteFiles({ pages, open, create }: {
  pages: SitePage[]
  open: (id: string) => void
  create: (page: SitePage) => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [query, setQuery] = useState<string | null>(null)
  const [filter, setFilter] = useState('All')
  const [selected, setSelected] = useState<string[]>([])
  const sort = useTableSort(columns, 'Last Updated')
  const rows: Row[] = [
    ...pages.map((page, order) => ({
      ...page, visitors: 0, views: 0, conversions: null, order, status: page.published ? 'Published' : 'Draft',
      date: new Date(page.updated).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    })),
    ...sample.map((row, index) => ({ ...row, status: 'Published', order: pages.length + index })),
  ]
  const visible = sort.order(rows.filter(row => (filter === 'All' || row.status === filter)
    && row.title.toLowerCase().includes(query?.trim().toLowerCase() || '')))
  const checked = visible.filter(row => selected.includes(row.id))
  const all = visible.length > 0 && checked.length === visible.length
  return <section className="website-files wc-power-players">
    <h1><img src="/overview/website-heading.svg" alt="" />Website</h1>
    <div className="wc-player-toolbar">
      <button aria-label="Search website files" aria-expanded={query !== null} onClick={() => setQuery(query === null ? '' : null)}>
        <img src="/overview/website-search.svg" alt="" />
      </button>
      {query !== null && <input autoFocus type="search" aria-label="Page name" placeholder="Search pages" value={query}
        onChange={e => setQuery(e.target.value)} onKeyDown={e => { if (e.key === 'Escape') setQuery(null) }} />}
      <label className="wc-player-filter">Filter by:
        <select aria-label="Filter by status" value={filter} onChange={e => setFilter(e.target.value)}>
          {['All', 'Published', 'Draft'].map(value => <option key={value} value={value}>{value} ({rows.filter(row => value === 'All' || row.status === value).length})</option>)}
        </select>
      </label>
      <div className="tb-actions">
        {checked.length > 0 && <button onClick={() => setSelected([])}>Clear ({checked.length})</button>}
        <button className="tb-primary" onClick={() => dialog.current?.showModal()}>New page</button>
      </div>
    </div>
    <div className="wc-player-table-scroll">
      <table aria-label="Website files">
        <thead><tr>
          <th><input type="checkbox" aria-label="Select all pages" checked={all} disabled={!visible.length}
            ref={el => { if (el) el.indeterminate = checked.length > 0 && !all }}
            onChange={() => setSelected(all ? [] : visible.map(row => row.id))} /></th>
          {Object.keys(columns).map(label => <SortHeader key={label} label={label} sort={sort} />)}
        </tr></thead>
        <tbody>{visible.map(row => <tr key={row.id} data-selected={selected.includes(row.id)} onClick={() => open(row.id)}>
          <td onClick={e => e.stopPropagation()}><input type="checkbox" aria-label={'Select ' + row.title} checked={selected.includes(row.id)}
            onChange={e => setSelected(e.target.checked ? [...selected, row.id] : selected.filter(id => id !== row.id))} /></td>
          <td><button className="website-open" title={row.title}>{row.title}</button></td>
          <td><span data-status={row.status}>{row.status}</span></td>
          <td>{row.visitors.toLocaleString('en-US')}</td><td>{row.views.toLocaleString('en-US')}</td>
          <td>{row.conversions ?? '—'}</td><td>{row.date}</td>
        </tr>)}</tbody>
      </table>
      {!visible.length && <p>No pages match this search or filter.</p>}
    </div>
    <dialog className="wc-detail tb-dialog" aria-label="New page" ref={dialog}>
      <form onSubmit={e => {
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        const title = String(data.get('title')).trim()
        create({ id: 'page-' + crypto.randomUUID(), title, body: String(data.get('body')), published: false, updated: Date.now() })
      }}>
        <header><h2>New page</h2></header>
        <label>Page title<input name="title" required pattern=".*\S.*" maxLength={64} /></label>
        <label>Page content<textarea name="body" rows={5} /></label>
        <div className="tb-actions"><button type="button" onClick={() => dialog.current?.close()}>Cancel</button><button className="tb-primary">Create page</button></div>
      </form>
    </dialog>
  </section>
}
