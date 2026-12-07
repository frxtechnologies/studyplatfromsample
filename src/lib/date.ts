// Dates are stored as local "yyyy-mm-dd" keys so a day never shifts with time zones.

const pad = (n: number) => String(n).padStart(2, '0')

export const toKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

export const fromKey = (key: string) => {
  const [y, m, d] = key.slice(0, 10).split('-').map(Number)
  return new Date(y, m - 1, d)
}

export const todayKey = () => toKey(new Date())

export const addDays = (key: string, n: number) => {
  const d = fromKey(key)
  d.setDate(d.getDate() + n)
  return toKey(d)
}

export const daysBetween = (from: string, to: string) =>
  Math.round((fromKey(to).getTime() - fromKey(from).getTime()) / 86_400_000)

/** Monday of the week containing the key. */
export const weekStart = (key: string) => {
  const d = fromKey(key)
  return addDays(key, -((d.getDay() + 6) % 7))
}

const fmt = (key: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-GB', options).format(fromKey(key))

export const longDate = (key: string) => fmt(key, { weekday: 'long', day: 'numeric', month: 'long' })
export const shortDate = (key: string) => fmt(key, { day: 'numeric', month: 'short' })
export const fullDate = (key: string) => fmt(key, { day: 'numeric', month: 'long', year: 'numeric' })
export const weekday = (key: string) => fmt(key, { weekday: 'short' })

export function relativeDay(key: string, today = todayKey()) {
  const diff = daysBetween(today, key.slice(0, 10))
  if (diff === 0) return 'Today'
  if (diff === -1) return 'Yesterday'
  if (diff === 1) return 'Tomorrow'
  if (diff < 0 && diff > -7) return `${-diff} days ago`
  if (diff > 0 && diff < 7) return fmt(key, { weekday: 'long' })
  return shortDate(key)
}

export function greeting(now = new Date()) {
  const h = now.getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}
