/** Pure functions that turn the student record into what the screens show. */
import type { AppState, ContentKey, DayActivity, Subject, TopicStat } from '@/types'
import { subjectById } from '@/data/subjects'
import { SYLLABUS, topicById, topicsFor } from '@/data/syllabus'
import { addDays, shortDate, todayKey, weekStart } from '@/lib/date'
import { sum } from '@/lib/utils'

export type Status = 'strong' | 'developing' | 'weak' | 'new'

export const STATUS_LABEL: Record<Status, string> = {
  strong: 'Strong',
  developing: 'Developing',
  weak: 'Needs work',
  new: 'Not attempted',
}

export const mastery = (s?: TopicStat) => (s && s.available > 0 ? s.earned / s.available : null)

export function statusOf(value: number | null): Status {
  if (value === null) return 'new'
  if (value >= 0.75) return 'strong'
  return value >= 0.55 ? 'developing' : 'weak'
}

export const COMPLETE_AT = 0.9

export function subjectSummary(subject: Subject, stats: AppState['topicStats']) {
  const topics = topicsFor(subject.content)
  const rows = topics.map((t) => stats[t.id])
  const completed = rows.filter((r) => r && r.coverage >= COMPLETE_AT).length
  const earned = sum(rows.map((r) => r?.earned ?? 0))
  const available = sum(rows.map((r) => r?.available ?? 0))
  const last = rows.map((r) => r?.lastStudied ?? '').sort().pop() || null
  return {
    total: topics.length,
    completed,
    remaining: topics.length - completed,
    progress: topics.length ? sum(rows.map((r) => r?.coverage ?? 0)) / topics.length : 0,
    accuracy: available ? earned / available : null,
    lastStudied: last,
  }
}

export function enrolled(state: Pick<AppState, 'subjects'>): Subject[] {
  return state.subjects.map((s) => subjectById(s.subjectId)).filter((s): s is Subject => !!s)
}

/** Subjects with sample content, which is what practice and planning can use. */
export const studyable = (state: Pick<AppState, 'subjects'>) => enrolled(state).filter((s) => s.content)

export const subjectForContent = (state: Pick<AppState, 'subjects'>, content: ContentKey) =>
  enrolled(state).find((s) => s.content === content)

export interface TopicInsight {
  topicId: string
  title: string
  subject: Subject
  value: number
  stat: TopicStat
  status: Status
}

export function attemptedTopics(state: Pick<AppState, 'subjects' | 'topicStats'>): TopicInsight[] {
  return studyable(state).flatMap((subject) =>
    topicsFor(subject.content).flatMap((t) => {
      const stat = state.topicStats[t.id]
      const value = mastery(stat)
      return value === null
        ? []
        : [{ topicId: t.id, title: t.title, subject, value, stat: stat!, status: statusOf(value) }]
    }),
  )
}

export const weakTopics = (state: Pick<AppState, 'subjects' | 'topicStats'>) =>
  attemptedTopics(state)
    .filter((t) => t.value < 0.65)
    .sort((a, b) => a.value - b.value)

/** The most recently studied topic that is still unfinished. */
export function continueTopic(state: Pick<AppState, 'subjects' | 'topicStats'>) {
  return studyable(state)
    .flatMap((subject) =>
      topicsFor(subject.content).flatMap((t) => {
        const stat = state.topicStats[t.id]
        return stat?.lastStudied && stat.coverage < 1 ? [{ subject, topic: t, stat }] : []
      }),
    )
    .sort((a, b) => b.stat.lastStudied!.localeCompare(a.stat.lastStudied!))[0]
}

export function streak(activity: AppState['activity'], today = todayKey()) {
  let day = activity[today]?.minutes ? today : addDays(today, -1)
  let n = 0
  while (activity[day]?.minutes) {
    n++
    day = addDays(day, -1)
  }
  return n
}

