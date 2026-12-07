// Sample papers written by Parhai for this prototype. They are NOT Cambridge
// papers, marking schemes or examiner reports, and every view says so.
import type { PaperPart, PaperQuestion } from '@/types'
import { A1, B1, M1 } from '@/data/questions/helpers'

const t = String.raw

const part = (
  label: string,
  text: string,
  lines: number,
  answer: string,
  ...points: PaperPart['points']
): PaperPart => ({ label, text, lines, answer, points })

export const MATHS_P22: PaperQuestion[] = [
  {
    number: 1,
    topicId: 'maths.fractions',
    stem: t`A shop buys a television for \$320 and sells it for \$412.`,
    parts: [
      part('a', 'Calculate the percentage profit.', 4, '28.75%',
        M1('(412 − 320) ÷ 320 × 100'), A1('28.75%')),
      part('b', t`In a sale, the selling price of \$412 is reduced by 15%. Calculate the sale price.`, 4, t`\$350.20`,
        M1('412 × 0.85, or equivalent'), A1('350.20')),
    ],
    examinerNote: 'Percentage profit is measured against the cost price. A frequent error was dividing the profit by the selling price. Part (b) was answered well.',
  },
  {
    number: 2,
    topicId: 'maths.quadratics',
    stem: 'Quadratics.',
    parts: [
      part('a', t`Factorise $x^2 + 3x - 10$.`, 3, t`$(x + 5)(x - 2)$`,
        M1('Two brackets whose constants have product −10'), A1('(x + 5)(x − 2)')),
      part('b', t`Hence solve $x^2 + 3x - 10 = 0$.`, 2, t`$x = -5$ or $x = 2$`,
        B1('x = −5 and x = 2, following part (a)')),
      part('c', t`Solve $2x^2 - 7x + 4 = 0$, giving your answers correct to 2 decimal places. Show your working.`, 6, t`$x = 2.78$ or $x = 0.72$`,
        M1('Correct substitution into the quadratic formula'), A1('2.78'), A1('0.72')),
    ],
    examinerNote: '“Hence” directs candidates to use the factors already found. In (c) many gave answers to 1 decimal place and so lost both accuracy marks.',
  },
  {
    number: 3,
    topicId: 'maths.functions',
    breakBefore: true,
    stem: t`$f(x) = 4x - 3$ and $g(x) = x^2 + 2$.`,
    parts: [
      part('a', t`Find $g(-3)$.`, 2, '11', B1('11')),
      part('b', t`Find $f^{-1}(x)$.`, 4, t`$\dfrac{x + 3}{4}$`,
        M1('A correct first rearrangement'), A1('(x + 3) ÷ 4')),
      part('c', t`Find $gf(x)$, giving your answer in its simplest form.`, 5, t`$16x^2 - 24x + 11$`,
        M1('(4x − 3)² + 2'), A1('16x² − 24x + 11')),
    ],
    examinerNote: 'The most common loss was expanding (4x − 3)² as 16x² − 9, omitting the middle term.',
  },
  {
    number: 4,
    topicId: 'maths.averages',
    stem: 'The mean of five numbers is 14. Four of the numbers are 9, 12, 15 and 21.',
    parts: [part('', 'Find the fifth number.', 4, '13', M1('5 × 14 = 70'), A1('13'))],
    examinerNote: 'Answered well by most candidates.',
  },
  {
    number: 5,
    topicId: 'maths.trigonometry',
    breakBefore: true,
    stem: 'In triangle ABC, AB = 8 cm, AC = 11 cm and angle BAC = 52°.',
    diagram: 'sine-triangle',
    parts: [
      part('a', 'Calculate BC.', 6, '8.75 cm',
        M1('Cosine rule with cos 52°'), A1('BC² = 76.6'), A1('8.75')),
      part('b', 'Calculate the area of triangle ABC.', 4, t`$34.7\text{ cm}^2$`,
        M1('½ × 8 × 11 × sin 52°'), A1('34.7')),
      part('c', 'Calculate angle ABC.', 6, '81.9°',
        M1('Sine rule connecting angle B with 11 and BC'), M1('sin B = 0.990…'), A1('81.9° (81.8 to 82.0)')),
    ],
    examinerNote: 'Candidates who kept the full calculator value of BC were accurate in (c). Those who rounded to 3 significant figures part-way through often finished outside the accepted range. In (b), cos was sometimes used in place of sin.',
  },
  {
    number: 6,
    topicId: 'maths.probability',
    breakBefore: true,
    stem: 'A bag contains 5 red counters and 3 blue counters. Two counters are taken at random, without replacement.',
    parts: [
      part('a', 'Write down the probability that the first counter is red.', 2, t`$\frac{5}{8}$`, B1('5/8')),
      part('b', 'Calculate the probability that both counters are the same colour.', 5, t`$\frac{13}{28}$`,
        M1('5/8 × 4/7'), M1('+ 3/8 × 2/7'), A1('13/28 oe')),
      part('c', 'Calculate the probability that at least one counter is blue.', 4, t`$\frac{9}{14}$`,
        M1('1 − P(both red), or the sum of three cases'), A1('9/14 oe')),
    ],
    examinerNote: 'In (c), “at least one” was often read as “exactly one”. Working from 1 − P(both red) is the shortest route.',
  },
  {
    number: 7,
    topicId: 'maths.circle-theorems',
    stem: 'O is the centre of the circle. A, B and C are points on the circumference. Angle AOB = 124°.',
    diagram: 'circle-centre',
    parts: [
      part('a', 'Find angle ACB. Give a reason for your answer.', 3, '62°, angle at centre is twice angle at circumference',
        B1('62°'), B1('Angle at centre is twice angle at circumference')),
      part('b', 'Find angle OAB.', 3, '28°',
        M1('Uses OA = OB, so the triangle is isosceles'), A1('28°')),
    ],
    examinerNote: 'Reasons must quote the property. “Circle theorem” alone did not earn the mark.',
  },
  {
    number: 8,
    topicId: 'maths.mensuration',
    breakBefore: true,
    stem: 'A closed cylinder has radius 3.5 cm and height 12 cm.',
    diagram: 'cylinder',
    parts: [
      part('a', 'Calculate the volume of the cylinder.', 4, t`$462\text{ cm}^3$`,
        M1('π × 3.5² × 12'), A1('462')),
      part('b', 'Calculate the total surface area of the cylinder.', 6, t`$341\text{ cm}^2$`,
        M1('2 × π × 3.5 × 12'), M1('Adds 2 × π × 3.5²'), A1('341')),
    ],
    examinerNote: '“Total” surface area includes both circular ends, which many candidates left out.',
  },
  {
    number: 9,
    topicId: 'maths.sequences',
    stem: 'The first four terms of a sequence are 7, 11, 15, 19.',
    parts: [
      part('a', 'Write down the next term.', 1, '23', B1('23')),
      part('b', 'Find an expression for the nth term.', 3, t`$4n + 3$`, M1('4n seen'), A1('4n + 3')),
      part('c', 'Explain whether 202 is a term of this sequence.', 3, 'No: 4n + 3 = 202 gives n = 49.75, which is not a whole number.',
        M1('Sets 4n + 3 = 202, or notes that every term is odd'), A1('“No”, supported by the reason')),
    ],
    examinerNote: 'A bare “no” scored nothing. “Explain” requires the evidence that leads to the conclusion.',
  },
]

