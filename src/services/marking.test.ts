import { describe, expect, it } from 'vitest'
import { QUESTIONS, questionById } from '@/data/questions'
import { markAnswer } from './marking'

/** A realistic full-mark answer, typed the way a student would, per question. */
const FULL: Record<string, string> = {
  'ma-01': '(x - 2)(x - 3) = 0\nx = 2 or x = 3',
  'ma-02': 'x = (-5 ± √73)/6\nx = 0.59 or x = -2.26',
  'ma-03': 'x² - 6x + 5 = (x - 3)² - 4\nminimum point (3, -4)',
  'ma-05': 'h = 6 sin 68 = 5.56 m',
  'ma-06': 'height = 40 tan 32° = 25.0 m',
  'ma-07': 'BC² = 8² + 11² - 2×8×11×cos 52°\nBC² = 76.6\nBC = 8.75 cm',
  'ma-09': 'f(4) = 3×4 - 5 = 7',
  'ma-10': 'y = (2x+3)/5\n5y = 2x + 3\nf⁻¹(x) = (5x - 3)/2',
  'ma-11': '(2x - 3)² + 1 = 10\n2x - 3 = ±3\nx = 0 or x = 3',
  'ma-12': '85 × 0.82 = $69.70',
  'ma-13': '216 ÷ 1.2 = $180',
  'ma-14': '4.7 × 10⁻⁵',
  'ma-15': '5/8 × 4/7 + 3/8 × 2/7 = 20/56 + 6/56 = 26/56 = 13/28',
  'ma-17': '62° because the angle at the centre is twice the angle at the circumference',
  'ma-18': '4n + 3',
  'ma-19': 'π × 3.5² × 12 = 462 cm³',
  'ma-20': '5 × 14 = 70\n70 - 57 = 13',
  'ma-21': '3xy(2x - 5y)',
  'ma-23': '-2x < 8, so x > -4',
  'ph-01': '(11 - 3)/4 = 2.0 m/s²',
  'ph-02': 'area under graph\n½×20×15 = 150\n40×15 = 600\n½×10×15 = 75\ntotal = 825 m',
  'ph-03':
    'At first weight is the larger force so the skydiver accelerates. As speed increases, air resistance increases. The resultant force gets smaller. When air resistance equals weight the velocity is constant.',
  'ph-05': 'R = V/I = 9.0/0.60 = 15 Ω',
  'ph-06': 'I1 = 6/4 = 1.5 A, I2 = 6/12 = 0.50 A\ntotal = 1.5 + 0.50 = 2.0 A',
  'ph-07': 'I = P/V = 2200/230 = 9.6 A',
  'ph-08': 'v = fλ = 2.5 × 0.40 = 1.0 m/s',
  'ph-09': 'Metal is a better conductor, so heat leaves your hand faster. Metals have free electrons.',
  'ph-10': '24/6 = 4 half-lives, so activity = 50 Bq',
  'ph-12': 'p = F/A = 360/0.45 = 800 Pa',
  'ch-01': 'Mr = 44\nmoles = 11/44 = 0.25 mol',
  'ch-02': 'moles of Mg = 4.8/24 = 0.2\n1:1 ratio so 0.2 mol H2\nvolume = 0.2 × 24 = 4.8 dm³',
  'ch-03': '25/1000 × 0.100 = 0.0025 mol',
  'ch-04': 'It is made of ions. In the solid they are held in a lattice. When molten the ions are free to move and carry charge.',
  'ch-06': 'Add excess copper oxide to warm acid, filter, heat to crystallisation point and cool, then dry between filter paper.',
  'ch-07': 'Lead at the cathode and bromine at the anode.',
  'ch-08': 'Particles move faster so collisions are more frequent and more have the activation energy.',
  'ch-10': '13 electrons and 14 neutrons',
  'ch-12': 'bonds broken = 1370\nbonds made = 1856\nenergy change = -486 kJ/mol',
  'cs-01': '10011101',
  'cs-02': 'BE',
  'cs-04': 'X = (A AND B) OR C',
  'cs-06': 'Compare adjacent values and swap them if they are in the wrong order. Repeat until no swaps are made.',
  'cs-07': '30',
  'cs-08': 'SELECT Title FROM Books WHERE Year > 2015;',
  'cs-09': 'The PC holds the address of the next instruction. This is copied to the MAR. The PC is then incremented.',
  'cs-11': '800 × 600 × 24 = 11520000 bits\n11520000 / 8 / 1024 = 1406.25 KiB',
  'cs-12': 'Even parity is agreed. A parity bit is added so the number of 1s is even. The receiver checks and if it is wrong there is an error.',
  'en-01': 'It personifies the house, as if it is hiding and waiting.',
}

const WRONG: [id: string, answer: string][] = [
  ['ma-01', 'x = -2 or x = -3'],
  ['ma-05', '6 cos 68 = 2.25 m'],
  ['ma-12', '85 - 18 = 67'],
  ['ph-01', '11/4 = 2.75'],
  ['ph-05', '9 × 0.6 = 5.4'],
  ['ma-23', 'x < -4'],
  ['cs-01', '10111001'],
]

describe('markAnswer', () => {
  const typed = QUESTIONS.filter((q) => q.type !== 'multiple-choice')

  it('has a full-mark example for every typed question', () => {
    expect(typed.map((q) => q.id).filter((id) => !FULL[id])).toEqual([])
  })

  it.each(typed.map((q) => [q.id, q] as const))('%s awards every mark to a full answer', (id, question) => {
    expect(markAnswer(question, FULL[id] ?? '')).toEqual(question.points.map(() => true))
  })

  it.each(WRONG)('%s gives nothing for a wrong answer', (id, answer) => {
    expect(markAnswer(questionById(id)!, answer).filter(Boolean)).toHaveLength(0)
  })

  it('gives nothing for a blank answer', () => {
    for (const q of typed) expect(markAnswer(q, '   ').some(Boolean)).toBe(false)
  })

  it('marks multiple choice by the chosen letter', () => {
    for (const q of QUESTIONS.filter((x) => x.type === 'multiple-choice')) {
      expect(markAnswer(q, q.correct!)).toEqual([true])
      expect(markAnswer(q, q.correct === 'A' ? 'B' : 'A')).toEqual([false])
    }
  })
})