export function totals(activity: AppState['activity']) {
  const days: DayActivity[] = Object.values(activity)
  const earned = sum(days.map((d) => d.earned))
  const available = sum(days.map((d) => d.available))
  return {
    questions: sum(days.map((d) => d.questions)),
    minutes: sum(days.map((d) => d.minutes)),
    accuracy: available ? earned / available : null,
  }
}

export function weekly(activity: AppState['activity'], weeks = 12, today = todayKey()) {
  const first = addDays(weekStart(today), -7 * (weeks - 1))
  return Array.from({ length: weeks }, (_, w) => {
    const start = addDays(first, w * 7)
    const days = Array.from({ length: 7 }, (_, d) => activity[addDays(start, d)]).filter(Boolean)
    const available = sum(days.map((d) => d.available))
    return {
      start,
      label: shortDate(start),
      hours: Math.round((sum(days.map((d) => d.minutes)) / 60) * 10) / 10,
      questions: sum(days.map((d) => d.questions)),
      accuracy: available ? Math.round((sum(days.map((d) => d.earned)) / available) * 100) : null,
    }
  })
}

export const SKILL_LABEL = {
  recall: 'Recall',
  method: 'Method',
  application: 'Application',
  explanation: 'Explanation',
} as const

export interface Recommendation {
  title: string
  detail: string
  action: { label: string; to: string }
}

export function recommendations(state: AppState): Recommendation[] {
  const out: Recommendation[] = []
  const topics = attemptedTopics(state)

  const improved = [...topics].sort((a, b) => b.stat.trend - a.stat.trend)[0]
  if (improved && improved.stat.trend >= 5) {
    out.push({
      title: `Your ${improved.title} marks have improved`,
      detail: `Up ${improved.stat.trend} points in four weeks to ${Math.round(improved.value * 100)}%. Another short session will help it hold.`,
      action: { label: 'Practise again', to: `/practice?topic=${improved.topicId}` },
    })
  }

  const skills = Object.entries(state.skillStats)
    .filter(([, s]) => s.available >= 10)
    .map(([k, s]) => ({ key: k as keyof typeof SKILL_LABEL, value: s.earned / s.available }))
    .sort((a, b) => a.value - b.value)
  if (skills[0] && skills[0].value < 0.7) {
    const key = skills[0].key
    out.push({
      title: `You lose most marks on ${SKILL_LABEL[key].toLowerCase()} questions`,
      detail: `You secure ${Math.round(skills[0].value * 100)}% of them. ${
        key === 'application'
          ? 'Before calculating, write down what the question gives and what it asks for.'
          : key === 'explanation'
            ? 'Write one linked point for each mark and use “because”.'
            : 'Short, frequent practice is the quickest fix.'
      }`,
      action: { label: 'Open exam guidance', to: '/resources?kind=exam-guidance' },
    })
  }

  const weakest = weakTopics(state).find((t) => t.topicId !== improved?.topicId)
  if (weakest) {
    out.push({
      title: `Revise ${weakest.title} before your next full ${weakest.subject.name} paper`,
      detail: `You currently secure ${Math.round(weakest.value * 100)}% of its marks, your lowest in ${weakest.subject.name} or close to it.`,
      action: { label: 'Open topic', to: `/subjects/${weakest.subject.id}/topics/${weakest.topicId}` },
    })
  }

  const untouched = studyable(state)
    .flatMap((s) => SYLLABUS[s.content!].flatMap((u) => u.topics.map((t) => ({ s, t }))))
    .filter(({ t }) => !state.topicStats[t.id]?.available)
  if (untouched.length && topics.length) {
    const { s, t } = untouched[0]
    out.push({
      title: `${untouched.length} topics have not been attempted`,
      detail: `Starting early leaves time to fix what you find. ${topicById(t.id)?.title} in ${s.name} is a good next one.`,
      action: { label: 'Open topic', to: `/subjects/${s.id}/topics/${t.id}` },
    })
  }
  return out
}
