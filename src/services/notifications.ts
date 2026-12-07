import type { AppState } from '@/types'
import { paperById, paperRef } from '@/data/papers'
import { subjectById } from '@/data/subjects'
import { topicTitle } from '@/data/syllabus'
import { daysBetween, relativeDay, todayKey } from '@/lib/date'
import { enrolled, weakTopics } from './insights'
import { examDates } from './exams'

export interface Notice {
  id: string
  title: string
  detail: string
  to: string
}

export function notifications(state: AppState, today = todayKey()): Notice[] {
  const out: Notice[] = []
  const prefs = state.preferences

  if (prefs.notifyStudy) {
    for (const s of state.sessions.filter((x) => x.date === today && !x.done)) {
      out.push({
        id: `session-${s.id}`,
        title: `${subjectById(s.subjectId)?.name}: ${topicTitle(s.topicId)}`,
        detail: `Planned for today at ${s.start}, ${s.minutes} minutes`,
        to: '/planner',
      })
    }
  }

  const report = state.reports[0]
  if (report) {
    const paper = paperById(report.paperSetId)
    out.push({
      id: `report-${report.id}`,
      title: 'Your paper feedback is ready',
      detail: `${paper ? paperRef(paper) : 'Paper'} checked ${relativeDay(report.createdAt, today).toLowerCase()}`,
      to: `/paper-checker/${report.id}`,
    })
  }

  if (prefs.notifyInsights) {
    const weak = weakTopics(state)[0]
    if (weak) {
      out.push({
        id: `weak-${weak.topicId}`,
        title: `${weak.title} needs attention`,
        detail: `You secure ${Math.round(weak.value * 100)}% of its marks`,
        to: `/subjects/${weak.subject.id}/topics/${weak.topicId}`,
      })
    }
  }

  if (prefs.notifyExams) {
    const exam = examDates(enrolled(state), state.profile.examSeries)[0]
    if (exam) {
      out.push({
        id: `exam-${exam.date}`,
        title: `${daysBetween(today, exam.date)} days to your first exam`,
        detail: `${exam.subject.name} ${exam.subject.code}, sample date`,
        to: '/planner',
      })
    }
  }
  return out
}
