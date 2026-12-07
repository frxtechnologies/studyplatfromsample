// Domain types. Services and UI both depend on these; data modules implement them.

export type Level = 'o-level' | 'igcse' | 'as-level' | 'a-level'

/** Which sample content set a catalogue subject draws on. */
export type ContentKey = 'maths' | 'physics' | 'chemistry' | 'cs' | 'english'

export interface Subject {
  id: string
  name: string
  code: string
  level: Level
  content: ContentKey | null
}

export interface Topic {
  id: string
  title: string
  summary: string
}

export interface Unit {
  id: string
  title: string
  topics: Topic[]
}

export type MarkCode = 'M1' | 'A1' | 'B1'

export interface MarkingPoint {
  code: MarkCode
  text: string
  /**
   * Prototype marking rule: every inner group needs at least one of its phrases
   * to appear in the answer. Absent for multiple choice.
   */
  accept?: string[][]
}

export type Difficulty = 'foundation' | 'standard' | 'challenge'
export type QuestionType = 'multiple-choice' | 'short' | 'structured'
/** The kind of thinking a question tests; used for performance patterns. */
export type Skill = 'recall' | 'method' | 'application' | 'explanation'

export interface Question {
  id: string
  content: ContentKey
  topicId: string
  difficulty: Difficulty
  type: QuestionType
  skill: Skill
  series: 2023 | 2024 | 2025
  stem: string
  diagram?: DiagramId
  options?: { id: 'A' | 'B' | 'C' | 'D'; text: string }[]
  correct?: 'A' | 'B' | 'C' | 'D'
  unit?: string
  points: MarkingPoint[]
  modelAnswer: string
  explanation: string
}

export type DiagramId =
  | 'parabola'
  | 'sine-triangle'
  | 'elevation'
  | 'circuit-series'
  | 'circuit-parallel'
  | 'forces-falling'
  | 'velocity-time'
  | 'circle-centre'
  | 'logic-gates'
  | 'electrolysis'
  | 'wave'
  | 'cylinder'

/** Structured academic content, shared by the tutor and the resource library. */
export type Block =
  | { type: 'p'; text: string }
  | { type: 'h'; text: string }
  | { type: 'list'; items: string[]; ordered?: boolean }
  | { type: 'math'; tex: string }
  | { type: 'steps'; items: { title: string; text?: string; tex?: string }[] }
  | { type: 'table'; head: string[]; rows: string[][]; caption?: string }
  | { type: 'definition'; term: string; text: string }
  | { type: 'example'; title: string; text: string; tex?: string }
  | { type: 'code'; language: string; code: string }
  | { type: 'diagram'; id: DiagramId; caption: string }
  | { type: 'command-word'; word: string; meaning: string; use: string }
  | { type: 'exam-answer'; question: string; lines: { text: string; code?: MarkCode }[] }
  | { type: 'marking'; points: { code: MarkCode; text: string }[] }
  | { type: 'warning'; title: string; text: string }

// ---------------------------------------------------------------- Past papers

export type Session = 'may-june' | 'oct-nov' | 'specimen'
export type DocType = 'qp' | 'ms' | 'er'

export interface PaperPart {
  label: string
  text: string
  lines: number
  points: MarkingPoint[]
  answer: string
}

export interface PaperQuestion {
  number: number
  topicId: string
  stem: string
  diagram?: DiagramId
  parts: PaperPart[]
  examinerNote: string
  /** Start a new printed page before this question. */
  breakBefore?: boolean
}

export interface PaperSet {
  id: string
  subjectId: string
  year: number
  session: Session
  paper: number
  variant: number
  title: string
  duration: string
  totalMarks: number
  /** Only sets with sample content have questions; others are index entries. */
  questions?: PaperQuestion[]
  docTypes: DocType[]
}

// ---------------------------------------------------------------- Resources

export type ResourceKind =
  | 'notes'
  | 'revision-sheet'
  | 'explanation'
  | 'formulae'
  | 'definitions'
  | 'exam-guidance'

