import type {
  AppState,
  PaperReport,
  Preferences,
  PracticeItem,
  PracticeSession,
  Profile,
  RevisionTarget,
  StudySession,
  TopicStat,
  TutorMessage,
  TutorThread,
} from '@/types'
import { createDemoState } from '@/data/demo'
import { emptyState } from '@/data/defaults'
import { questionById } from '@/data/questions'
import { defaultGradeFor, subjectById } from '@/data/subjects'
import { topicsFor } from '@/data/syllabus'
import { COMPLETE_AT, studyable, weakTopics } from '@/services/insights'
import { addDays, fromKey, todayKey } from '@/lib/date'
import { uid } from '@/lib/utils'
import { setState } from './store'

// ------------------------------------------------------------------ Account

export function startDemo() {
  setState((s) => {
    const demo = createDemoState()
    return { ...demo, preferences: { ...demo.preferences, appearance: s.preferences.appearance } }
  })
}

export const START_TIME = { morning: '07:30', afternoon: '16:30', evening: '19:00' } as const

/** A first week of sessions drawn from the student's study preferences. */
function firstWeek(subjectIds: string[], prefs: Preferences): StudySession[] {
  const subjects = subjectIds.map(subjectById).filter((x) => x?.content)
  if (!subjects.length || !prefs.studyDays.length) return []
  const start = START_TIME[prefs.studyTime]
  const today = todayKey()
  const out: StudySession[] = []
  for (let offset = 0; offset < 7; offset++) {
    const date = addDays(today, offset)
    if (!prefs.studyDays.includes(fromKey(date).getDay())) continue
    const subject = subjects[out.length % subjects.length]!
    const topics = topicsFor(subject.content)
    const topic = topics[Math.floor(out.length / subjects.length) % topics.length]
    out.push({
      id: uid('session'),
      subjectId: subject.id,
      topicId: topic.id,
      date,
      start,
      minutes: Math.min(prefs.dailyMinutes, 60),
      kind: out.length % 3 === 2 ? 'practice' : 'revise',
      note: '',
      done: false,
    })
  }
  return out
}

export function completeOnboarding(input: {
  profile: Profile
  subjects: AppState['subjects']
  preferences: Partial<Preferences>
}) {
  setState((s) => {
    const preferences = { ...s.preferences, ...input.preferences }
    return {
      ...emptyState(),
      onboarded: true,
      profile: input.profile,
      subjects: input.subjects,
      preferences,
      sessions: firstWeek(input.subjects.map((x) => x.subjectId), preferences),
    }
  })
}

export function deleteAllData() {
  setState((s) => ({
    ...emptyState(),
    preferences: { ...emptyState().preferences, appearance: s.preferences.appearance },
  }))
}

export const updateProfile = (patch: Partial<Profile>) =>
  setState((s) => ({ ...s, profile: { ...s.profile, ...patch } }))

export const updatePreferences = (patch: Partial<Preferences>) =>
  setState((s) => ({ ...s, preferences: { ...s.preferences, ...patch } }))

// ------------------------------------------------------------------ Subjects

export const addSubject = (subjectId: string, targetGrade = defaultGradeFor(subjectById(subjectId)?.level ?? 'o-level')) =>
  setState((s) =>
    s.subjects.some((x) => x.subjectId === subjectId)
      ? s
      : { ...s, subjects: [...s.subjects, { subjectId, targetGrade }] },
  )

export const removeSubject = (subjectId: string) =>
  setState((s) => ({
    ...s,
    subjects: s.subjects.filter((x) => x.subjectId !== subjectId),
    sessions: s.sessions.filter((x) => x.subjectId !== subjectId || x.done),
    targets: s.targets.filter((x) => x.subjectId !== subjectId),
    practice: s.practice?.subjectId === subjectId ? null : s.practice,
  }))

export const setTargetGrade = (subjectId: string, targetGrade: string) =>
  setState((s) => ({
    ...s,
    subjects: s.subjects.map((x) => (x.subjectId === subjectId ? { ...x, targetGrade } : x)),
  }))

// ------------------------------------------------------------------ Practice

export function startPractice(subjectId: string, questionIds: string[]) {
  const session: PracticeSession = {
    id: uid('practice'),
    subjectId,
    startedAt: new Date().toISOString(),
    finishedAt: null,
    index: 0,
    items: questionIds.map((questionId) => ({ questionId, answer: '', awarded: null, flagged: false, seconds: 0 })),
  }
  setState((s) => ({ ...s, practice: session }))
  return session.id
}

