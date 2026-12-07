// The demonstration student. Everything is generated relative to today so the
// prototype always reads as current. None of it describes a real person.
import type { AppState, DayActivity, PracticeSession, StudySession, TopicStat } from '@/types'
import { addDays, todayKey } from '@/lib/date'
import { SAMPLE_SCRIPT } from './checker'
import { emptyState } from './defaults'
import { CHECKER_PAPER_ID } from './papers'
import { questionById } from './questions'
import { SYLLABUS } from './syllabus'

/** [coverage %, marks secured %, four-week change] per topic. */
const MATRIX: Record<string, [number, number, number]> = {
  'maths.numbers': [100, 86, 2],
  'maths.fractions': [95, 78, 3],
  'maths.standard-form': [100, 88, 1],
  'maths.ratio': [70, 68, 4],
  'maths.expressions': [90, 80, 2],
  'maths.quadratics': [65, 82, 7],
  'maths.inequalities': [40, 63, 0],
  'maths.sequences': [80, 71, 3],
  'maths.functions': [55, 61, 4],
  'maths.angles': [90, 76, 1],
  'maths.circle-theorems': [45, 58, -2],
  'maths.similarity': [30, 66, 0],
  'maths.mensuration': [50, 64, 2],
  'maths.trigonometry': [40, 42, 11],
  'maths.data': [60, 74, 1],
  'maths.averages': [95, 84, 2],
  'maths.probability': [50, 52, -3],
  'physics.motion': [90, 79, 3],
  'physics.forces': [80, 72, 2],
  'physics.energy': [70, 68, 1],
  'physics.pressure': [60, 75, 0],
  'physics.particles': [90, 81, 1],
  'physics.thermal': [50, 63, 2],
  'physics.waves': [60, 70, 4],
  'physics.light': [20, 56, 0],
  'physics.electricity': [45, 48, -4],
  'physics.circuits': [30, 45, -2],
  'physics.radioactivity': [40, 66, 3],
  'chemistry.states': [100, 90, 1],
  'chemistry.atomic': [95, 86, 2],
  'chemistry.bonding': [75, 69, 4],
  'chemistry.formulae': [80, 77, 2],
  'chemistry.moles': [50, 51, 5],
  'chemistry.electrolysis': [40, 57, 0],
  'chemistry.energetics': [30, 62, 1],
  'chemistry.rates': [60, 73, 3],
  'chemistry.acids': [55, 65, -1],
  'chemistry.periodic': [50, 80, 1],
  'chemistry.metals': [20, 70, 0],
  'chemistry.organic': [15, 60, 0],
  'cs.number-systems': [100, 91, 2],
  'cs.representation': [70, 74, 1],
  'cs.transmission': [60, 70, 3],
  'cs.hardware': [80, 76, 2],
  'cs.software': [50, 72, 0],
  'cs.internet': [70, 83, 1],
  'cs.emerging': [10, 65, 0],
  'cs.algorithms': [55, 59, 4],
  'cs.programming': [45, 56, 2],
  'cs.databases': [30, 68, 0],
  'cs.logic': [60, 80, 2],
}

function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function topicStats(today: string, rnd: () => number) {
  const stats: Record<string, TopicStat> = {}
  for (const [id, [coverage, mastery, trend]] of Object.entries(MATRIX)) {
    const available = 14 + Math.floor(rnd() * 26)
    stats[id] = {
      coverage: coverage / 100,
      available,
      earned: Math.round((available * mastery) / 100),
      trend,
      lastStudied: addDays(today, -(2 + Math.floor(rnd() * 22))),
    }
  }
  stats['maths.quadratics'].lastStudied = addDays(today, -1)
  return stats
}

