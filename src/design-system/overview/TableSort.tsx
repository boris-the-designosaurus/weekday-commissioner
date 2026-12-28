import { useState } from 'react'

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' })

export function useTableSort<T>(values: Record<string, (row: T) => string>, initialColumn = '') {
  const [state, setState] = useState({ column: initialColumn, descending: false })
  function toggle(column: string) {
    setState(previous => ({ column, descending: previous.column === column && !previous.descending }))
  }
  function order(rows: T[]) {
    const value = values[state.column]
    if (!value) return rows
    return [...rows].sort((a, b) => collator.compare(value(a), value(b)) * (state.descending ? -1 : 1))
  }
  return { ...state, toggle, order }
}

type SortProps = {
  label: string
  sort: { column: string; descending: boolean; toggle: (column: string) => void }
  display?: string
}

export function SortButton({ label, display = label, sort }: SortProps) {
  const active = sort.column === label
  return <button type="button" className="wc-column-sort" onClick={() => sort.toggle(label)}
    aria-label={`Sort by ${display}, ${active && !sort.descending ? 'descending' : 'ascending'}`}>
    {display}{active && <span aria-hidden="true">{sort.descending ? '↓' : '↑'}</span>}
  </button>
}

export function SortHeader(props: SortProps) {
  const { label, sort } = props
  return <th scope="col" aria-sort={sort.column === label ? (sort.descending ? 'descending' : 'ascending') : undefined}>
    <SortButton {...props} />
  </th>
}
