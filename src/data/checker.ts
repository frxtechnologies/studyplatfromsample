import type { ReportPart } from '@/types'

/**
 * A sample candidate script for 4024/22 and the sample assessment of it.
 * `awarded` lines up with the marking points of each part.
 */
const r = (
  questionNumber: number,
  label: string,
  answer: string,
  marks: string,
  feedback: string,
  improved?: string,
): ReportPart => ({
  questionNumber,
  label,
  answer,
  awarded: marks.split('').map((c) => c === '1'),
  feedback,
  improved,
})

export const SAMPLE_SCRIPT: ReportPart[] = [
  r(1, 'a', '412 − 320 = 92\n92 ÷ 412 × 100 = 22.3%', '00',
    'You found the profit correctly but divided it by the selling price. Percentage profit is always measured against what the shop paid, 320.',
    'Profit = 412 − 320 = 92\nPercentage profit = 92 ÷ 320 × 100 = 28.75%'),
  r(1, 'b', '412 × 0.85 = 350.2\n= $350.20', '11',
    'Correct, and written to 2 decimal places as money should be.'),
  r(2, 'a', '(x + 5)(x − 2)', '11', 'Correct factorisation.'),
  r(2, 'b', 'x = −5 or x = 2', '1', 'Correct, and taken straight from your factors as “hence” asks.'),
  r(2, 'c', 'x = (7 ± √(49 − 32)) ÷ 4\nx = 2.8 or x = 0.7', '100',
    'Your method is right. The question asked for 2 decimal places and you gave 1, which lost both accuracy marks.',
    'x = (7 ± √17) ÷ 4\nx = 2.78 or x = 0.72 (2 decimal places)'),
  r(3, 'a', 'g(−3) = 9 + 2 = 11', '1', 'Correct.'),
  r(3, 'b', 'y = 4x − 3\nx = (y + 3) ÷ 4\nf⁻¹(x) = (x + 3)/4', '11', 'Correct and clearly set out.'),
  r(3, 'c', 'gf(x) = (4x − 3)² + 2\n= 16x² − 9 + 2\n= 16x² − 7', '10',
    'The composite was formed correctly. Expanding (4x − 3)² gives three terms: 16x² − 24x + 9. The middle term is missing.',
    'gf(x) = (4x − 3)² + 2\n= 16x² − 24x + 9 + 2\n= 16x² − 24x + 11'),
  r(4, '', '5 × 14 = 70\n70 − 57 = 13', '11', 'Correct.'),
  r(5, 'a', 'BC² = 8² + 11² − 2×8×11×cos52\nBC² = 76.6\nBC = 8.75 cm', '111', 'A model answer: formula, value of BC², then the root.'),
  r(5, 'b', 'Area = ½ × 8 × 11 × cos 52\n= 27.1 cm²', '00',
    'The area of a triangle from two sides and the included angle uses sine: ½ab sin C.',
    'Area = ½ × 8 × 11 × sin 52°\n= 34.7 cm²'),
  r(5, 'c', 'sin B ÷ 11 = sin 52 ÷ 8.75\nsin B = 0.991\nB = 82.3°', '110',
    'Both method marks earned. Using the rounded 8.75 and then rounding sin B to 0.991 moved the angle outside the accepted range.',
    'sin B = 11 × sin 52° ÷ 8.7546… (full value of BC)\nsin B = 0.9901…\nB = 81.9°'),
  r(6, 'a', '5/8', '1', 'Correct.'),
  r(6, 'b', '5/8 × 4/7 + 3/8 × 2/7\n= 20/56 + 6/56 = 26/56', '111', 'Full marks. 26/56 is accepted, though 13/28 is tidier.'),
  r(6, 'c', 'P(one blue) = 5/8 × 3/7\n= 15/56', '00',
    '“At least one blue” includes blue-then-red, red-then-blue and blue-then-blue. The quickest route is 1 − P(both red).',
    'P(at least one blue) = 1 − P(both red)\n= 1 − 5/8 × 4/7\n= 36/56 = 9/14'),
  r(7, 'a', '62°\nangle at the centre is double the angle at the edge', '11', 'Correct value with an acceptable reason.'),
  r(7, 'b', '(180 − 124) ÷ 2 = 28°', '11', 'Correct.'),
  r(8, 'a', 'π × 3.5² × 12 = 461.8 cm³', '11', 'Correct.'),
  r(8, 'b', '2 × π × 3.5 × 12 = 263.9 cm²', '100',
    'This is the curved surface only. A closed cylinder also has two circular ends, 2πr².',
    'Total = 2πrh + 2πr²\n= 2π(3.5)(12) + 2π(3.5)²\n= 263.9 + 77.0 = 341 cm²'),
  r(9, 'a', '23', '1', 'Correct.'),
  r(9, 'b', '4n + 3', '11', 'Correct.'),
  r(9, 'c', 'No, it is not in the sequence.', '00',
    'The conclusion is right but there is no evidence. Solve 4n + 3 = 202 and say that n = 49.75 is not a whole number.',
    '4n + 3 = 202, so n = 49.75\nn must be a whole number, so 202 is not a term of the sequence.'),
]

export interface Pattern {
  title: string
  detail: string
  questions: string
  topicId: string
}

export const SAMPLE_PATTERNS: Pattern[] = [
  {
    title: 'Rounding too early, or to the wrong accuracy',
    detail: 'Keep full calculator values until the last line and read the accuracy the question asks for.',
    questions: 'Q2(c), Q5(c)',
    topicId: 'maths.quadratics',
  },
  {
    title: 'Stopping before the method is complete',
    detail: '“Total” and “at least” change what has to be included.',
    questions: 'Q6(c), Q8(b)',
    topicId: 'maths.probability',
  },
  {
    title: 'Choosing the wrong ratio or base',
    detail: 'Check which side or price the formula is measured from before substituting.',
    questions: 'Q1(a), Q5(b)',
    topicId: 'maths.trigonometry',
  },
  {
    title: 'Conclusions without evidence',
    detail: '“Explain” needs the working that proves your answer.',
    questions: 'Q9(c)',
    topicId: 'maths.sequences',
  },
]