export const MATHS_P12: PaperQuestion[] = [
  { number: 1, topicId: 'maths.numbers', stem: t`Work out $7 + 3 \times (8 - 5)^2$.`,
    parts: [part('', '', 3, '34', B1('34'))],
    examinerNote: 'Brackets, then the index, then multiplication, then addition.' },
  { number: 2, topicId: 'maths.fractions', stem: t`Work out $\frac{2}{3} + \frac{1}{5}$.`,
    parts: [part('', '', 3, t`$\frac{13}{15}$`, M1('10/15 + 3/15'), A1('13/15'))],
    examinerNote: 'Most candidates found a common denominator correctly.' },
  { number: 3, topicId: 'maths.standard-form', stem: 'Standard form.',
    parts: [
      part('a', 'Write 86 000 in standard form.', 2, t`$8.6 \times 10^4$`, B1('8.6 × 10⁴')),
      part('b', t`Work out $(3 \times 10^5) \times (4 \times 10^{-2})$, giving your answer in standard form.`, 3, t`$1.2 \times 10^4$`,
        M1('12 × 10³'), A1('1.2 × 10⁴')),
    ],
    examinerNote: 'The unadjusted answer 12 × 10³ was common and is not in standard form.' },
  { number: 4, topicId: 'maths.expressions', stem: 'Algebra.',
    parts: [
      part('a', t`Simplify $5a - 2b + a + 7b$.`, 3, t`$6a + 5b$`, B1('6a'), B1('+5b')),
      part('b', t`Expand and simplify $(x + 4)(x - 7)$.`, 4, t`$x^2 - 3x - 28$`,
        M1('Three of four terms correct'), A1('x² − 3x − 28')),
    ],
    examinerNote: 'Sign errors with −7 accounted for most lost marks.' },
  { number: 5, topicId: 'maths.inequalities', breakBefore: true, stem: t`Solve $5x - 4 \le 2x + 11$.`,
    parts: [part('', '', 4, t`$x \le 5$`, M1('3x ≤ 15'), A1('x ≤ 5'))],
    examinerNote: 'Some replaced the inequality with an equals sign and did not restore it.' },
  { number: 6, topicId: 'maths.angles', stem: 'Each interior angle of a regular polygon is 156°. Find the number of sides.',
    parts: [part('', '', 4, '15', M1('Exterior angle 24°, then 360 ÷ 24'), A1('15'))],
    examinerNote: 'The exterior angle method was the most reliable.' },
  { number: 7, topicId: 'maths.ratio', stem: t`$y$ is directly proportional to $x^2$. When $x = 4$, $y = 48$. Find $y$ when $x = 5$.`,
    parts: [part('', '', 5, '75', M1('y = 3x²'), A1('75'))],
    examinerNote: 'Treating y as proportional to x, rather than x², was the main error.' },
  { number: 8, topicId: 'maths.similarity', breakBefore: true, stem: t`Two similar solids have heights 4 cm and 6 cm. The volume of the smaller solid is $40\text{ cm}^3$. Find the volume of the larger solid.`,
    parts: [part('', '', 6, t`$135\text{ cm}^3$`, M1('40 × (6 ÷ 4)³'), A1('135'))],
    examinerNote: 'The volume scale factor is the cube of the length scale factor.' },
  { number: 9, topicId: 'maths.averages', stem: 'Find the median of 7, 3, 9, 4, 12, 6.',
    parts: [part('', '', 4, '6.5', M1('Orders the data'), A1('6.5'))],
    examinerNote: 'Order the values before looking for the middle.' },
]

