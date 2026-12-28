import { useEffect, useRef, useState } from 'react'
import { inspectWebsite, type WebsiteSelection } from './websiteSelection'
import './website.css'

import { ArrowLeft } from 'lucide-react'
import { WebsiteFiles, builtins } from './WebsiteFiles'
import { readPages, sitePagesKey, type SitePage } from '../../sitePages'

export const websitePublicationKey = 'wc.spring27.website.published'

type Props = {
  editing: boolean
  toggleEdit: () => void
  selected?: Element
  select: (selection: WebsiteSelection | null) => void
}

export function Website({ editing, toggleEdit, selected, select }: Props) {
  const [preview, setPreview] = useState<Document | null>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const confirmation = useRef<HTMLDialogElement>(null)
  const [pages, setPages] = useState(readPages)
  const [initial, setInitial] = useState('')
  const [file, setFile] = useState('')
  const files: Record<string, string> = { ...builtins, ...Object.fromEntries(pages.map(p => [p.id, p.title])) }
  const custom = pages.find(p => p.id === file)
  function savePage(page: SitePage) {
    const next = [page, ...pages.filter(p => p.id !== page.id)]
    localStorage.setItem(sitePagesKey, JSON.stringify(next))
    setPages(next)
  }
  function open(id: string) {
    setInitial(id)
    setFile(id)
  }
  function back() {
    if (editing) toggleEdit()
    setPreview(null)
    open('')
  }
  const [phone, setPhone] = useState(false)
  const [published, setPublished] = useState(() => localStorage.getItem(websitePublicationKey) === 'true')

  useEffect(() => {
    if (editing && preview?.defaultView) return inspectWebsite(preview, files[file], selected, select)
  }, [editing, preview, file, selected, select])

  useEffect(() => { select(null) }, [preview, file, select])

  function syncFile() {
    const url = frame.current?.contentDocument?.URL
    if (!url) return
    const flow = new URL(url).searchParams.get('flow')
    if (flow && Object.hasOwn(files, flow)) setFile(flow)
  }

  // The public site's Home and Schedule links change history without loading a new document.
  useEffect(() => {
    function onPageChange(event: MessageEvent) {
      if (event.source === frame.current?.contentWindow && event.origin === location.origin && event.data === 'league-page-changed') syncFile()
    }
    window.addEventListener('message', onPageChange)
    return () => window.removeEventListener('message', onPageChange)
  }, [pages])

  if (!initial) return <div className="website-workspace">
    <WebsiteFiles pages={pages} open={open} create={page => { savePage(page); open(page.id) }} />
  </div>

  return <div className="website-workspace">
    <div className="website-toolbar">
      <div className="website-file-controls">
      <button aria-label="Back to website files" title="Back to website files" onClick={back}><ArrowLeft size={18} /></button>
      <label className="website-file">File: <span>{files[file]}</span>
        <select aria-label="Website file" value={file} onChange={event => {
          frame.current?.contentWindow?.location.replace('?flow=' + event.target.value)
        }}>
          {Object.entries(files).map(([key, title]) => <option value={key} key={key}>{title}</option>)}
        </select>
      </label>
      </div>
      <div className="tb-actions">
        <div className="website-devices" role="group" aria-label="Preview device">
          {(['phone','desktop'] as const).map(device => <button key={device}
            aria-label={device === 'phone' ? 'Phone view' : 'Desktop view'}
            aria-pressed={phone === (device === 'phone')} onClick={() => setPhone(device === 'phone')}>
            <img src={'/overview/' + device + '.svg'} alt="" width="16" height="16" />
          </button>)}
        </div>
        <button className="website-edit" aria-pressed={editing} onClick={toggleEdit}>Edit</button>
        <a href={'?flow=' + file} target="_blank" rel="noopener noreferrer">Preview</a>
        {(custom?.published ?? published) ? <span role="status" className="season-published-badge">Published</span> :
          <button className="tb-primary" onClick={() => confirmation.current?.showModal()}>Publish</button>}
      </div>
    </div>
    <iframe ref={frame} title="League website" src={'?flow=' + initial} onLoad={() => {
      setPreview(frame.current?.contentDocument ?? null)
      syncFile()
    }} data-phone={phone} />
    <dialog className="wc-detail tb-dialog" ref={confirmation} aria-labelledby="publish-website">
      <header><h2 id="publish-website">Publish website?</h2><button onClick={() => confirmation.current?.close()}>Close</button></header>
      <p>This marks the website as published in this browser’s demo. Your schedule and announcements stay unchanged.</p>
      <button onClick={() => {
        if (custom) savePage({ ...custom, published: true, updated: Date.now() })
        else {
          localStorage.setItem(websitePublicationKey, 'true')
          setPublished(true)
        }
        confirmation.current?.close()
      }}>Publish website</button>
    </dialog>
  </div>
}