export const setPracticeIndex = (index: number) =>
  setState((s) =>
    s.practice
      ? { ...s, practice: { ...s.practice, index: Math.max(0, Math.min(index, s.practice.items.length - 1)) } }
      : s,
  )

export const patchPracticeItem = (index: number, patch: Partial<PracticeItem>) =>
  setState((s) =>
    s.practice
      ? { ...s, practice: { ...s.practice, items: s.practice.items.map((it, i) => (i === index ? { ...it, ...patch } : it)) } }
      : s,
  )

export const tickPractice = (index: number) =>
  setState((s) =>
    s.practice && s.practice.items[index] && !s.practice.items[index].awarded
      ? {
          ...s,
          practice: {
            ...s.practice,
            items: s.practice.items.map((it, i) => (i === index ? { ...it, seconds: it.seconds + 1 } : it)),
          },
        }
      : s,
  )

const blankStat = (): TopicStat => ({ coverage: 0, earned: 0, available: 0, trend: 0, lastStudied: null })

/** Closes the open session and folds the submitted answers into the record. */
export function finishPractice(): string | null {
  let finished: string | null = null
  setState((s) => {
    const session = s.practice
    if (!session) return s
    const answered = session.items.filter((it) => it.awarded)
    if (!answered.length) return { ...s, practice: null }

    const today = todayKey()
    const topicStats = { ...s.topicStats }
    const skillStats = { ...s.skillStats }
    const day = s.activity[today] ?? { minutes: 0, questions: 0, earned: 0, available: 0, topics: [] }
    let earned = 0
    let available = 0
    const topics = new Set(day.topics)

    for (const item of answered) {
      const q = questionById(item.questionId)
      if (!q) continue
      const got = item.awarded!.filter(Boolean).length
      const max = item.awarded!.length
      const before = topicStats[q.topicId] ?? blankStat()
      const oldRate = before.available ? before.earned / before.available : null
      const next = {
        ...before,
        earned: before.earned + got,
        available: before.available + max,
        coverage: Math.min(1, before.coverage + 0.06),
        lastStudied: today,
      }
      if (oldRate !== null) next.trend = before.trend + Math.round((next.earned / next.available - oldRate) * 100)
      topicStats[q.topicId] = next
      skillStats[q.skill] = {
        earned: skillStats[q.skill].earned + got,
        available: skillStats[q.skill].available + max,
      }
      topics.add(q.topicId)
      earned += got
      available += max
    }

    finished = session.id
    const done = { ...session, finishedAt: new Date().toISOString(), index: 0 }
    const seconds = session.items.reduce((n, it) => n + it.seconds, 0)
    return {
      ...s,
      practice: null,
      history: [done, ...s.history].slice(0, 30),
      topicStats,
      skillStats,
      activity: {
        ...s.activity,
        [today]: {
          minutes: day.minutes + Math.max(1, Math.round(seconds / 60)),
          questions: day.questions + answered.length,
          earned: day.earned + earned,
          available: day.available + available,
          topics: [...topics],
        },
      },
    }
  })
  return finished
}

export const discardPractice = () => setState((s) => ({ ...s, practice: null }))

// ------------------------------------------------------------------ Planner

export const saveSession = (session: Omit<StudySession, 'id' | 'done'> & { id?: string }) =>
  setState((s) =>
    session.id
      ? { ...s, sessions: s.sessions.map((x) => (x.id === session.id ? { ...x, ...session, id: x.id } : x)) }
      : { ...s, sessions: [...s.sessions, { ...session, id: uid('session'), done: false }] },
  )

export const deleteSession = (id: string) =>
  setState((s) => ({ ...s, sessions: s.sessions.filter((x) => x.id !== id) }))

export const restoreSession = (session: StudySession) =>
  setState((s) => ({ ...s, sessions: [...s.sessions, session] }))

/** Ticking a session logs its time and moves the topic on; unticking reverses it. */
export const toggleSession = (id: string) =>
  setState((s) => {
    const session = s.sessions.find((x) => x.id === id)
    if (!session) return s
    const today = todayKey()
    const done = !session.done
    const stat = s.topicStats[session.topicId] ?? blankStat()
    const date = done ? (session.date < today ? session.date : today) : (session.credit?.date ?? session.date)
    const day = s.activity[date] ?? { minutes: 0, questions: 0, earned: 0, available: 0, topics: [] }
    const coverage = done ? Math.min(1 - stat.coverage, session.minutes / 500) : -(session.credit?.coverage ?? 0)

    return {
      ...s,
      sessions: s.sessions.map((x) =>
        x.id === id ? { ...x, done, credit: done ? { date, coverage } : undefined } : x,
      ),
      topicStats: {
        ...s.topicStats,
        [session.topicId]: {
          ...stat,
          coverage: Math.max(0, stat.coverage + coverage),
          lastStudied: done && (!stat.lastStudied || stat.lastStudied < date) ? date : stat.lastStudied,
        },
      },
      activity: {
        ...s.activity,
        [date]: {
          ...day,
          minutes: Math.max(0, day.minutes + (done ? session.minutes : -session.minutes)),
          topics: done && !day.topics.includes(session.topicId) ? [...day.topics, session.topicId] : day.topics,
        },
      },
    }
  })

