import { MATHS_QUESTIONS } from './maths'
import { CHEMISTRY_QUESTIONS, PHYSICS_QUESTIONS } from './science'
import { CS_QUESTIONS, ENGLISH_QUESTIONS } from './more'

/** Original questions written for this prototype. None are Cambridge questions. */
export const QUESTIONS = [
  ...MATHS_QUESTIONS,
  ...PHYSICS_QUESTIONS,
  ...CHEMISTRY_QUESTIONS,
  ...CS_QUESTIONS,
  ...ENGLISH_QUESTIONS,
]

const index = new Map(QUESTIONS.map((q) => [q.id, q]))
export const questionById = (id: string) => index.get(id)