export const PHYSICS_P22: PaperQuestion[] = [
  { number: 1, topicId: 'physics.motion', diagram: 'velocity-time',
    stem: 'The speed–time graph shows the motion of a train between two stations.',
    parts: [
      part('a', 'Calculate the acceleration during the first 20 s.', 4, t`$0.75\text{ m/s}^2$`, M1('15 ÷ 20'), A1('0.75 m/s²')),
      part('b', 'Calculate the total distance travelled.', 5, '825 m', M1('Area under the graph'), M1('150 + 600 + 75'), A1('825 m')),
      part('c', 'Calculate the average speed for the journey.', 4, '11.8 m/s', M1('Total distance ÷ 70'), A1('11.8 m/s')),
    ],
    examinerNote: 'Average speed is total distance over total time, not the mean of the speeds.' },
  { number: 2, topicId: 'physics.forces', breakBefore: true, diagram: 'forces-falling',
    stem: 'A skydiver falls from a stationary balloon.',
    parts: [
      part('a', 'Name the two vertical forces acting on the skydiver.', 3, 'Weight and air resistance', B1('Weight'), B1('Air resistance (drag)')),
      part('b', 'Explain why the skydiver reaches a terminal velocity.', 8, 'Air resistance rises with speed until it equals weight; resultant force is then zero.',
        B1('Air resistance increases with speed'), B1('Resultant force decreases'), B1('Forces become equal, so velocity is constant')),
    ],
    examinerNote: 'Strong answers linked speed to air resistance and then to the resultant force.' },
  { number: 3, topicId: 'physics.circuits', breakBefore: true, diagram: 'circuit-parallel',
    stem: 'Two resistors are connected in parallel across a 6.0 V battery.',
    parts: [
      part('a', 'Calculate the current in the 4.0 Ω resistor.', 3, '1.5 A', B1('1.5 A')),
      part('b', 'Calculate the current supplied by the battery.', 4, '2.0 A', M1('1.5 + 0.50'), A1('2.0 A')),
      part('c', 'Calculate the combined resistance of the two resistors.', 4, '3.0 Ω', M1('6.0 ÷ 2.0, or the parallel formula'), A1('3.0 Ω')),
    ],
    examinerNote: 'A combined parallel resistance must be smaller than the smallest resistor, which is a quick check.' },
  { number: 4, topicId: 'physics.waves', breakBefore: true, diagram: 'wave',
    stem: 'A water wave has a wavelength of 0.40 m and a frequency of 2.5 Hz.',
    parts: [
      part('a', 'State what is meant by frequency.', 3, 'The number of complete waves passing a point each second.', B1('Number of waves per second')),
      part('b', 'Calculate the speed of the wave.', 4, '1.0 m/s', M1('2.5 × 0.40'), A1('1.0 m/s')),
    ],
    examinerNote: 'Definitions need “per second” or “in unit time”.' },
  { number: 5, topicId: 'physics.radioactivity', stem: 'A radioactive isotope has a half-life of 6.0 hours.',
    parts: [
      part('a', 'State what is meant by half-life.', 3, 'The time taken for half of the unstable nuclei to decay.', B1('Time taken'), B1('For half of the nuclei to decay')),
      part('b', 'A sample has an activity of 800 Bq. Calculate its activity 24 hours later.', 4, '50 Bq', M1('Four half-lives'), A1('50 Bq')),
    ],
    examinerNote: '“Half the substance disappears” is not accepted: the nuclei change, they do not vanish.' },
]

