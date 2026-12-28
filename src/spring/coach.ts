import type { Club } from './model'
export function coachAccess(email: string) {
  // Demo sign-in fixtures only. Never use this to grant permissions on a live roster.
  if (email === 'returning.coach@example.com') return 'returning'
  if (/^coach(\+[a-z0-9_-]+)?@example\.com$/.test(email)) return 'new'
}
export function invitees(raw: string, email: string) {
  const addresses = raw
    .trim()
    .toLowerCase()
    .split(/[\s,;]+/)
    .filter(Boolean)
  const unique = [...new Set(addresses)]
  const invalid = unique.find((x) => !/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(x))
  const error = invalid
    ? 'Check this email address: ' + invalid
    : unique.includes(email.toLowerCase())
      ? 'Remove your own address from the invitation list.'
      : unique.length > 50
        ? 'Invite up to 50 people at a time.'
        : ''
  return { addresses: unique, duplicates: addresses.length - unique.length, error }
}
export function invitation(club: Club, coach: string) {
  return [
    coach + ' invited you to join ' + club.name.trim() + ' for Spring Kickball 2027.',
    club.message.trim(),
    'This team is still a draft. The name, logo and roster may change. Reply to the coach to express interest. This invitation does not reserve a spot or charge you.',
  ].join('\n\n')
}
