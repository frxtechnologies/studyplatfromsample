import { A1, B1, M1, bank } from './helpers'

const k = bank('cs', 'cs')
const e = bank('english', 'en')
const t = String.raw

export const CS_QUESTIONS = [
  k.short({
    topic: 'number-systems', level: 'foundation', skill: 'method', series: 2024,
    stem: 'Convert the denary number 157 into 8-bit binary.',
    points: [B1('10011101', ['10011101', '1001 1101'])],
    model: '10011101 (128 + 16 + 8 + 4 + 1 = 157).',
    why: 'Work from the 128 column downwards, subtracting each place value that fits.',
  }),
  k.short({
    topic: 'number-systems', level: 'standard', skill: 'method', series: 2023,
    stem: 'Convert the binary number 10111110 into hexadecimal.',
    points: [B1('BE', ['word:be', 'b e', '=be', '0xbe'])],
    model: '1011 is B and 1110 is E, giving BE.',
    why: 'Split into two groups of four bits and convert each group to one hexadecimal digit.',
  }),
  k.choice({
    topic: 'number-systems', level: 'standard', skill: 'application', series: 2025,
    stem: 'The 8-bit register 00010110 undergoes a logical shift two places to the left. What does it contain afterwards?',
    options: ['00000101', '01011000', '00101100', '11011000'],
    correct: 'B',
    why: 'Every bit moves two places left and zeros fill the right. The value is multiplied by 4: 22 becomes 88.',
  }),
  k.written({
    topic: 'logic', level: 'standard', skill: 'application', series: 2024,
    stem: 'An alarm sounds (X = 1) when a door is open (A = 1) and the system is armed (B = 1), or when a panic button is pressed (C = 1). Write a logic expression for X.',
    points: [
      M1('Combines A and B with AND', ['a and b', 'a.b', 'word:ab', 'b and a']),
      A1('X = (A AND B) OR C', ['or c', '+c', 'c or']),
    ],
    model: 'X = (A AND B) OR C',
    why: 'Translate each “and” and “or” from the sentence, and use brackets to show which pair is combined first.',
  }),
  k.choice({
    topic: 'logic', level: 'standard', skill: 'method', series: 2023,
    stem: 'For the logic circuit shown, which set of inputs gives X = 0?',
    diagram: 'logic-gates',
    options: ['A = 1, B = 1, C = 0', 'A = 0, B = 0, C = 1', 'A = 1, B = 0, C = 0', 'A = 1, B = 1, C = 1'],
    correct: 'C',
    why: 'X = (A AND B) OR C. It is 0 only when C is 0 and at least one of A or B is 0.',
  }),
  k.written({
    topic: 'algorithms', level: 'standard', skill: 'explanation', series: 2025,
    stem: 'Describe how a bubble sort puts a list of numbers into ascending order.',
    points: [
      B1('Compares adjacent items', ['adjacent', 'next to', 'neighbour', 'pair']),
      B1('Swaps them if they are in the wrong order', ['swap', 'switch', 'exchange']),
      B1('Repeats passes through the list until no swaps are made', ['repeat', 'until', 'pass'], ['no swap', 'sorted', 'no more swap', 'no changes']),
    ],
    model: 'Compare each pair of adjacent items and swap them if the first is larger. Repeat passes through the list until a pass makes no swaps.',
    why: 'The stopping condition is the point candidates most often leave out.',
  }),
  k.short({
    topic: 'programming', level: 'standard', skill: 'application', series: 2024,
    stem: 'State the output of this pseudocode.\n```\nTotal ← 0\nFOR i ← 1 TO 5\n    Total ← Total + i * 2\nNEXT i\nOUTPUT Total\n```',
    points: [M1('Adds 2, 4, 6, 8 and 10', ['2+4+6+8+10', '2,4,6,8,10', '30']), A1('30', ['last:30'])],
    model: '30',
    why: 'Trace the loop: Total takes the values 2, 6, 12, 20, 30.',
  }),
  k.written({
    topic: 'databases', level: 'standard', skill: 'method', series: 2023,
    stem: 'A table called Books has the fields BookID, Title, Author and Year. Write an SQL statement that lists the titles of books published after 2015.',
    points: [
      B1('SELECT Title', ['select title']),
      B1('FROM Books', ['from books']),
      B1('WHERE Year > 2015', ['where year>2015']),
    ],
    model: 'SELECT Title FROM Books WHERE Year > 2015;',
    why: 'Name only the field you were asked for. SELECT * would return every field.',
  }),
  k.written({
    topic: 'hardware', level: 'challenge', skill: 'explanation', series: 2025,
    stem: 'Describe the role of the program counter (PC) and the memory address register (MAR) during the fetch stage of the fetch–decode–execute cycle.',
    points: [
      B1('The PC holds the address of the next instruction', ['next'], ['address']),
      B1('That address is copied to the MAR', ['copied', 'passed', 'sent', 'transfer', 'moved', 'goes to'], ['mar', 'memory address register']),
      B1('The PC is then incremented', ['increment', 'increase', 'plus one', '+1', 'adds one', 'add 1', 'adds 1']),
    ],
    model: 'The PC holds the address of the next instruction. It is copied into the MAR so the instruction can be read from memory, and the PC is incremented.',
    why: 'Use the register names precisely: the PC holds an address, not the instruction itself.',
  }),
  k.choice({
    topic: 'internet', level: 'foundation', skill: 'recall', series: 2024,
    stem: 'What is the main purpose of a firewall?',
    options: [
      'To compress files before they are sent',
      'To monitor and filter network traffic against a set of rules',
      'To convert domain names into IP addresses',
      'To store copies of web pages temporarily',
    ],
    correct: 'B',
    why: 'A firewall sits between a computer or network and the outside, allowing or blocking traffic by rules.',
  }),
  k.short({
    topic: 'representation', level: 'challenge', skill: 'application', series: 2023,
    stem: 'An image is 800 pixels wide and 600 pixels high, with a colour depth of 24 bits. Calculate its file size in kibibytes (KiB).',
    unit: 'KiB',
    points: [
      M1('Finds 800 × 600 × 24 bits', ['800*600*24', '800x600x24', '11520000', '1440000']),
      M1('Divides by 8 and then by 1024', ['/1024', '1406']),
      A1('1406.25 KiB', ['last:1406.25', 'last:1406']),
    ],
    model: t`$\dfrac{800 \times 600 \times 24}{8 \times 1024} = 1406.25\text{ KiB}$.`,
    why: 'Bits to bytes is ÷ 8; bytes to kibibytes is ÷ 1024.',
  }),
  k.written({
    topic: 'transmission', level: 'standard', skill: 'explanation', series: 2025,
    stem: 'Explain how a parity check can detect an error during data transmission.',
    points: [
      B1('Sender and receiver agree on odd or even parity', ['even', 'odd']),
      B1('A parity bit is added so the number of 1s matches', ['parity bit', 'extra bit', 'add'], ['1s', 'ones', 'number of 1', "1's"]),
      B1('The receiver counts the 1s; a mismatch shows an error', ['receiv', 'check'], ['error', 'wrong', 'corrupt', 'mismatch']),
    ],
    model: 'Both ends agree on even or odd parity. A parity bit is set so the count of 1s matches. The receiver counts the 1s, and if the parity is wrong an error has occurred.',
    why: 'A strong answer also notes the limit: two flipped bits go unnoticed.',
  }),
]