export const CHEMISTRY_P22: PaperQuestion[] = [
  { number: 1, topicId: 'chemistry.atomic', stem: 'An atom of aluminium has proton number 13 and nucleon number 27.',
    parts: [
      part('a', 'State the number of electrons and neutrons in this atom.', 3, '13 electrons, 14 neutrons', B1('13 electrons'), B1('14 neutrons')),
      part('b', 'Give the electronic configuration of the atom.', 2, '2,8,3', B1('2,8,3')),
    ],
    examinerNote: 'Well answered.' },
  { number: 2, topicId: 'chemistry.electrolysis', diagram: 'electrolysis',
    stem: 'Lead(II) bromide is electrolysed using carbon electrodes.',
    parts: [
      part('a', 'Explain why the lead(II) bromide must be molten.', 4, 'So that its ions are free to move and carry charge.', B1('Ions'), B1('Free to move when molten')),
      part('b', 'Name the product formed at each electrode.', 3, 'Lead at the cathode, bromine at the anode.', B1('Lead at cathode'), B1('Bromine at anode')),
    ],
    examinerNote: 'Answers referring to moving electrons in the electrolyte were not credited.' },
  { number: 3, topicId: 'chemistry.moles', breakBefore: true, stem: 'This question is about carbon dioxide, CO₂. [Ar: C = 12, O = 16]',
    parts: [
      part('a', 'Calculate the relative molecular mass of CO₂.', 2, '44', B1('44')),
      part('b', 'Calculate the number of moles in 11 g of CO₂.', 3, '0.25 mol', M1('11 ÷ 44'), A1('0.25')),
      part('c', 'Calculate the volume of this gas at r.t.p. [One mole occupies 24 dm³]', 3, t`$6.0\text{ dm}^3$`, B1('6.0 dm³')),
    ],
    examinerNote: 'Units were sometimes omitted in (c).' },
  { number: 4, topicId: 'chemistry.rates', stem: 'A student investigates the reaction of marble chips with dilute acid.',
    parts: [
      part('a', 'Explain why the reaction is faster at a higher temperature.', 6, 'Faster particles collide more often and more collisions exceed the activation energy.',
        B1('More kinetic energy'), B1('More frequent collisions'), B1('More collisions with at least the activation energy')),
      part('b', 'State one other way of increasing the rate of this reaction.', 2, 'Use smaller chips, or more concentrated acid.', B1('Any one valid method')),
    ],
    examinerNote: '“More collisions” without reference to time did not score.' },
  { number: 5, topicId: 'chemistry.acids', breakBefore: true, stem: 'Copper(II) sulfate crystals can be made from copper(II) oxide.',
    parts: [
      part('a', 'State the type of oxide that copper(II) oxide is.', 2, 'Basic oxide', B1('Basic')),
      part('b', 'Describe how pure, dry crystals are obtained using copper(II) oxide and dilute sulfuric acid.', 10, 'Excess oxide in warm acid; filter; crystallise; dry.',
        B1('Excess oxide'), B1('Filter'), B1('Crystallise'), B1('Dry the crystals')),
    ],
    examinerNote: 'Evaporating to dryness does not give crystals.' },
]

