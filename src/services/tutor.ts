/**
 * Stand-in for the tutor model: picks the prepared lesson that best matches the
 * question. Replace `findLesson` with a model call returning the same blocks.
 */
import type { ContentKey, Lesson } from '@/types'
import { LESSONS } from '@/data/lessons'

const clean = (s: string) => s.toLowerCase().replace(/[“”"’']/g, '').replace(/\s+/g, ' ').trim()

export function findLesson(
  prompt: string,
  context: { content: ContentKey | null; topicId: string | null },
): Lesson | null {
  const q = clean(prompt)
  let best: { lesson: Lesson; score: number } | null = null

  for (const lesson of LESSONS) {
    if (clean(lesson.prompt) === q) return lesson
    const hits = lesson.keywords.filter((k) => new RegExp(`(^|[^a-z0-9])${k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(q))
    if (!hits.length) continue
    let score = hits.reduce((n, k) => n + (k.length > 5 ? 3 : 2), 0)
    if (lesson.topicId && lesson.topicId === context.topicId) score += 1
    if (context.content && lesson.content !== 'general' && lesson.content !== context.content) score -= 2
    if (score >= 2 && (!best || score > best.score)) best = { lesson, score }
  }
  return best?.lesson ?? null
}

export const lessonsFor = (content: ContentKey | null) =>
  LESSONS.filter((l) => l.content === 'general' || l.content === content)

export const lessonForTopic = (content: ContentKey | null, topicId: string | null) =>
  LESSONS.find((l) => l.topicId === topicId) ?? LESSONS.find((l) => l.content === content) ?? null