export const ENGLISH_QUESTIONS = [
  e.written({
    topic: 'language-effects', level: 'standard', skill: 'explanation', series: 2024,
    stem: '“The old house crouched at the end of the lane.” Explain the effect of the word “crouched”.',
    points: [
      B1('Recognises that the house is given a living posture (personification)', ['personif', 'alive', 'living', 'animal', 'person', 'human', 'creature']),
      B1('Explains a connotation such as hiding, waiting or threat', ['hid', 'wait', 'threat', 'pounc', 'menac', 'fear', 'shrunk', 'ominous', 'danger', 'secret']),
    ],
    model: '“Crouched” personifies the house as a creature keeping low, as if hiding or waiting to pounce, which makes it feel threatening.',
    why: 'Naming the technique earns little alone. Say what the word makes the reader picture and feel.',
  }),
  e.choice({
    topic: 'accuracy', level: 'foundation', skill: 'recall', series: 2023,
    stem: 'Which sentence is punctuated correctly?',
    options: [
      'The team lost it’s captain, however they still won.',
      'The team lost its captain; however, they still won.',
      'The team lost its captain, however, they still won.',
      'The team lost it’s captain; however they still won.',
    ],
    correct: 'B',
    why: '“Its” shows possession, and two complete clauses joined by “however” need a semicolon.',
  }),
  e.choice({
    topic: 'summary', level: 'foundation', skill: 'method', series: 2025,
    stem: 'In a summary task, which of these should you leave out?',
    options: [
      'Points that answer the question directly',
      'Examples that only illustrate a point you have already made',
      'Ideas rewritten in your own words',
      'Linking words between points',
    ],
    correct: 'B',
    why: 'Marks are for distinct points. Repeating one with an example uses words without earning anything.',
  }),
]