export interface Resource {
  id: string
  kind: ResourceKind
  content: ContentKey | 'general'
  topicId?: string
  title: string
  summary: string
  minutes: number
  blocks: Block[]
}

// ---------------------------------------------------------------- Tutor

export interface Lesson {
  id: string
  content: ContentKey | 'general'
  topicId?: string
  title: string
  prompt: string
  keywords: string[]
  blocks: Block[]
  sources: { label: string; detail: string; resourceId?: string }[]
  followUps: string[]
}

export interface Attachment {
  name: string
  size: number
  kind: 'pdf' | 'image'
}

export interface TutorMessage {
  id: string
  role: 'student' | 'tutor'
  text?: string
  lessonId?: string
  attachments?: Attachment[]
  createdAt: string
}

export interface TutorThread {
  id: string
  title: string
  subjectId: string
  topicId: string
  createdAt: string
  updatedAt: string
  messages: TutorMessage[]
}

// ---------------------------------------------------------------- Student

export interface Profile {
  firstName: string
  lastName: string
  email: string
  school: string
  level: Level
  examSeries: string
}

export interface EnrolledSubject {
  subjectId: string
  targetGrade: string
}

export type Appearance = 'light' | 'dark' | 'system'

export interface Preferences {
  appearance: Appearance
  largeReading: boolean
  reduceMotion: boolean
  dailyMinutes: number
  studyDays: number[]
  studyTime: 'morning' | 'afternoon' | 'evening'
  showTimer: boolean
  selfMarking: boolean
  notifyStudy: boolean
  notifyExams: boolean
  notifyInsights: boolean
  keepTutorHistory: boolean
}

export interface TopicStat {
  /** 0..1, how much of the topic material has been worked through. */
  coverage: number
  earned: number
  available: number
  /** Change in percentage points over the last four weeks. */
  trend: number
  lastStudied: string | null
}

export interface DayActivity {
  minutes: number
  questions: number
  earned: number
  available: number
  topics: string[]
}

export type SessionKind = 'revise' | 'practice' | 'paper'

export interface StudySession {
  id: string
  subjectId: string
  topicId: string
  date: string
  start: string
  minutes: number
  kind: SessionKind
  note: string
  done: boolean
  /** Where the study time was logged, so ticking can be undone exactly. */
  credit?: { date: string; coverage: number }
}

export interface RevisionTarget {
  id: string
  subjectId: string
  topicId: string
  by: string
}

export interface PracticeItem {
  questionId: string
  answer: string
  /** One flag per marking point; null until submitted. */
  awarded: boolean[] | null
  flagged: boolean
  seconds: number
}

export interface PracticeSession {
  id: string
  subjectId: string
  startedAt: string
  finishedAt: string | null
  index: number
  items: PracticeItem[]
}

export interface ReportPart {
  questionNumber: number
  label: string
  answer: string
  awarded: boolean[]
  feedback: string
  /** A worked version of the answer, where marks were lost. */
  improved?: string
}

export interface PaperReport {
  id: string
  createdAt: string
  paperSetId: string
  source: 'sample-script' | 'upload'
  files: string[]
  parts: ReportPart[]
}

export interface PaperLogEntry {
  date: string
  subjectId: string
  label: string
  earned: number
  available: number
}

export interface SkillStat {
  earned: number
  available: number
}

export interface AppState {
  version: number
  onboarded: boolean
  isDemo: boolean
  profile: Profile
  preferences: Preferences
  subjects: EnrolledSubject[]
  topicStats: Record<string, TopicStat>
  skillStats: Record<Skill, SkillStat>
  activity: Record<string, DayActivity>
  sessions: StudySession[]
  targets: RevisionTarget[]
  practice: PracticeSession | null
  history: PracticeSession[]
  reports: PaperReport[]
  paperLog: PaperLogEntry[]
  threads: TutorThread[]
  savedResources: string[]
  readNotifications: string[]
}
