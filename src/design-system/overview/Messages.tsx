import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import './messages.css'

const asset = (name: string) => '/overview/mail/' + name
const icon = (name: string) => <img alt="" src={asset(name + '.svg')}/>
const tabs = ['Inbox', 'Announcements', 'Automated messages'] as const
type Reply = { sender: string; avatar: string; text: string; time: string; files: File[] }
type Mail = {
  replies?: Reply[]; replyDueAt?: number
  id: string; sender: string; time: string; avatar: string; subject: string; recipients: string
  kind: 'Message' | 'Announcement'; state: 'Draft' | 'Received' | 'Sent'; html: string; preview: string; files: File[]
}
const incoming = [
  ['Jordan Davis', '9:27 AM', 'We’re short two players Thursday. Any subs?'],
  ['Alex Rivera', '9:15 AM', 'Is our first game at 6:15 or 7:15?'],
  ['Sam Taylor', 'Yesterday', 'Paid! Can you confirm it went through?'],
  ['Casey Brooks', 'Yesterday', 'Where do we pick up our team shirts?'],
  ['Morgan Lee', 'Yesterday', 'Happy to ref the early game next week.'],
  ['Jamie Patel', 'Tuesday', 'Thanks for keeping us on the same team!'],
]
export function announcementBody(date: string) {
  return '<p>Hey everyone,<br>The spring kickball schedule is live! Opening night is <strong>' + date + '.</strong> Check the schedule for your team’s game time and field.<br><a href="/?flow=schedule-preview" target="_blank" rel="noopener">View schedule</a></p><p><strong>Meet &amp; greet + shirt pickup</strong><br>Swing by Baja Sharkeez on <strong>Monday, April 5, around 6 PM</strong> to meet your teammates and pick up your league shirt.</p><p>See you out there!</p>'
}
export function initialMail(count: number, date: string): Mail[] {
  return [{ id: 'season', sender: 'David Glassen', avatar: 'ProfileImage.png', time: 'Now', kind: 'Announcement', state: 'Draft',
    subject: 'Your Spring ’27 kickball schedule is live!', recipients: 'All Spring ’27 Kickball players (' + count + ')',
    html: announcementBody(date), preview: 'Hey everyone, The spring kickball schedule is live!', files: [] },
    ...incoming.map(([sender,time,subject], i): Mail => ({ id: sender, sender,time,subject, kind:'Message',state:'Received',
      avatar: 'Avatar' + (i+1) + '.png', recipients:'David Glassen', html:subject, preview:subject, files:[] }))]
}

export function useAnnouncementReply(mail: Mail[], setMail: React.Dispatch<React.SetStateAction<Mail[]>>) {
  const due = mail.find(m => m.replyDueAt)?.replyDueAt
  useEffect(() => {
    if (!due) return
    const timer = window.setTimeout(() => {
      const reply: Reply = { sender: 'Maya Chen', avatar: 'Avatar.png', time: '11:42 AM',
        text: 'Can I pick up my shirt at our first game if I can’t make it Monday?', files: [] }
      setMail(list => list.map(m => m.replyDueAt === due
        ? { ...m, replyDueAt: undefined, replies: [...(m.replies ?? []), reply] } : m))
    }, Math.max(0, due - Date.now()))
    return () => window.clearTimeout(timer)
  }, [due, setMail])
}

function Attachments({ files }: { files: File[] }) {
  return <>{files.map((file, i) => <button type="button" key={i} onClick={() => {
    const link = document.createElement('a')
    link.href = URL.createObjectURL(file)
    link.download = file.name
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }}>{file.name}</button>)}</>
}

