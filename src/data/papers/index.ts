import type { DocType, PaperSet, Session } from '@/types'
import {
  CHEMISTRY_P22,
  CS_P12,
  MATHS_P12,
  MATHS_P22,
  MATHS_SPECIMEN,
  PHYSICS_P22,
} from './samples'

export const SESSION_LABEL: Record<Session, string> = {
  'may-june': 'May/June',
  'oct-nov': 'Oct/Nov',
  specimen: 'Specimen',
}

export const DOC_LABEL: Record<DocType, string> = {
  qp: 'Question paper',
  ms: 'Marking scheme',
  er: 'Examiner report',
}

export const DOC_SHORT: Record<DocType, string> = { qp: 'Paper', ms: 'Mark scheme', er: 'Report' }

const PAPER_TITLES: Record<string, Record<number, string>> = {
  'maths-4024': { 1: 'Short answers, non-calculator', 2: 'Structured questions, calculator' },
  'physics-5054': { 1: 'Multiple choice', 2: 'Theory' },
  'chemistry-5070': { 1: 'Multiple choice', 2: 'Theory' },
  'cs-2210': { 1: 'Computer systems', 2: 'Algorithms, programming and logic' },
}

const code = (subjectId: string) => subjectId.split('-')[1]

export const paperNumber = (p: PaperSet) =>
  p.session === 'specimen' ? `0${p.paper}` : `${p.paper}${p.variant}`

export const paperRef = (p: PaperSet) => `${code(p.subjectId)}/${paperNumber(p)}`

export const seriesLabel = (p: PaperSet) => `${SESSION_LABEL[p.session]} ${p.year}`

const total = (qs: NonNullable<PaperSet['questions']>) =>
  qs.reduce((n, q) => n + q.parts.reduce((m, part) => m + part.points.length, 0), 0)

function sample(
  subjectId: string,
  year: number,
  session: Session,
  paper: number,
  variant: number,
  duration: string,
  questions: NonNullable<PaperSet['questions']>,
  docTypes: DocType[] = ['qp', 'ms', 'er'],
): PaperSet {
  const set: PaperSet = {
    id: `${code(subjectId)}-${session === 'may-june' ? 's' : session === 'oct-nov' ? 'w' : 'sp'}${String(year).slice(2)}-${paper}${variant}`,
    subjectId,
    year,
    session,
    paper,
    variant,
    title: PAPER_TITLES[subjectId][paper],
    duration,
    totalMarks: total(questions),
    questions,
    docTypes,
  }
  return set
}

const SAMPLES: PaperSet[] = [
  sample('maths-4024', 2024, 'may-june', 2, 2, '1 hour 15 minutes', MATHS_P22),
  sample('maths-4024', 2024, 'may-june', 1, 2, '40 minutes', MATHS_P12),
  sample('physics-5054', 2024, 'may-june', 2, 2, '45 minutes', PHYSICS_P22),
  sample('chemistry-5070', 2024, 'may-june', 2, 2, '40 minutes', CHEMISTRY_P22),
  sample('cs-2210', 2024, 'may-june', 1, 2, '40 minutes', CS_P12),
  sample('maths-4024', 2025, 'specimen', 2, 0, '20 minutes', MATHS_SPECIMEN, ['qp', 'ms']),
]

/**
 * Index-only entries show how a full library is organised. They carry no
 * document, and the interface offers no view or download for them.
 */
function indexEntries(): PaperSet[] {
  const series: [number, Session][] = [
    [2025, 'may-june'],
    [2024, 'oct-nov'],
    [2024, 'may-june'],
    [2023, 'oct-nov'],
    [2023, 'may-june'],
  ]
  const out: PaperSet[] = []
  for (const subjectId of Object.keys(PAPER_TITLES)) {
    for (const [year, session] of series) {
      for (const paper of [1, 2]) {
        for (const variant of [1, 2]) {
          const id = `${code(subjectId)}-${session === 'may-june' ? 's' : 'w'}${String(year).slice(2)}-${paper}${variant}`
          if (SAMPLES.some((s) => s.id === id)) continue
          out.push({
            id,
            subjectId,
            year,
            session,
            paper,
            variant,
            title: PAPER_TITLES[subjectId][paper],
            duration: '',
            totalMarks: 0,
            docTypes: ['qp', 'ms', 'er'],
          })
        }
      }
    }
  }
  return out
}

export const PAPERS: PaperSet[] = [...SAMPLES, ...indexEntries()]
export const SAMPLE_PAPERS = SAMPLES

export const paperById = (id: string) => PAPERS.find((p) => p.id === id)

export const pdfPath = (paperId: string, doc: DocType) => `/papers/${paperId}-${doc}.pdf`

/** The sample paper used by the Paper Checker walkthrough. */
export const CHECKER_PAPER_ID = '4024-s24-22'
