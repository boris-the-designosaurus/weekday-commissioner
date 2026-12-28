import { useState, type ReactNode } from 'react'
import { Image, Globe, Palette, Type, Trophy, Menu, Link, MousePointerClick, ChevronDown, type LucideIcon } from 'lucide-react'
import { defaults, fonts, saveSettings, useWebsiteSettings } from '../../websiteSettings'
import './websiteSettings.css'

function Group({ title, icon: Icon, children }: { title: string; icon: LucideIcon; children: ReactNode }) {
  return <details className="ws-group">
    <summary><Icon size={17} />{title}<ChevronDown size={15} /></summary>
    <div>{children}</div>
  </details>
}

export function WebsiteSettings() {
  const site = useWebsiteSettings()
  const [error, setError] = useState('')
  const [slug, setSlug] = useState(site.slug)
  const valid = /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)
  function update(changes: Partial<typeof defaults>) {
    try {
      saveSettings(changes)
      setError('')
    } catch {
      setError('Could not save. Check browser storage or try a smaller image.')
    }
  }

  function image(key: 'lightLogo' | 'darkLogo' | 'favicon', label: string, fallback: string) {
    return <div className="ws-image">
      <span>{label}</span>
      <img src={site[key] || fallback} alt="" data-dark={key === 'darkLogo'} />
      <label>{site[key] ? 'Replace' : 'Upload'}
        <input type="file" aria-label={label} accept="image/png,image/jpeg,image/webp,image/svg+xml,image/x-icon,image/vnd.microsoft.icon" onChange={async e => {
          const file = e.target.files?.[0]
          e.target.value = ''
          if (!file) return
          if (!file.type.startsWith('image/') || file.size > 512 * 1024) return setError('Choose an image up to 512 KB.')
          const reader = new FileReader()
          reader.onerror = () => setError('Unable to read this file.')
          reader.onload = async () => {
            const img = document.createElement('img')
            img.src = String(reader.result)
            try {
              await img.decode()
              update({ [key]: img.src })
            } catch {
              setError('Choose a valid image.')
            }
          }
          reader.readAsDataURL(file)
        }} />
      </label>
      {site[key] && <button onClick={() => update({ [key]: '' })}>Remove</button>}
    </div>
  }
  function toggle(key: 'schedule' | 'standings' | 'teams' | 'registration', label: string) {
    return <label className="ws-toggle">{label}<input type="checkbox" checked={site[key]} onChange={e => update({ [key]: e.target.checked })} /></label>
  }
  return <section className="ws-settings">
    <h2>Website settings</h2>
    <small>Changes save in this browser.</small>
    {error && <div role="alert">{error}</div>}
    <Group title="Logo" icon={Image}>
      {image('lightLogo', 'Light background', '/home/hero-badge.svg')}
      {image('darkLogo', 'Dark background', '/home/crest.svg')}
      <small>Up to 512 KB per image</small>
    </Group>
    <Group title="Favicon" icon={Globe}>
      {image('favicon', 'Browser tab icon', '/home/crest.svg')}
      <small>Use a square image up to 512 KB.</small>
    </Group>
    <Group title="Brand colors" icon={Palette}>
      {(['primary','secondary'] as const).map(key => <label key={key} className="ws-color">
        {key === 'primary' ? 'Primary' : 'Secondary'}<code>{site[key]}</code>
        <input type="color" value={site[key]} onChange={e => update({ [key]: e.target.value })} />
      </label>)}
      <button onClick={() => update({ primary: defaults.primary, secondary: defaults.secondary })}>Reset colors</button>
    </Group>
    <Group title="Typography" icon={Type}>
      <label>Website font<select value={site.font} onChange={e => update({ font: e.target.value as keyof typeof fonts })}>
        {Object.keys(fonts).map(font => <option key={font}>{font}</option>)}
      </select></label>
    </Group>
    <Group title="Sport selection" icon={Trophy}>
      <label>Sport<select value={site.sport} onChange={e => update({ sport: e.target.value })}>
        {['Kickball','Softball','Soccer','Volleyball','Basketball','Pickleball','Dodgeball','Flag football'].map(s => <option key={s}>{s}</option>)}
      </select></label>
    </Group>
    <Group title="Navigation" icon={Menu}>
      <small>Home is always visible.</small>
      {toggle('schedule','Schedule')}{toggle('standings','Standings')}{toggle('teams','Teams')}
    </Group>
    <Group title="Website URL" icon={Link}>
      <label>URL slug<input type="text" maxLength={63} value={slug} onChange={e => setSlug(e.target.value.toLowerCase())} /></label>
      {!valid && <small>Use letters and numbers separated by single hyphens.</small>}
      {slug !== site.slug && <button disabled={!valid} onClick={() => update({ slug })}>Save URL</button>}
      <a href={'/?league=' + site.slug} target="_blank" rel="noreferrer">{location.host}/?league={site.slug}</a>
    </Group>
    <Group title="Registration buttons" icon={MousePointerClick}>
      {toggle('registration','Show registration buttons')}
      {site.registration && (['headerLabel','heroLabel'] as const).map(key => <label key={key}>
        {key === 'headerLabel' ? 'Header button' : 'Homepage button'}
        <input type="text" maxLength={key === 'headerLabel' ? 20 : 35} placeholder={defaults[key]} value={site[key]} onChange={e => update({ [key]: e.target.value })} />
      </label>)}
    </Group>
  </section>
}
