import { useLayoutEffect, useRef, type DependencyList } from 'react'

const timing = { duration: 380, easing: 'cubic-bezier(.22, 1, .36, 1)' }

type Row = { top: number; slide?: Animation }

export function useRegistrationMotion(layout: DependencyList) {
  const device = useRef<HTMLDivElement>(null)
  const width = useRef(0)
  const height = useRef(0)
  const resize = useRef<Animation | null>(null)
  const rows = useRef(new Map<Element, Row>())

  useLayoutEffect(() => {
    const card = device.current?.querySelector('main')
    if (!card) {
      height.current = 0
      rows.current.clear()
      return
    }

    const motion = width.current === card.offsetWidth && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    width.current = card.offsetWidth
    // Measure the natural layout, even if a previous step is still animating.
    const running = resize.current?.playState === 'running'
    const from = running ? card.getBoundingClientRect().height : height.current
    resize.current?.cancel()
    const next = card.getBoundingClientRect().height
    height.current = next
    if (motion && from && Math.abs(from - next) > 1) {
      resize.current = card.animate([{ height: from + 'px' }, { height: next + 'px' }], timing)
    }

    // Only move rows that survived the update. New steps have a fresh fieldset.
    const positions = new Map<Element, Row>()
    for (const row of card.querySelectorAll<HTMLElement>('fieldset > *')) {
      const top = row.offsetTop
      const previous = rows.current.get(row)
      const current: Row = { top, slide: previous?.slide }
      if (motion && previous && previous.top !== top) {
        const before = row.getBoundingClientRect().top
        previous.slide?.cancel()
        const offset = previous.top - top + before - row.getBoundingClientRect().top
        current.slide = row.animate([{ translate: '0 ' + offset + 'px' }, { translate: '0 0' }], timing)
      }
      positions.set(row, current)
    }
    rows.current = positions
  }, layout)

  return device
}