export const CS_P12: PaperQuestion[] = [
  { number: 1, topicId: 'cs.number-systems', stem: 'Computers store data in binary.',
    parts: [
      part('a', 'Convert the denary number 157 into 8-bit binary.', 2, '10011101', B1('10011101')),
      part('b', 'Convert the binary number 10111110 into hexadecimal.', 2, 'BE', B1('BE')),
      part('c', 'Give one reason why programmers use hexadecimal.', 3, 'It is shorter and easier to read than binary.', B1('Shorter, easier to read or less error-prone')),
    ],
    examinerNote: '“Takes less memory” is a common misconception: the computer still stores binary.' },
  { number: 2, topicId: 'cs.hardware', stem: 'The processor uses registers during the fetch–decode–execute cycle.',
    parts: [
      part('a', 'Describe the role of the program counter and memory address register during the fetch stage.', 7, 'PC holds next address; copied to MAR; PC incremented.',
        B1('PC holds address of next instruction'), B1('Address copied to MAR'), B1('PC incremented')),
      part('b', 'Name one other register used in the cycle.', 2, 'Memory data register, current instruction register or accumulator.', B1('Any one valid register')),
    ],
    examinerNote: 'Candidates should say what each register holds.' },
  { number: 3, topicId: 'cs.transmission', breakBefore: true, stem: 'Data may be corrupted during transmission.',
    parts: [
      part('a', 'Explain how a parity check detects an error.', 7, 'Agreed parity; parity bit; receiver counts the 1s.',
        B1('Odd or even parity agreed'), B1('Parity bit added'), B1('Receiver checks the number of 1s')),
      part('b', 'State one limitation of a parity check.', 2, 'Two changed bits cancel out and are not detected.', B1('An even number of changed bits is missed')),
    ],
    examinerNote: 'The limitation was less well known than the method.' },
  { number: 4, topicId: 'cs.logic', breakBefore: true, diagram: 'logic-gates', stem: 'Study the logic circuit.',
    parts: [
      part('a', 'Write the logic expression for X.', 3, 'X = (A AND B) OR C', M1('A AND B'), A1('OR C')),
      part('b', 'State the value of X when A = 1, B = 0 and C = 0.', 2, '0', B1('0')),
    ],
    examinerNote: 'Brackets make the order of operations unambiguous.' },
  { number: 5, topicId: 'cs.databases', stem: 'A table called Books has fields BookID, Title, Author and Year.',
    parts: [
      part('a', 'Write an SQL statement to list the titles of books published after 2015.', 5, 'SELECT Title FROM Books WHERE Year > 2015;',
        B1('SELECT Title'), B1('FROM Books'), B1('WHERE Year > 2015')),
      part('b', 'State what is meant by a primary key.', 3, 'A field that uniquely identifies each record.', B1('Uniquely identifies a record')),
    ],
    examinerNote: 'Field and table names must match those given.' },
  { number: 6, topicId: 'cs.internet', breakBefore: true, stem: 'A school protects its network.',
    parts: [part('', 'Describe what a firewall does.', 6, 'Monitors traffic in and out and blocks what breaks its rules.', B1('Monitors incoming and outgoing traffic'), B1('Blocks traffic that does not meet the rules'))],
    examinerNote: 'A firewall filters traffic; it does not remove viruses already on a computer.' },
]

export const MATHS_SPECIMEN: PaperQuestion[] = [
  { number: 1, topicId: 'maths.fractions', stem: t`After a 20% increase, the price of a bicycle is \$216.`,
    parts: [part('', 'Calculate the price before the increase.', 4, t`\$180`, M1('216 ÷ 1.2'), A1('180'))],
    examinerNote: '' },
  { number: 2, topicId: 'maths.trigonometry', stem: 'A ladder 6.0 m long makes an angle of 68° with horizontal ground and rests against a vertical wall.',
    parts: [part('', 'Calculate how far up the wall it reaches.', 5, '5.56 m', M1('6.0 × sin 68°'), A1('5.56'))],
    examinerNote: '' },
  { number: 3, topicId: 'maths.quadratics', stem: t`Solve $x^2 - 5x + 6 = 0$.`,
    parts: [part('', '', 6, t`$x = 2$ or $x = 3$`, M1('(x − 2)(x − 3)'), A1('2 and 3'))],
    examinerNote: '' },
  { number: 4, topicId: 'maths.sequences', stem: 'The first four terms of a sequence are 5, 8, 11, 14.',
    parts: [part('', 'Find an expression for the nth term.', 4, t`$3n + 2$`, M1('3n'), A1('3n + 2'))],
    examinerNote: '' },
]
