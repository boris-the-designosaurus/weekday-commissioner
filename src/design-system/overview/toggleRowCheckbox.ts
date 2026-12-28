import type { MouseEvent } from 'react'

export function toggleRowCheckbox(event: MouseEvent<HTMLTableRowElement>) {
  if (event.target instanceof Element && event.target.closest('input, label, button, a, select, textarea')) return

  event.currentTarget.querySelector<HTMLInputElement>('input[type="checkbox"]')?.click()
}
