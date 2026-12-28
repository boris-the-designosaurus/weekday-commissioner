import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'

export function WorkspaceHeading({ children, actions, className = '' }: {
  children: ReactNode
  actions?: ReactNode
  className?: string
}) {
  const ref = useRef<HTMLElement>(null)
  const [pinned, setPinned] = useState(false)

  useLayoutEffect(() => {
    const header = ref.current
    const workspace = header?.closest('main')
    const tabs = workspace?.parentElement?.querySelector('.wc-chat-header')
    if (!header || !workspace || !tabs) return
    let pinThreshold = 0
    const onScroll = () => setPinned(workspace.scrollTop > 0 && workspace.scrollTop >= pinThreshold)
    const measure = () => {
      const height = tabs.getBoundingClientRect().height
      const headerHeight = header.getBoundingClientRect().height
      const compactOffset = height - headerHeight - 12
      pinThreshold = parseFloat(getComputedStyle(workspace).paddingTop) - compactOffset
      header.style.setProperty('--pin-top', -pinThreshold + 'px')
      header.style.setProperty('--compact-offset', compactOffset + 'px')
      header.style.setProperty('--tabs-height', height + 'px')
      onScroll()
    }
    const observer = new ResizeObserver(measure)
    observer.observe(header)
    observer.observe(tabs)
    observer.observe(workspace)
    measure()
    workspace.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      observer.disconnect()
      workspace.removeEventListener('scroll', onScroll)
    }
  }, [])

  return <header ref={ref} className={'workspace-heading ' + (actions ? 'wc-player-heading ' : 'overview-heading ') + className} data-pinned={pinned}>
    {actions && <div className="workspace-heading-actions">{actions}</div>}
    <h1>{children}</h1>
  </header>
}
