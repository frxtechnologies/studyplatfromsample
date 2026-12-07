/**
 * Prototype marking: phrase and value matching against each marking point.
 * It is deliberately transparent, students can correct it, and a real marking
 * service can replace `markAnswer` without touching the interface.
 */
import type { Question } from '@/types'

const SUPER: Record<string, string> = {
  '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4',
  '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-',
}

export function normalise(input: string) {
  return input
    .toLowerCase()
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (run) => '^' + [...run].map((c) => SUPER[c]).join(''))
    .replace(/[−–—]/g, '-')
    .replace(/[×·]/g, '*')
    .replace(/÷/g, '/')
    .replace(/√/g, 'sqrt')
    .replace(/π/g, 'pi')
    .replace(/≤/g, '<=')
    .replace(/≥/g, '>=')
    .replace(/[’‘]/g, "'")
    .replace(/°/g, '')
    .replace(/(\d)[, ](?=\d{3}(?!\d))/g, '$1')
    .replace(/\s+/g, ' ')
    .replace(/ ?([=+\-*/^()<>±,]) ?/g, '$1')
    .trim()
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** The final number written, ignoring units such as dm³ and "2 d.p." notes. */
function lastNumber(text: string): number | null {
  const cleaned = text
    .replace(/(\d) ?(d\.?p\.?|s\.?f\.?|decimal places?|significant figures?)/g, '')
    .replace(/(mm|cm|dm|km|m|s)\^?-?[123](?![\d.])/g, '$1')
    .replace(/r\.?t\.?p\.?/g, '')
  const found = cleaned.match(/-?\d+(\.\d+)?/g)
  return found ? Number(found[found.length - 1]) : null
}

function matches(text: string, rawPhrase: string): boolean {
  if (rawPhrase.startsWith('last:')) {
    const n = lastNumber(text)
    return n !== null && Math.abs(Math.abs(n) - Math.abs(Number(rawPhrase.slice(5)))) < 1e-9 &&
      Math.sign(n) === Math.sign(Number(rawPhrase.slice(5)))
  }
  if (rawPhrase.startsWith('word:')) {
    return new RegExp(`(^|[^a-z0-9])${escape(rawPhrase.slice(5))}($|[^a-z0-9])`).test(text)
  }

  const phrase = normalise(rawPhrase)

  // A bare number must stand on its own, not be a power, coefficient or digit run.
  if (/^-?\d+(\.\d+)?$/.test(phrase)) {
    const before = phrase.startsWith('-') ? '(^|[^0-9.^])' : '(^|[^0-9.^\\-])'
    return new RegExp(`${before}${escape(phrase)}(?![0-9x()^]|\\.\\d)`).test(text)
  }

  // Words match from the start of a word, so stems like "increas" work.
  if (/^[a-z][a-z' ]*$/.test(phrase)) {
    return new RegExp(`(^|[^a-z])${escape(phrase)}`).test(text)
  }

  // Expressions: compare without spaces, guarding the numeric ends.
  const compact = text.replace(/ /g, '')
  const needle = phrase.replace(/ /g, '')
  const head = /^\d/.test(needle) ? '(^|[^0-9.])' : ''
  const tail = /\d$/.test(needle) ? '(?!\\d|\\.\\d)' : ''
  return new RegExp(`${head}${escape(needle)}${tail}`).test(compact)
}

/** Returns one flag per marking point. */
export function markAnswer(question: Question, answer: string): boolean[] {
  if (question.type === 'multiple-choice') return [answer === question.correct]

  const text = normalise(answer)
  if (!text) return question.points.map(() => false)

  const awarded = question.points.map((p) =>
    (p.accept ?? []).every((group) => group.some((phrase) => matches(text, phrase))),
  )

  // As in most mathematics schemes, a correct final answer implies the method.
  if (question.type === 'short') {
    const accuracy = question.points.map((p, i) => (p.code === 'A1' ? awarded[i] : null)).filter((x) => x !== null)
    if (accuracy.length && accuracy.every(Boolean)) return question.points.map(() => true)
  }
  return awarded
}

export type Verdict = 'correct' | 'partial' | 'incorrect'

export function verdict(awarded: boolean[]): Verdict {
  const got = awarded.filter(Boolean).length
  if (got === awarded.length) return 'correct'
  return got === 0 ? 'incorrect' : 'partial'
}

export const VERDICT_LABEL: Record<Verdict, string> = {
  correct: 'Correct',
  partial: 'Partially correct',
  incorrect: 'Incorrect',
}
