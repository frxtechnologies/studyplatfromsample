/** Sample examination dates. A real build would read the published timetable. */
import type { Subject } from '@/types'
import { todayKey } from '@/lib/date'

export function seriesOptions(today = todayKey()) {
  const year = Number(today.slice(0, 4))
  const all = [year, year + 1, year + 2].flatMap((y) => [
    { label: `May/June ${y}`, start: `${y}-05-01` },
    { label: `Oct/Nov ${y}`, start: `${y}-10-01` },
  ])
  return all.filter((s) => s.start > today).slice(0, 4).map((s) => s.label)
}

const DAY: Record<string, number> = { maths: 4, english: 6, physics: 11, chemistry: 14, cs: 18 }

export function examDates(subjects: Subject[], series: string) {
  const match = series.match(/(May\/June|Oct\/Nov) (\d{4})/)
  if (!match) return []
  const month = match[1] === 'May/June' ? '05' : '10'
  return subjects
    .map((subject, i) => ({
      subject,
      date: `${match[2]}-${month}-${String((subject.content && DAY[subject.content]) || 20 + (i % 8)).padStart(2, '0')}`,
    }))
    .sort((a, b) => a.date.localeCompare(b.date))
}
