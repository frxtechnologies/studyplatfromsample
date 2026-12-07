import type { Level, Subject } from '@/types'

export const LEVELS: { id: Level; label: string; short: string; note: string }[] = [
  { id: 'o-level', label: 'Cambridge O Level', short: 'O Level', note: 'Typically ages 14–16' },
  { id: 'igcse', label: 'Cambridge IGCSE', short: 'IGCSE', note: 'Typically ages 14–16' },
  { id: 'as-level', label: 'Cambridge AS Level', short: 'AS Level', note: 'First year after O Level or IGCSE' },
  { id: 'a-level', label: 'Cambridge A Level', short: 'A Level', note: 'The full advanced qualification' },
]

export const levelLabel = (level: Level) => LEVELS.find((l) => l.id === level)!.short

const s = (
  id: string,
  name: string,
  code: string,
  level: Level,
  content: Subject['content'] = null,
): Subject => ({ id, name, code, level, content })

/** Real Cambridge syllabus codes. `content` marks where sample material exists. */
export const SUBJECTS: Subject[] = [
  s('maths-4024', 'Mathematics', '4024', 'o-level', 'maths'),
  s('physics-5054', 'Physics', '5054', 'o-level', 'physics'),
  s('chemistry-5070', 'Chemistry', '5070', 'o-level', 'chemistry'),
  s('cs-2210', 'Computer Science', '2210', 'o-level', 'cs'),
  s('english-1123', 'English Language', '1123', 'o-level', 'english'),
  s('biology-5090', 'Biology', '5090', 'o-level'),
  s('addmaths-4037', 'Additional Mathematics', '4037', 'o-level'),
  s('pakstudies-2059', 'Pakistan Studies', '2059', 'o-level'),
  s('economics-2281', 'Economics', '2281', 'o-level'),
  s('accounting-7707', 'Accounting', '7707', 'o-level'),
  s('business-7115', 'Business Studies', '7115', 'o-level'),

  s('maths-0580', 'Mathematics', '0580', 'igcse', 'maths'),
  s('physics-0625', 'Physics', '0625', 'igcse', 'physics'),
  s('chemistry-0620', 'Chemistry', '0620', 'igcse', 'chemistry'),
  s('cs-0478', 'Computer Science', '0478', 'igcse', 'cs'),
  s('english-0500', 'First Language English', '0500', 'igcse', 'english'),
  s('biology-0610', 'Biology', '0610', 'igcse'),
  s('economics-0455', 'Economics', '0455', 'igcse'),

  s('maths-9709-as', 'Mathematics', '9709', 'as-level'),
  s('physics-9702-as', 'Physics', '9702', 'as-level'),
  s('chemistry-9701-as', 'Chemistry', '9701', 'as-level'),
  s('cs-9618-as', 'Computer Science', '9618', 'as-level'),
  s('economics-9708-as', 'Economics', '9708', 'as-level'),

  s('maths-9709', 'Mathematics', '9709', 'a-level'),
  s('physics-9702', 'Physics', '9702', 'a-level'),
  s('chemistry-9701', 'Chemistry', '9701', 'a-level'),
  s('biology-9700', 'Biology', '9700', 'a-level'),
  s('cs-9618', 'Computer Science', '9618', 'a-level'),
  s('economics-9708', 'Economics', '9708', 'a-level'),
]

export const gradesFor = (level: Level) => (level === 'as-level' ? ['a', 'b', 'c', 'd', 'e'] : ['A*', 'A', 'B', 'C', 'D', 'E'])
export const defaultGradeFor = (level: Level) => (level === 'as-level' ? 'a' : 'A')

export const subjectById = (id: string) => SUBJECTS.find((x) => x.id === id)

export const BOARDS = [
  { id: 'cambridge', label: 'Cambridge International', available: true },
  { id: 'edexcel', label: 'Pearson Edexcel', available: false },
  { id: 'ib', label: 'International Baccalaureate', available: false },
]