function activity(today: string, rnd: () => number) {
  const ids = [...SYLLABUS.maths, ...SYLLABUS.physics, ...SYLLABUS.chemistry, ...SYLLABUS.cs]
    .flatMap((u) => u.topics.map((t) => t.id))
    .filter((id) => MATRIX[id])
  const days: Record<string, DayActivity> = {}
  for (let back = 83; back >= 1; back--) {
    const inStreak = back <= 5
    if (back === 6 || (!inStreak && rnd() > 0.74)) continue
    const questions = 5 + Math.floor(rnd() * 14)
    const available = questions * 2
    const accuracy = 0.57 + ((83 - back) / 83) * 0.15 + (rnd() - 0.5) * 0.1
    days[addDays(today, -back)] = {
      minutes: 25 + Math.floor(rnd() * 11) * 5,
      questions,
      available,
      earned: Math.round(available * accuracy),
      topics: [ids[Math.floor(rnd() * ids.length)], ids[Math.floor(rnd() * ids.length)]],
    }
  }
  days[today] = {
    minutes: 25,
    questions: 8,
    available: 16,
    earned: 12,
    topics: ['chemistry.moles', 'maths.functions'],
  }
  return days
}

function sessions(today: string): StudySession[] {
  const s = (
    n: number,
    day: number,
    start: string,
    minutes: number,
    subjectId: string,
    topicId: string,
    kind: StudySession['kind'],
    note: string,
    done = false,
  ): StudySession => ({
    id: `demo-session-${n}`,
    date: addDays(today, day),
    start,
    minutes,
    subjectId,
    topicId,
    kind,
    note,
    done,
  })
  return [
    s(1, -2, '17:00', 45, 'cs-2210', 'cs.algorithms', 'practice', 'Trace tables', true),
    s(2, -1, '16:30', 40, 'maths-4024', 'maths.quadratics', 'revise', 'Completing the square', true),
    s(3, -1, '18:00', 30, 'physics-5054', 'physics.waves', 'revise', 'Wave equation', true),
    s(4, 0, '07:30', 25, 'chemistry-5070', 'chemistry.moles', 'revise', 'Moles from mass', true),
    s(5, 0, '16:30', 20, 'maths-4024', 'maths.trigonometry', 'practice', 'Angles of elevation'),
    s(6, 0, '18:00', 30, 'physics-5054', 'physics.electricity', 'revise', 'Resistance and power'),
    s(7, 1, '16:30', 45, 'maths-4024', 'maths.probability', 'practice', 'Without replacement'),
    s(8, 2, '17:00', 40, 'cs-2210', 'cs.programming', 'revise', 'Loops and arrays'),
    s(9, 3, '16:30', 35, 'chemistry-5070', 'chemistry.moles', 'practice', 'Gas volumes'),
    s(10, 5, '10:00', 75, 'maths-4024', 'maths.trigonometry', 'paper', 'Full sample Paper 2'),
  ]
}

function practiceSession(
  id: string,
  subjectId: string,
  startedAt: string,
  finishedAt: string | null,
  rows: [questionId: string, awarded: string | null, answer?: string][],
): PracticeSession {
  return {
    id,
    subjectId,
    startedAt,
    finishedAt,
    index: finishedAt ? 0 : rows.findIndex((r) => r[1] === null),
    items: rows.map(([questionId, awarded, answer = '']) => {
      const q = questionById(questionId)!
      return {
        questionId,
        answer,
        awarded: awarded === null ? null : q.points.map((_, i) => awarded[i] === '1'),
        flagged: false,
        seconds: awarded === null ? 0 : 80 + q.points.length * 25,
      }
    }),
  }
}

