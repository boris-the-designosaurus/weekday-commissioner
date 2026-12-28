export type WebsiteSelection = {
  element: Element
  page: string
  label: string
  description: string
}

const controls = 'button,a,summary,label,input,select,textarea,[role="button"]'
const parts = 'h1,h2,h3,h4,p,blockquote,li,figure,figcaption,img,article,section,header,footer,nav,form,td,th,tr,strong,.lh-hero,.lh-facts > div,.sp-schedule-controls'
const types: Record<string, string> = {
  H1: 'Heading', H2: 'Heading', H3: 'Heading', H4: 'Heading', P: 'Text',
  A: 'Link', BUTTON: 'Button', IMG: 'Image', SUMMARY: 'Question', ARTICLE: 'Card',
  TD: 'Cell', TH: 'Column', TR: 'Row', FIGURE: 'Card', NAV: 'Navigation',
}

function component(target: EventTarget | null, doc: Document) {
  // The preview has its own window, so its nodes aren't instances of the parent's Element.
  if (!(target instanceof doc.defaultView!.Element)) return null
  const el = target.closest(controls) || target.closest(parts) || target
  return el === doc.body || el === doc.documentElement || el.id === 'root' ? null : el
}

function describe(el: Element) {
  const type = types[el.tagName] || el.tagName.toLowerCase()
  const title = el.getAttribute('aria-label') || el.getAttribute('alt') ||
    el.querySelector('h1,h2,h3,figcaption')?.textContent || el.querySelector('img[alt]')?.getAttribute('alt') ||
    (el as HTMLElement).innerText || el.textContent ||
    el.closest('figure,article')?.textContent || el.getAttribute('placeholder')
  const text = title?.trim().replace(/\s+/g, ' ')
  return text ? type + ' · ' + text.slice(0, 90) : type
}

export function inspectWebsite(doc: Document, page: string, selected: Element | undefined,
  select: (selection: WebsiteSelection | null) => void) {
  const win = doc.defaultView!
  const style = doc.createElement('style')
  style.textContent = 'body,body * { cursor: crosshair !important; user-select: none !important; }'
  doc.head.append(style)
  function outline() {
    const box = doc.createElement('div')
    box.setAttribute('aria-hidden', 'true')
    box.style.cssText = 'position:fixed;pointer-events:none;z-index:2147483647;border:2px solid black;border-radius:0;box-sizing:border-box;'
    doc.body.append(box)
    return box
  }
  const hoverBox = outline()
  const selectionBox = outline()
  let hover: Element | null = null
  function draw(box: HTMLElement, target?: Element | null) {
    box.hidden = !target?.isConnected
    if (!target?.isConnected) return
    const {left, top, width, height} = target.getBoundingClientRect()
    Object.assign(box.style, { left: left + 'px', top: top + 'px', width: width + 'px', height: height + 'px' })
  }
  function refresh() {
    draw(hoverBox, hover)
    draw(selectionBox, selected)
  }
  function move(event: PointerEvent) {
    hover = component(event.target, doc)
    draw(hoverBox, hover)
  }
  function leave() { hover = null; hoverBox.hidden = true }
  function block(event: Event) {
    event.preventDefault()
    event.stopImmediatePropagation()
  }
  function pick(event: MouseEvent) {
    block(event)
    const element = component(event.target, doc)
    if (element) select({ element, page, label: describe(element), description: '' })
  }
  function escape(event: KeyboardEvent) {
    if (event.key === 'Escape') select(null)
  }
  const observer = new ResizeObserver(refresh)
  if (selected) observer.observe(selected)
  refresh()
  doc.addEventListener('pointermove', move, true)
  doc.addEventListener('pointerleave', leave)
  doc.addEventListener('mousedown', block, true)
  doc.addEventListener('click', pick, true)
  doc.addEventListener('auxclick', block, true)
  doc.addEventListener('keydown', escape, true)
  doc.addEventListener('scroll', refresh, true)
  win.addEventListener('resize', refresh)
  return () => {
    observer.disconnect()
    style.remove()
    hoverBox.remove()
    selectionBox.remove()
    doc.removeEventListener('pointermove', move, true)
    doc.removeEventListener('pointerleave', leave)
    doc.removeEventListener('mousedown', block, true)
    doc.removeEventListener('click', pick, true)
    doc.removeEventListener('auxclick', block, true)
    doc.removeEventListener('keydown', escape, true)
    doc.removeEventListener('scroll', refresh, true)
    win.removeEventListener('resize', refresh)
  }
}