/**
 * Fills the empty study days of a week, weakest topics first, then unfinished
 * ones. Returns how many sessions were added.
 */
export function suggestSessions(monday: string): number {
  let added = 0
  setState((s) => {
    const { studyDays, studyTime, dailyMinutes } = s.preferences
    const today = todayKey()
    const week = Array.from({ length: 7 }, (_, i) => addDays(monday, i))
    const planned = new Set(s.sessions.filter((x) => week.includes(x.date)).map((x) => x.topicId))

    const weak = weakTopics(s).map((t) => ({ subjectId: t.subject.id, topicId: t.topicId, kind: 'practice' as const }))
    const unfinished = studyable(s).flatMap((subject) =>
      topicsFor(subject.content)
        .filter((t) => (s.topicStats[t.id]?.coverage ?? 0) < COMPLETE_AT)
        .slice(0, 3)
        .map((t) => ({ subjectId: subject.id, topicId: t.id, kind: 'revise' as const })),
    )
    const queue = [...weak, ...unfinished].filter((t, i, all) => !planned.has(t.topicId) && all.findIndex((x) => x.topicId === t.topicId) === i)

    const fresh: StudySession[] = []
    for (const date of week) {
      if (!queue.length) break
      if (date < today || !studyDays.includes(fromKey(date).getDay())) continue
      if (s.sessions.some((x) => x.date === date)) continue
      const next = queue.shift()!
      fresh.push({ ...next, id: uid('session'), date, start: START_TIME[studyTime], minutes: Math.min(dailyMinutes, 60), note: '', done: false })
    }
    added = fresh.length
    return added ? { ...s, sessions: [...s.sessions, ...fresh] } : s
  })
  return added
}

export const addTarget = (target: Omit<RevisionTarget, 'id'>) =>
  setState((s) => ({ ...s, targets: [...s.targets, { ...target, id: uid('target') }] }))

export const removeTarget = (id: string) =>
  setState((s) => ({ ...s, targets: s.targets.filter((t) => t.id !== id) }))

// ------------------------------------------------------------------ Tutor

export function createThread(input: Pick<TutorThread, 'title' | 'subjectId' | 'topicId'>) {
  const now = new Date().toISOString()
  const thread: TutorThread = { ...input, id: uid('thread'), createdAt: now, updatedAt: now, messages: [] }
  setState((s) => ({ ...s, threads: [thread, ...s.threads] }))
  return thread.id
}

export const addMessage = (threadId: string, message: Omit<TutorMessage, 'id' | 'createdAt'>) =>
  setState((s) => {
    const now = new Date().toISOString()
    return {
      ...s,
      threads: s.threads.map((t) =>
        t.id === threadId
          ? { ...t, updatedAt: now, messages: [...t.messages, { ...message, id: uid('msg'), createdAt: now }] }
          : t,
      ),
    }
  })

export const deleteThread = (id: string) =>
  setState((s) => ({ ...s, threads: s.threads.filter((t) => t.id !== id) }))

export const restoreThread = (thread: TutorThread) =>
  setState((s) => ({
    ...s,
    threads: [...s.threads, thread].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
  }))

export const clearThreads = () => setState((s) => ({ ...s, threads: [] }))

// ------------------------------------------------------------------ Reports, resources, notices

export const addReport = (report: PaperReport) =>
  setState((s) => ({ ...s, reports: [report, ...s.reports].slice(0, 20) }))

export const deleteReport = (id: string) =>
  setState((s) => ({ ...s, reports: s.reports.filter((r) => r.id !== id) }))

export const toggleSavedResource = (id: string) =>
  setState((s) => ({
    ...s,
    savedResources: s.savedResources.includes(id)
      ? s.savedResources.filter((x) => x !== id)
      : [...s.savedResources, id],
  }))

export const markRead = (ids: string[]) =>
  setState((s) => ({ ...s, readNotifications: [...new Set([...s.readNotifications, ...ids])] }))