export function createDemoState(today = todayKey()): AppState {
  const rnd = seeded(41)
  const state = emptyState()
  const ago = (n: number) => `${addDays(today, -n)}T17:20:00`

  return {
    ...state,
    onboarded: true,
    isDemo: true,
    profile: {
      firstName: 'Alex',
      lastName: 'Morgan',
      email: 'alex.morgan@example.com',
      school: 'Northfield Academy (sample)',
      level: 'o-level',
      examSeries: 'May/June 2027',
    },
    subjects: [
      { subjectId: 'maths-4024', targetGrade: 'A*' },
      { subjectId: 'physics-5054', targetGrade: 'A' },
      { subjectId: 'chemistry-5070', targetGrade: 'A' },
      { subjectId: 'cs-2210', targetGrade: 'A*' },
    ],
    topicStats: topicStats(today, rnd),
    skillStats: {
      recall: { earned: 214, available: 251 },
      method: { earned: 322, available: 431 },
      application: { earned: 168, available: 308 },
      explanation: { earned: 121, available: 192 },
    },
    activity: activity(today, rnd),
    sessions: sessions(today),
    targets: [
      { id: 'demo-target-1', subjectId: 'maths-4024', topicId: 'maths.trigonometry', by: addDays(today, 35) },
      { id: 'demo-target-2', subjectId: 'physics-5054', topicId: 'physics.circuits', by: addDays(today, 56) },
    ],
    practice: practiceSession('demo-practice-open', 'maths-4024', ago(1), null, [
      ['ma-05', '11', '6 sin 68 = 5.56'],
      ['ma-06', '10', '40 tan 32 = 24.0'],
      ['ma-07', null],
      ['ma-08', null],
      ['ma-15', null],
    ]),
    history: [
      practiceSession('demo-practice-1', 'cs-2210', ago(2), ago(2), [
        ['cs-01', '1'],
        ['cs-02', '1'],
        ['cs-06', '110'],
        ['cs-07', '11'],
      ]),
      practiceSession('demo-practice-2', 'physics-5054', ago(4), ago(4), [
        ['ph-05', '11'],
        ['ph-06', '100'],
        ['ph-07', '00'],
      ]),
    ],
    reports: [
      {
        id: 'demo-report',
        createdAt: ago(6),
        paperSetId: CHECKER_PAPER_ID,
        source: 'sample-script',
        files: ['sample-script-4024-22.pdf'],
        parts: SAMPLE_SCRIPT,
      },
    ],
    paperLog: [
      { date: addDays(today, -68), subjectId: 'maths-4024', label: '4024 practice paper', earned: 24, available: 45 },
      { date: addDays(today, -52), subjectId: 'physics-5054', label: '5054 practice paper', earned: 13, available: 24 },
      { date: addDays(today, -39), subjectId: 'maths-4024', label: '4024 practice paper', earned: 27, available: 45 },
      { date: addDays(today, -24), subjectId: 'chemistry-5070', label: '5070 practice paper', earned: 13, available: 20 },
      { date: addDays(today, -15), subjectId: 'cs-2210', label: '2210 practice paper', earned: 15, available: 20 },
      { date: addDays(today, -6), subjectId: 'maths-4024', label: '4024/22 sample paper', earned: 31, available: 45 },
    ],
    threads: [
      {
        id: 'demo-thread-1',
        title: 'Sine rule or cosine rule?',
        subjectId: 'maths-4024',
        topicId: 'maths.trigonometry',
        createdAt: ago(1),
        updatedAt: ago(1),
        messages: [
          { id: 'm1', role: 'student', text: 'When should I use the sine rule and when the cosine rule?', createdAt: ago(1) },
          { id: 'm2', role: 'tutor', lessonId: 'trig-rules', createdAt: ago(1) },
        ],
      },
      {
        id: 'demo-thread-2',
        title: 'How to read a marking scheme',
        subjectId: 'maths-4024',
        topicId: 'maths.quadratics',
        createdAt: ago(5),
        updatedAt: ago(5),
        messages: [
          { id: 'm3', role: 'student', text: 'How do I read a marking scheme? What do M1, A1 and B1 mean?', createdAt: ago(5) },
          { id: 'm4', role: 'tutor', lessonId: 'mark-scheme', createdAt: ago(5) },
        ],
      },
    ],
    savedResources: ['trig-choosing', 'command-words'],
  }
}
