import type { ContentKey, Difficulty, MarkingPoint, Question, Skill } from '@/types'

/** A marking point. Each extra argument is a group of acceptable phrases. */
export const B1 = (text: string, ...accept: string[][]): MarkingPoint => ({ code: 'B1', text, accept })
export const M1 = (text: string, ...accept: string[][]): MarkingPoint => ({ code: 'M1', text, accept })
export const A1 = (text: string, ...accept: string[][]): MarkingPoint => ({ code: 'A1', text, accept })

type Series = Question['series']

interface Common {
  topic: string
  level: Difficulty
  skill: Skill
  series: Series
  stem: string
  diagram?: Question['diagram']
  model: string
  why: string
  unit?: string
}

export function bank(content: ContentKey, prefix: string) {
  let n = 0
  const base = (c: Common) => ({
    id: `${prefix}-${String(++n).padStart(2, '0')}`,
    content,
    topicId: `${content}.${c.topic}`,
    difficulty: c.level,
    skill: c.skill,
    series: c.series,
    stem: c.stem,
    diagram: c.diagram,
    modelAnswer: c.model,
    explanation: c.why,
    unit: c.unit,
  })
  return {
    /** Short answer: a correct final answer also earns the method marks. */
    short: (c: Common & { points: MarkingPoint[] }): Question => ({
      ...base(c),
      type: 'short',
      points: c.points,
    }),
    /** Written answer: every marking point has to be shown. */
    written: (c: Common & { points: MarkingPoint[] }): Question => ({
      ...base(c),
      type: 'structured',
      points: c.points,
    }),
    choice: (
      c: Omit<Common, 'model'> & { options: [string, string, string, string]; correct: 'A' | 'B' | 'C' | 'D' },
    ): Question => {
      const ids = ['A', 'B', 'C', 'D'] as const
      const answer = c.options[ids.indexOf(c.correct)]
      return {
        ...base({ ...c, model: `${c.correct} — ${answer}` }),
        type: 'multiple-choice',
        options: c.options.map((text, i) => ({ id: ids[i], text })),
        correct: c.correct,
        points: [{ code: 'B1', text: `Chooses ${c.correct}: ${answer}` }],
      }
    },
  }
}
