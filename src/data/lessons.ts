import type { Lesson } from '@/types'

// Prepared explanations that stand in for the tutor model in this prototype.
const t = String.raw

const syllabus = (code: string, area: string) => ({
  label: `Cambridge ${code} syllabus`,
  detail: `Topic area: ${area}`,
})

export const LESSONS: Lesson[] = [
  {
    id: 'quadratic-formula',
    content: 'maths',
    topicId: 'maths.quadratics',
    title: 'Solving a quadratic with the formula',
    prompt: 'Solve 3x² + 5x − 4 = 0 and show where each mark comes from.',
    keywords: ['quadratic', 'formula', '3x', 'solve', 'roots', 'decimal places', 'x²', 'x^2', 'equation'],
    blocks: [
      { type: 'p', text: t`The question asks for decimal answers, which tells you $3x^2 + 5x - 4$ will not factorise neatly. Use the formula.` },
      { type: 'math', tex: t`x = \dfrac{-b \pm \sqrt{b^2 - 4ac}}{2a}` },
      { type: 'steps', items: [
        { title: 'Identify the coefficients, keeping the signs', tex: t`a = 3,\quad b = 5,\quad c = -4` },
        { title: 'Substitute, with negatives in brackets', tex: t`x = \dfrac{-5 \pm \sqrt{5^2 - 4(3)(-4)}}{2(3)}` },
        { title: 'Simplify under the root', tex: t`x = \dfrac{-5 \pm \sqrt{73}}{6}` },
        { title: 'Work out both values, then round once', tex: t`x = 0.5907\ldots \to 0.59 \qquad x = -2.2573\ldots \to -2.26` },
      ] },
      { type: 'h', text: 'How a 4-mark answer is built' },
      { type: 'exam-answer', question: 'Solve 3x² + 5x − 4 = 0. Give your answers to 2 decimal places. [4]', lines: [
        { text: 'x = [−5 ± √(5² − 4 × 3 × (−4))] ÷ (2 × 3)', code: 'M1' },
        { text: 'x = (−5 ± √73) ÷ 6', code: 'B1' },
        { text: 'x = 0.59', code: 'A1' },
        { text: 'x = −2.26', code: 'A1' },
      ] },
      { type: 'warning', title: 'Common misconception', text: t`$-4(3)(-4)$ is $+48$. Losing that sign gives a negative number under the root, which is a signal to re-check.` },
    ],
    sources: [
      syllabus('4024', 'Algebra and graphs'),
      { label: 'Parhai notes', detail: 'Quadratic equations: three methods', resourceId: 'quadratics-three-methods' },
    ],
    followUps: ['Explain completing the square', 'How do I read a marking scheme?'],
  },
  {
    id: 'completing-square',
    content: 'maths',
    topicId: 'maths.quadratics',
    title: 'Completing the square',
    prompt: 'Explain completing the square and what it tells me about the graph.',
    keywords: ['completing', 'square', 'turning point', 'minimum', 'vertex', 'graph'],
    blocks: [
      { type: 'definition', term: 'Completing the square', text: t`Rewriting $x^2 + bx + c$ as $(x + p)^2 + q$.` },
      { type: 'steps', items: [
        { title: 'Halve the coefficient of x to get p', tex: t`x^2 - 6x + 5 \;\Rightarrow\; p = -3` },
        { title: 'The square brings an extra p², so take it away', tex: t`x^2 - 6x = (x - 3)^2 - 9` },
        { title: 'Put the constant back', tex: t`x^2 - 6x + 5 = (x - 3)^2 - 4` },
      ] },
      { type: 'diagram', id: 'parabola', caption: 'The lowest point sits where the squared bracket is zero' },
      { type: 'p', text: t`Because $(x-3)^2 \ge 0$, the smallest value of $y$ is $-4$, reached at $x = 3$. The minimum point is $(3, -4)$.` },
      { type: 'command-word', word: 'Hence', meaning: 'Use the result you have just obtained.', use: 'After writing the completed square, read the turning point straight from it. Do not start a new method.' },
    ],
    sources: [
      syllabus('4024', 'Algebra and graphs'),
      { label: 'Parhai notes', detail: 'Why completing the square finds the turning point', resourceId: 'turning-points' },
    ],
    followUps: ['Solve 3x² + 5x − 4 = 0 with the formula', 'Practise quadratic equations'],
  },
  {
    id: 'trig-rules',
    content: 'maths',
    topicId: 'maths.trigonometry',
    title: 'Sine rule or cosine rule?',
    prompt: 'When should I use the sine rule and when the cosine rule?',
    keywords: ['sine', 'cosine', 'trig', 'trigonometry', 'triangle', 'angle', 'rule', 'elevation'],
    blocks: [
      { type: 'p', text: 'Look at what you have been given. One question settles it: do you know a side together with the angle opposite to it?' },
      { type: 'table', head: ['What you know', 'Rule'], rows: [
        ['A side and its opposite angle, plus one more fact', 'Sine rule'],
        ['Two sides and the angle between them', 'Cosine rule'],
        ['All three sides', 'Cosine rule, rearranged'],
      ] },
      { type: 'diagram', id: 'sine-triangle', caption: 'AB = 8, AC = 11 and the angle between them is 52°' },
      { type: 'example', title: 'In this triangle', text: 'The known angle is between the known sides, so start with the cosine rule.', tex: t`BC^2 = 8^2 + 11^2 - 2(8)(11)\cos 52^\circ = 76.64\ldots \;\Rightarrow\; BC = 8.75` },
      { type: 'p', text: 'Now you have a side and its opposite angle (BC and 52°), so the sine rule can find the other angles.' },
      { type: 'warning', title: 'Where candidates lose marks', text: 'Rounding BC to 8.75 and then using that rounded value to find angle B. Keep the full calculator value.' },
    ],
    sources: [
      syllabus('4024', 'Trigonometry'),
      { label: 'Parhai notes', detail: 'Trigonometry: choosing the right rule', resourceId: 'trig-choosing' },
    ],
    followUps: ['Practise trigonometry', 'How do I read a marking scheme?'],
  },
  {
    id: 'command-words',
    content: 'general',
    title: 'State, describe and explain',
    prompt: 'What is the difference between “state”, “describe” and “explain”?',
    keywords: ['command', 'state', 'describe', 'explain', 'difference', 'word', 'suggest', 'compare'],
    blocks: [
      { type: 'p', text: 'These words set how much reasoning the answer needs. Reading them correctly is often worth more than extra revision.' },
      { type: 'table', head: ['Command word', 'The examiner wants', 'Test yourself'], rows: [
        ['State', 'A fact only', 'Could it be a single line?'],
        ['Describe', 'What happens, step by step', 'Could someone picture it?'],
        ['Explain', 'Why it happens', 'Have you written “because” or “so”?'],
      ] },
      { type: 'h', text: 'The same idea, three ways' },
      { type: 'command-word', word: 'State', meaning: 'Name the fact.', use: '“State what happens to the rate when temperature rises.” → The rate increases.' },
      { type: 'command-word', word: 'Describe', meaning: 'Say what you would observe.', use: '“Describe the effect of temperature.” → Bubbles form faster and the reaction finishes sooner.' },
      { type: 'command-word', word: 'Explain', meaning: 'Give the cause.', use: '“Explain the effect.” → Particles have more energy, so they collide more often and more collisions exceed the activation energy.' },
      { type: 'warning', title: 'Mark allocation is a guide', text: 'A 3-mark “explain” usually needs three distinct, linked points.' },
    ],
    sources: [{ label: 'Parhai guide', detail: 'Command words: what each one asks for', resourceId: 'command-words' }],
    followUps: ['How do I read a marking scheme?', 'Explain terminal velocity for a 4-mark answer'],
  },
  {
    id: 'mark-scheme',
    content: 'general',
    title: 'How to read a marking scheme',
    prompt: 'How do I read a marking scheme? What do M1, A1 and B1 mean?',
    keywords: ['marking', 'scheme', 'mark scheme', 'm1', 'a1', 'b1', 'ft', 'method mark', 'marks awarded'],
    blocks: [
      { type: 'p', text: 'A marking scheme is a list of the separate things that earn marks. Each line has a code that tells you what kind of mark it is.' },
      { type: 'marking', points: [
        { code: 'M1', text: 'Method: a correct approach applied to this question' },
        { code: 'A1', text: 'Accuracy: a correct answer following that method' },
        { code: 'B1', text: 'Independent: a correct fact or value on its own' },
      ] },
      { type: 'table', head: ['Note', 'Meaning'], rows: [
        ['oe', 'or equivalent'],
        ['ft', 'follow through from your earlier answer'],
        ['cao', 'correct answer only'],
        ['soi', 'seen or implied'],
      ] },
      { type: 'example', title: 'Why working matters', text: 'A 3-mark calculation with a slip in the final line can still score 2 if the method is written down. A bare wrong answer scores 0.' },
      { type: 'warning', title: 'Use official schemes for official answers', text: 'This explains the general conventions. For any real paper, rely on the marking scheme published by Cambridge for that series.' },
    ],
    sources: [{ label: 'Parhai guide', detail: 'Reading a marking scheme', resourceId: 'mark-codes' }],
    followUps: ['What is the difference between state, describe and explain?', 'Solve 3x² + 5x − 4 = 0 with the formula'],
  },
  {
    id: 'terminal-velocity',
    content: 'physics',
    topicId: 'physics.forces',
    title: 'Terminal velocity in four marks',
    prompt: 'Explain terminal velocity the way a 4-mark answer needs it.',
    keywords: ['terminal', 'velocity', 'skydiver', 'air resistance', 'drag', 'falling', 'forces'],
    blocks: [
      { type: 'diagram', id: 'forces-falling', caption: 'Weight stays the same while air resistance grows' },
      { type: 'p', text: 'Treat it as a chain. Each link depends on the one before, and each link is usually worth a mark.' },
      { type: 'exam-answer', question: 'Explain why a skydiver reaches a terminal velocity. [4]', lines: [
        { text: 'At first the weight is much larger than air resistance, so the skydiver accelerates.', code: 'B1' },
        { text: 'As speed increases, air resistance increases.', code: 'B1' },
        { text: 'So the resultant force, and the acceleration, decrease.', code: 'B1' },
        { text: 'When air resistance equals weight the resultant force is zero, so velocity is constant.', code: 'B1' },
      ] },
      { type: 'warning', title: 'Common misconception', text: 'The skydiver does not stop or float at terminal velocity. Balanced forces mean no acceleration, not no motion.' },
    ],
    sources: [
      syllabus('5054', 'Motion, forces and energy'),
      { label: 'Parhai notes', detail: 'Terminal velocity, link by link', resourceId: 'terminal-velocity' },
    ],
    followUps: ['Practise forces', 'What is the difference between state, describe and explain?'],
  },
  {
    id: 'parallel-circuits',
    content: 'physics',
    topicId: 'physics.circuits',
    title: 'Why parallel resistance is smaller',
    prompt: 'Why is the total resistance lower when resistors are in parallel?',
    keywords: ['parallel', 'series', 'resistance', 'resistor', 'circuit', 'current', 'ohm', 'electricity'],
    blocks: [
      { type: 'p', text: 'A second branch is a second route for charge. The same battery now pushes current through both routes at once, so the total current is larger. Larger current for the same voltage means lower resistance.' },
      { type: 'diagram', id: 'circuit-parallel', caption: '4.0 Ω and 12 Ω across 6.0 V' },
      { type: 'steps', items: [
        { title: 'Current in each branch', tex: t`I_1 = \tfrac{6.0}{4.0} = 1.5\text{ A} \qquad I_2 = \tfrac{6.0}{12} = 0.50\text{ A}` },
        { title: 'Total current', tex: t`I = 1.5 + 0.50 = 2.0\text{ A}` },
        { title: 'Combined resistance', tex: t`R = \tfrac{6.0}{2.0} = 3.0\ \Omega` },
      ] },
      { type: 'p', text: '3.0 Ω is smaller than either resistor on its own. That is always true in parallel, and it is a quick way to check an answer.' },
    ],
    sources: [
      syllabus('5054', 'Electricity and magnetism'),
      { label: 'Parhai notes', detail: 'Series and parallel circuits', resourceId: 'circuits-notes' },
    ],
    followUps: ['Practise circuits', 'How do I read a marking scheme?'],
  },
  {
    id: 'moles',
    content: 'chemistry',
    topicId: 'chemistry.moles',
    title: 'Making sense of the mole',
    prompt: 'I do not understand moles. Can you explain with an example?',
    keywords: ['mole', 'moles', 'molar', 'mr', 'gas volume', 'concentration', 'stoichiometry'],
    blocks: [
      { type: 'definition', term: 'Mole', text: t`A counting unit: one mole is $6.02 \times 10^{23}$ particles, as one dozen is 12.` },
      { type: 'p', text: 'Equations count particles, but balances measure grams. The mole is the bridge between the two.' },
      { type: 'table', head: ['Start with', 'To get moles'], rows: [
        ['Mass', t`mass $\div M_r$`],
        ['Gas at r.t.p.', t`volume in dm³ $\div 24$`],
        ['Solution', 'concentration × volume in dm³'],
      ] },
      { type: 'example', title: 'What volume of hydrogen does 4.8 g of magnesium give?', text: 'Mg + 2HCl → MgCl₂ + H₂', tex: t`n_{\text{Mg}} = \tfrac{4.8}{24} = 0.20 \;\to\; n_{\text{H}_2} = 0.20 \;\to\; V = 0.20 \times 24 = 4.8\text{ dm}^3` },
      { type: 'warning', title: 'Common misconception', text: 'The 24 in 4.8 ÷ 24 is the mass of magnesium per mole; the 24 in 0.20 × 24 is the volume of any gas per mole. They only happen to match.' },
    ],
    sources: [
      syllabus('5070', 'Stoichiometry'),
      { label: 'Parhai notes', detail: 'The mole: one idea, four routes', resourceId: 'mole-routes' },
    ],
    followUps: ['Practise the mole concept', 'How do I read a marking scheme?'],
  },
  {
    id: 'bubble-sort',
    content: 'cs',
    topicId: 'cs.algorithms',
    title: 'Bubble sort with a trace',
    prompt: 'Show me how a bubble sort works, with pseudocode and a trace.',
    keywords: ['bubble', 'sort', 'algorithm', 'trace', 'pseudocode', 'swap', 'array'],
    blocks: [
      { type: 'p', text: 'A bubble sort compares neighbours and swaps them when they are in the wrong order. After each pass, the largest unsorted value has reached its place.' },
      { type: 'code', language: 'pseudocode', code: 'REPEAT\n    Swapped ← FALSE\n    FOR i ← 1 TO Length - 1\n        IF List[i] > List[i + 1] THEN\n            Temp ← List[i]\n            List[i] ← List[i + 1]\n            List[i + 1] ← Temp\n            Swapped ← TRUE\n        ENDIF\n    NEXT i\nUNTIL Swapped = FALSE' },
      { type: 'table', head: ['Pass', 'List', 'Swapped'], rows: [
        ['Start', '5, 1, 4, 2', '—'],
        ['1', '1, 4, 2, 5', 'TRUE'],
        ['2', '1, 2, 4, 5', 'TRUE'],
        ['3', '1, 2, 4, 5', 'FALSE'],
      ], caption: 'The third pass makes no swaps, so the loop ends' },
      { type: 'warning', title: 'Often missed', text: 'You need a temporary variable to swap, and a flag so the algorithm knows when to stop.' },
    ],
    sources: [syllabus('2210', 'Algorithm design and problem-solving')],
    followUps: ['Practise algorithm design', 'What is the difference between state, describe and explain?'],
  },
  {
    id: 'at-least-one',
    content: 'maths',
    topicId: 'maths.probability',
    title: 'What “at least one” means',
    prompt: 'What does “at least one” mean in a probability question?',
    keywords: ['at least', 'probability', 'without replacement', 'tree', 'counters', 'chance'],
    blocks: [
      { type: 'p', text: '“At least one blue” means one blue or two blues. The only case it leaves out is no blue at all, and that is the shortcut.' },
      { type: 'math', tex: t`P(\text{at least one}) = 1 - P(\text{none})` },
      { type: 'example', title: '5 red and 3 blue, two taken without replacement', text: '“No blue” means red, then red.', tex: t`1 - \tfrac58 \times \tfrac47 = 1 - \tfrac{20}{56} = \tfrac{9}{14}` },
      { type: 'marking', points: [
        { code: 'M1', text: '1 − P(both red), or the sum of all three cases with a blue' },
        { code: 'A1', text: '9/14, or equivalent' },
      ] },
    ],
    sources: [
      syllabus('4024', 'Probability'),
      { label: 'Parhai revision sheet', detail: 'Probability on one page', resourceId: 'probability-sheet' },
    ],
    followUps: ['Practise probability', 'How do I read a marking scheme?'],
  },
]

export const lessonById = (id: string) => LESSONS.find((l) => l.id === id)