function SentConversation({ mail, reply, close }: { mail: Mail; reply: (item: Reply) => void; close: () => void }) {
  const [text, setText] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const upload = useRef<HTMLInputElement>(null)
  const scroll = useRef<HTMLDivElement>(null)
  const count = mail.replies?.length ?? 0
  useLayoutEffect(() => {
    if (count && scroll.current) scroll.current.scrollTo({ top: scroll.current.scrollHeight,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  }, [count])
  const season = /^All (.+) Kickball players \((\d+)\)$/.exec(mail.recipients)
  return <section className="mail-editor mail-thread" aria-label="Sent conversation">
    <header className="mail-thread-heading">
      <button className="mail-back" onClick={close} aria-label="Back to messages">‹</button>
      <span className="mail-avatar commissioner"><img src={asset(mail.avatar)} alt=""/></span>
      <div><strong>{mail.subject}</strong><small>{mail.sender} · {season ? `All ${season[2]} ${season[1]} players` : mail.recipients}</small></div>
    </header>
    <div className="mail-thread-scroll" ref={scroll}>
      <div className="mail-outgoing">
      <article className="mail-sent-card">
        <div className="mail-sent-meta"><span>Recipients:</span> {mail.recipients}</div>
        <div className="mail-sent-meta"><span>Subject:</span> {mail.subject}</div>
        <div className="mail-sent-body">
        {mail.kind === 'Announcement' && <div className="mail-logo">{icon('Logo')}</div>}
        <div dangerouslySetInnerHTML={{ __html: mail.html }}/><Attachments files={mail.files}/>
        </div>
      </article>
      <span className="mail-avatar commissioner"><img src={asset(mail.avatar)} alt={mail.sender}/></span>
      </div>
      <div aria-live="polite">{mail.replies?.map((r, i) => <div key={i} className="mail-thread-reply">

        <div><span className={'mail-avatar' + (r.avatar === 'ProfileImage.png' ? ' commissioner' : '')}><img src={asset(r.avatar)} alt={r.sender}/></span>
        <div className="mail-bubble">{r.text}<Attachments files={r.files}/></div></div>
      </div>)}</div>
    </div>
    <footer className="mail-thread-footer"><form onSubmit={e => {
      e.preventDefault()
      if (!text.trim() && !files.length) return
      reply({ sender: mail.sender, avatar: mail.avatar, time: 'Now', text: text.trim(), files })
      setText(''); setFiles([])
    }}>
      <input aria-label="Reply" placeholder={'Reply to ' + mail.kind.toLowerCase() + '…'} value={text} onChange={e => setText(e.target.value)}/>
      <div className="mail-reply-tools">
      <button type="button" aria-label="Attach to reply" onClick={() => upload.current?.click()}>{icon('ReplyAttach')}</button>
      <input hidden ref={upload} type="file" multiple onChange={e => { setFiles([...files, ...Array.from(e.target.files ?? [])]); e.target.value = '' }}/>
      <span className="mail-reply-mic">{icon('ReplyMic')}</span>
      <button type="submit" className="reply-send" aria-label="Send reply" disabled={!text.trim() && !files.length}>{icon('SendMessageIcon')}</button>
      </div>
    </form>{files.length > 0 && <small>{files.map(f => f.name).join(', ')}</small>}
    </footer>
  </section>
}

function MailEditor({ mail, update, send, close, template }: {
  mail: Mail; update: (change: Partial<Mail>) => void; send: () => void; close: () => void; template: string
}) {
  const editor = useRef<HTMLDivElement>(null)
  const selection = useRef<Range | null>(null)
  const file = useRef<HTMLInputElement>(null)
  const [menu, setMenu] = useState(false)
  const [templateName, setTemplateName] = useState(mail.id === 'season' ? 'Schedule announcement' : 'None')
  const initialHtml = useRef(mail.html)
  const editable = mail.state === 'Draft'
  useLayoutEffect(() => { if (editor.current) editor.current.innerHTML = initialHtml.current }, [])
  const save = () => { if (editor.current) update({html:editor.current.innerHTML, preview:editor.current.innerText.trim()}) }
  function format(command: string, value?: string) {
    editor.current?.focus()
    const sel = window.getSelection()
    if (selection.current && sel && editor.current?.contains(selection.current.commonAncestorContainer)) {
      sel.removeAllRanges(); sel.addRange(selection.current)
    }
    document.execCommand(command, false, value)
    save()
  }
  function tool(label: string, name: string, action: () => void) {
    return <button type="button" title={label} aria-label={label} onMouseDown={e=>e.preventDefault()} onClick={action}>{icon(name)}</button>
  }
  return <section className="mail-editor" aria-label="Message details">
    <header className="mail-fields">
      <div className="mail-editor-actions"><div className="mail-switch">
        {(['Message','Announcement'] as const).map(kind=><button key={kind} disabled={!editable} aria-pressed={mail.kind===kind} onClick={()=>update({kind})}>{kind}</button>)}
      </div>
      <div className="mail-menu">{tool('Message options','MoreVertical',()=>setMenu(!menu))}
        {menu && <button className="mail-menu-item" onClick={close}>Close message</button>}
      </div>{tool('Close message','Close',close)}</div>
      <label>Recipients: <input aria-label="Recipients" readOnly={!editable} value={mail.recipients} onChange={e=>update({recipients:e.target.value})}/></label>
      <label>Subject: <input aria-label="Subject" readOnly={!editable} value={mail.subject} onChange={e=>update({subject:e.target.value})}/></label>
      {editable && <label>Template: <select value={templateName} onChange={e=>{
        setTemplateName(e.target.value)
        if (editor.current) editor.current.innerHTML = e.target.value === 'None' ? '' : template
        save()
      }}><option>Schedule announcement</option><option>None</option></select></label>}
    </header>
    <div className="mail-paper">
      {mail.kind==='Announcement' && <div className="mail-logo">{icon('Logo')}</div>}
      <div ref={editor} role={editable?'textbox':undefined} aria-label="Message body" aria-multiline={editable || undefined} contentEditable={editable} suppressContentEditableWarning
        onInput={save} onBlur={()=>{const s=window.getSelection();selection.current=s?.rangeCount?s.getRangeAt(0).cloneRange():null}}
        onPaste={e=>{e.preventDefault();document.execCommand('insertText',false,e.clipboardData.getData('text/plain'))}}
        onDrop={e=>e.preventDefault()} onClick={e=>{if ((e.target as Element).closest('a[href="/?flow=schedule-preview"]') && editable) {e.preventDefault();window.open('/?flow=schedule-preview','_blank','noopener')}}}/>
      <Attachments files={mail.files}/>
    </div>
    {editable && <footer className="mail-tools">
      <div className="mail-format">
        <div className="mail-type-selects"><select aria-label="Font" defaultValue="" onChange={e=>format('fontName',e.target.value)}><option value="" disabled>Font</option><option>Inter</option><option>Georgia</option></select>
        <select aria-label="Size" defaultValue="" onChange={e=>format('fontSize',e.target.value)}><option value="" disabled>Size</option>{['Small','Medium','Large'].map((s,i)=><option value={i+2} key={s}>{s}</option>)}</select></div>
        {([['Bold','FormatBold','bold'],['Italic','FormatItalic','italic'],['Underline','Underline','underline']] as const).map(([label,img,cmd])=><span key={cmd}>{tool(label,img,()=>format(cmd))}</span>)}

        <label className="mail-color" title="Text color">{icon('FormatColor')}<input type="color" aria-label="Text color" onChange={e=>format('foreColor',e.target.value)}/></label>
        {tool('Bulleted list','FormatListBullet',()=>format('insertUnorderedList'))}
        {tool('Numbered list','FormatListNumber',()=>format('insertOrderedList'))}
        {tool('Insert link','Link',()=>{const url=window.prompt('Link URL');if(url && /^https?:\/\//i.test(url))format('createLink',url)})}
        {tool('Remove link','LinkBreak',()=>format('unlink'))}
        {tool('Attach image','Image',()=>{if(file.current){file.current.accept='image/*';file.current.click()}})}
        {tool('Attach file','AttachFile',()=>{if(file.current){file.current.accept='';file.current.click()}})}
        {tool('Insert recipient name','MergeField',()=>format('insertText','{{recipient_name}}'))}
        {tool('Add note','AddNote',()=>{const note=window.prompt('Note');if(note)format('insertText',note)})}
        {tool('Clear formatting','MoreVertical',()=>format('removeFormat'))}
        <input ref={file} hidden type="file" multiple onChange={e=>{update({files:[...mail.files,...Array.from(e.target.files??[])]});e.target.value=''}}/>
      </div>
      <button className="mail-send wc-action-cue" aria-label="Send message" disabled={!mail.preview.trim() || !mail.subject.trim() || !mail.recipients.trim()} onClick={send}>{icon('SendMessageIcon')}</button>
    </footer>}
  </section>
}

export function Messages({ mail, setMail, date }: {mail: Mail[]; setMail: React.Dispatch<React.SetStateAction<Mail[]>>; date: string}) {
  const [tab,setTab]=useState<typeof tabs[number]>('Inbox')
  const [selected,setSelected]=useState<string|null>('season')
  const [search,setSearch]=useState(false)
  const [query,setQuery]=useState('')
  const [filter,setFilter]=useState('All messages')
  const mailRef = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const mail = mailRef.current
    const pane = mail?.closest('main')
    const header = pane?.querySelector<HTMLElement>('.workspace-heading')
    const folders = mail?.querySelector<HTMLElement>('.mail-tabs')
    if (!pane || !header || !folders) return
    const chatTab = pane.parentElement?.querySelector<HTMLElement>('.wc-chat-header button')
    let travel = 0
    const resizeEditor = () => {
      const progress = Math.min(travel, Math.max(0, pane.scrollTop))
      pane.style.setProperty('--mail-reserve', (travel - progress) + 'px')
      pane.toggleAttribute('data-mail-expanded', progress >= travel - 1)
    }
    const measure = () => {
      const heading = getComputedStyle(header)
      const chatBox = chatTab?.getBoundingClientRect()
      const inset = parseFloat(getComputedStyle(pane).paddingTop)
      const center = chatBox?.height ? chatBox.top + chatBox.height / 2 - pane.getBoundingClientRect().top - inset : 16
      // The folder buttons have a 2px underline and their nav has a 1px divider.
      const pinTop = center - (folders.offsetHeight - 3) / 2
      travel = Math.max(0, Math.ceil(header.offsetHeight + parseFloat(heading.marginBottom) - pinTop))
      pane.style.setProperty('--mail-controls-top', pinTop + 'px')
      pane.style.setProperty('--mail-travel', travel + 'px')
      resizeEditor()
    }
    const observer = new ResizeObserver(measure)
    if (chatTab) observer.observe(chatTab)
    for (const element of [pane, header, folders]) observer.observe(element)
    measure()
    pane.addEventListener('scroll', resizeEditor, { passive: true })
    return () => { observer.disconnect(); pane.removeEventListener('scroll', resizeEditor) }
  }, [])
  const shown=mail.filter(m=>tab!=='Automated messages' && (tab==='Inbox'||m.kind==='Announcement') &&
    (filter==='All messages'||filter===m.state) && [m.sender,m.subject,m.preview,...(m.replies ?? []).map(r=>r.sender+' '+r.text)].join(' ').toLowerCase().includes(query.toLowerCase()))
  const current=shown.find(m=>m.id===selected)
  function compose() {
    const id=crypto.randomUUID()
    setMail(list=>[{id, sender:'David Glassen',avatar:'ProfileImage.png',time:'Now',subject:'',recipients:'',preview:'',html:'',files:[],state:'Draft',kind:tab==='Announcements'?'Announcement':'Message'},...list])
    setQuery('');setFilter('All messages');if(tab==='Automated messages')setTab('Inbox');setSelected(id)
  }
  function update(change: Partial<Mail>) {setMail(list=>list.map(m=>m.id===selected?{...m,...change}:m))}
  return <><header className="workspace-heading overview-heading mail-heading"><h1>{icon('Messages')}Messages</h1></header>
    <div ref={mailRef} className="mail-workspace wc-power-players">
      <div className="mail-controls">
      <nav aria-label="Message folders" className="mail-tabs">{tabs.map(t=><button key={t} aria-current={tab===t?'page':undefined} onClick={()=>{setTab(t);setFilter('All messages');setQuery('')}}>{t}</button>)}</nav>
      <div className="mail-toolbar"><div className="wc-player-toolbar">
        <button aria-label="Search messages" aria-expanded={search} onClick={()=>{setSearch(!search);setQuery('')}}><img src="/overview/player-search.svg" width="24" height="24" alt=""/></button>
        {search && <input type="search" aria-label="Find messages" autoFocus value={query} onChange={e=>setQuery(e.target.value)}/>}
        <label className="wc-player-filter">Filter by: <select value={filter} onChange={e=>setFilter(e.target.value)}>{['All messages','Draft','Received','Sent'].map(f=><option key={f}>{f}</option>)}</select></label>
      </div><div className="tb-actions"><button className="tb-primary" onClick={compose}>New message</button></div></div>
      </div>
      <div className="mail-grid" data-detail={!!current} data-sent={current?.state === 'Sent'}>
        <div className="mail-list" aria-label="Messages">{shown.map(m=>{const last = m.replies?.at(-1); return <button className="mail-item" key={m.id} aria-pressed={m.id===selected} onClick={()=>{setSelected(m.id)}}>
          <span className={'mail-avatar' + ((last?.avatar ?? m.avatar) === 'ProfileImage.png' ? ' commissioner' : '')}><img src={asset(last?.avatar ?? m.avatar)} alt=""/></span><span><span className="mail-byline"><span className="mail-sender">{last?.sender ?? m.sender}</span><small>{last?.time ?? m.time}</small></span><span className="mail-snippet">{last?.text || last?.files[0]?.name || m.preview || m.subject || 'New message'}</span></span></button>})}
          {!shown.length && <p>{tab==='Automated messages'?'No automated messages.':'No matching messages.'}</p>}
        </div>
        {current?.state === 'Sent' ? <SentConversation key={current.id} mail={current} close={()=>setSelected(null)}
          reply={item=>setMail(list=>list.map(m=>m.id===current.id?{...m,replies:[...(m.replies??[]),item]}:m))}/> : current && <MailEditor key={current.id} mail={current} update={update} close={()=>setSelected(null)} template={announcementBody(date)} send={()=>{update({state:'Sent',replyDueAt:current.id==='season' && current.kind==='Announcement'?Date.now()+5000:undefined});setFilter('All messages');setQuery('')}}/>}
      </div>
    </div></>
}
