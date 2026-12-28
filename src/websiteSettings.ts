import { useMemo, useSyncExternalStore } from 'react'

export const websiteSettingsKey = 'wc.spring27.website.settings'
export const fonts = { Inter: 'LeagueInter, sans-serif', 'DM Sans': 'LeagueDM, sans-serif', Georgia: 'Georgia, serif', System: 'system-ui, sans-serif' }
export const defaults = {
  lightLogo: '', darkLogo: '', favicon: '',
  primary: '#e34432', secondary: '#cc1b26', font: 'Inter' as keyof typeof fonts,
  sport: 'Kickball', schedule: true, standings: true, teams: true,
  slug: 'local-legends', registration: true, headerLabel: 'Join the league', heroLabel: 'Sign up for Spring ’27',
}
type Settings = typeof defaults

function snapshot() {
  return localStorage.getItem(websiteSettingsKey)
}

function parse(raw: string | null): Settings {
  return raw ? { ...defaults, ...JSON.parse(raw) } : defaults
}

export function readSettings() {
  return parse(snapshot())
}

export function saveSettings(changes: Partial<Settings>) {
  localStorage.setItem(websiteSettingsKey, JSON.stringify({ ...readSettings(), ...changes }))
  window.dispatchEvent(new Event(websiteSettingsKey))
}

function subscribe(refresh: () => void) {
  window.addEventListener('storage', refresh)
  window.addEventListener(websiteSettingsKey, refresh)
  return () => {
    window.removeEventListener('storage', refresh)
    window.removeEventListener(websiteSettingsKey, refresh)
  }
}

export function useWebsiteSettings() {
  const raw = useSyncExternalStore(subscribe, snapshot)
  return useMemo(() => parse(raw), [raw])
}
