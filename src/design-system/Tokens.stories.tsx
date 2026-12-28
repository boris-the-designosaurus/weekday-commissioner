import { useState } from 'react'
import type { StoryContext } from '@storybook/react-vite'
import source from './tokens.css?raw'

const blocks = [...source.matchAll(/([^{}]+)\{([^}]+)\}/g)].map(([, selector, body]) => ({
  selector: selector.replace(/\/\*[\s\S]*?\*\//g, '').trim(),
  entries: [...body.matchAll(/(--wc-[\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value]),
}))

function TokenCatalog({ globals }: Pick<StoryContext, 'globals'>) {
  const [query, setQuery] = useState('')
  const active = blocks.filter(({ selector }) => selector === ':root' ||
    selector === `[data-wc-theme="${globals.theme}"]` ||
    selector === `[data-wc-type="${globals.typography}"]`)
  const values = new Map(active.flatMap(block => block.entries.map(([name, value]) => [name, value] as const)))
  function resolve(value: string): string {
    const match = /^var\((--[\w-]+)\)$/.exec(value)
    return match ? resolve(values.get(match[1]) ?? match[1]) : value
  }
  return <main style={{ padding: '1rem', color: 'var(--wc-color-custom-text-primary)', background: 'var(--wc-color-custom-bg-card)' }}>
    <h1>Design tokens</h1>
    <label>Filter tokens <input type="search" value={query} onChange={event => setQuery(event.target.value)} /></label>
    <div style={{ overflowX: 'auto' }}><table style={{ textAlign: 'left', borderSpacing: '1rem .5rem' }}>
      <thead><tr><th>CSS property</th><th>Definition</th><th>Value</th></tr></thead>
      <tbody>{[...values].filter(([name, value]) => (name + value).includes(query.trim().toLowerCase())).map(([name, value]) => {
        const resolved = resolve(value)
        return <tr key={name}><td><code>{name}</code></td><td><code>{value}</code></td><td>
          {resolved.startsWith('#') && <span aria-hidden style={{ display: 'inline-block', width: 16, height: 16, verticalAlign: 'middle', marginRight: 6, border: '1px solid currentColor', backgroundColor: `var(${name})` }} />}
          {resolved}
        </td></tr>
      })}</tbody>
    </table></div>
  </main>
}

export default { title: 'Foundations/Tokens', parameters: { layout: 'fullscreen' } }
export const Catalog = { render: (_args: unknown, { globals }: StoryContext) => <TokenCatalog globals={globals} /> }
