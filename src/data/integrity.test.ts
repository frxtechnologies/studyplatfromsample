import { describe, expect, it } from 'vitest'
import { findLesson } from '@/services/tutor'
import { createDemoState } from './demo'
import { SAMPLE_PATTERNS, SAMPLE_SCRIPT } from './checker'
import { LESSONS } from './lessons'
import { CHECKER_PAPER_ID, PAPERS, SAMPLE_PAPERS, paperById } from './papers'
import { QUESTIONS } from './questions'
import { RESOURCES, resourceById } from './resources'
import { SUBJECTS, subjectById } from './subjects'
import { SYLLABUS, topicById } from './syllabus'

const unique = (ids: string[]) => expect(new Set(ids).size).toBe(ids.length)

describe('sample data', () => {
  it('uses unique ids', () => {
    unique(SUBJECTS.map((s) => s.id))
    unique(Object.values(SYLLABUS).flatMap((units) => units.flatMap((u) => u.topics.map((t) => t.id))))
    unique(QUESTIONS.map((q) => q.id))
    unique(PAPERS.map((p) => p.id))
    unique(RESOURCES.map((r) => r.id))
    unique(LESSONS.map((l) => l.id))
  })

  it('points every reference at something that exists', () => {
    for (const q of QUESTIONS) expect(topicById(q.topicId), q.id).toBeTruthy()
    for (const p of PAPERS) expect(subjectById(p.subjectId), p.id).toBeTruthy()
    for (const r of RESOURCES) if (r.topicId) expect(topicById(r.topicId), r.id).toBeTruthy()
    for (const l of LESSONS) {
      if (l.topicId) expect(topicById(l.topicId), l.id).toBeTruthy()
      for (const s of l.sources) if (s.resourceId) expect(resourceById(s.resourceId), `${l.id} → ${s.resourceId}`).toBeTruthy()
    }
    for (const p of SAMPLE_PATTERNS) expect(topicById(p.topicId), p.title).toBeTruthy()
  })

  it('gives every sample paper marks that add up to its total', () => {
    for (const paper of SAMPLE_PAPERS) {
      const marks = paper.questions!.flatMap((q) => q.parts.flatMap((p) => p.points)).length
      expect(marks, paper.id).toBe(paper.totalMarks)
      for (const q of paper.questions!) expect(topicById(q.topicId), `${paper.id} Q${q.number}`).toBeTruthy()
    }
  })

  it('matches the sample script to the paper, mark for mark', () => {
    const parts = paperById(CHECKER_PAPER_ID)!.questions!.flatMap((q) => q.parts.map((p) => ({ q: q.number, p })))
    expect(SAMPLE_SCRIPT).toHaveLength(parts.length)
    for (const { q, p } of parts) {
      const answer = SAMPLE_SCRIPT.find((s) => s.questionNumber === q && s.label === p.label)
      expect(answer, `Q${q}(${p.label})`).toBeTruthy()
      expect(answer!.awarded, `Q${q}(${p.label})`).toHaveLength(p.points.length)
      // Anything short of full marks comes with a worked improvement.
      expect(!!answer!.improved, `Q${q}(${p.label})`).toBe(!answer!.awarded.every(Boolean))
    }
  })

  it('offers only follow-ups the tutor can answer', () => {
    for (const lesson of LESSONS) {
      for (const f of lesson.followUps) {
        if (/^practise /i.test(f)) expect(lesson.topicId, `${lesson.id}: ${f}`).toBeTruthy()
        else expect(findLesson(f, { content: lesson.content === 'general' ? null : lesson.content, topicId: lesson.topicId ?? null }), `${lesson.id}: ${f}`).toBeTruthy()
      }
      expect(findLesson(lesson.prompt, { content: null, topicId: null })?.id).toBe(lesson.id)
    }
  })

  it('builds a demonstration student with consistent records', () => {
    const state = createDemoState('2026-12-07')
    for (const s of state.sessions) {
      expect(subjectById(s.subjectId), s.id).toBeTruthy()
      expect(topicById(s.topicId), s.id).toBeTruthy()
    }
    for (const t of state.targets) expect(topicById(t.topicId)).toBeTruthy()
    for (const [id, stat] of Object.entries(state.topicStats)) {
      expect(topicById(id), id).toBeTruthy()
      expect(stat.earned).toBeLessThanOrEqual(stat.available)
    }
  })
})
