import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { Page } from '@/components/shell/AppShell'
import { Button, ButtonLink, Chip, Segmented } from '@/components/ui/controls'
import { EmptyState, MarkStrip, MasteryStrip, PageHeader, SectionTitle } from '@/components/ui/display'
import { Confirm, toast } from '@/components/ui/overlay'
import { QUESTIONS, questionById } from '@/data/questions'
import { subjectById } from '@/data/subjects'
import { SYLLABUS, topicById, topicTitle } from '@/data/syllabus'
import { relativeDay, toKey } from '@/lib/date'
import { cx, plural, sum } from '@/lib/utils'
import { mastery, statusOf, studyable } from '@/services/insights'
import { discardPractice, startPractice } from '@/store/actions'
import { useApp } from '@/store/store'
import type { Difficulty, Question, QuestionType } from '@/types'

const DIFFICULTY: [Difficulty, string][] = [
  ['foundation', 'Foundation'],
  ['standard', 'Standard'],
  ['challenge', 'Challenge'],
]
const TYPES: [QuestionType, string][] = [
  ['multiple-choice', 'Multiple choice'],
  ['short', 'Short answer'],
  ['structured', 'Written response'],
]
const SERIES = [2025, 2024, 2023]

const toggle = <T,>(list: T[], x: T) => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x])

/** Spreads a limited set across topics, weakest first. */
function pick(pool: Question[], count: number, rate: (topicId: string) => number) {
  const byTopic = new Map<string, Question[]>()
  for (const q of pool) byTopic.set(q.topicId, [...(byTopic.get(q.topicId) ?? []), q])
  const queues = [...byTopic.entries()].sort((a, b) => rate(a[0]) - rate(b[0])).map(([, qs]) => [...qs])
  const out: Question[] = []
  while (out.length < count && queues.some((q) => q.length)) {
    for (const queue of queues) {
      const next = queue.shift()
      if (next && out.length < count) out.push(next)
    }
  }
  return out
}

export default function Practice() {
  const state = useApp()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const subjects = studyable(state)

  const requested = useMemo(
    () => (params.get('topics') ?? params.get('topic') ?? '').split(',').filter((id) => topicById(id)),
    [params],
  )
  const [subjectId, setSubjectId] = useState(() => {
    const content = requested[0] ? topicById(requested[0])!.content : null
    return (content && subjects.find((s) => s.content === content)?.id) || params.get('subject') || subjects[0]?.id || ''
  })
  const [topics, setTopics] = useState<string[]>(requested)
  const [levels, setLevels] = useState<Difficulty[]>([])
  const [types, setTypes] = useState<QuestionType[]>([])
  const [years, setYears] = useState<number[]>([])
  const [count, setCount] = useState('10')
  const [confirm, setConfirm] = useState(false)

  const subject = subjectById(subjectId) ?? subjects[0]

  if (!subject?.content) {
    return (
      <Page>
        <PageHeader title="Practice" />
        <div className="panel">
          <EmptyState
            title="Add a subject with questions"
            description="The prototype has questions for Mathematics, Physics, Chemistry, Computer Science and English."
            action={<ButtonLink variant="primary" to="/subjects">Choose subjects</ButtonLink>}
          />
        </div>
      </Page>
    )
  }

  const bank = QUESTIONS.filter((q) => q.content === subject.content)
  const chosen = topics.filter((t) => topicById(t)?.content === subject.content)
  const filtered = bank.filter(
    (q) => (!levels.length || levels.includes(q.difficulty)) && (!types.length || types.includes(q.type)) && (!years.length || years.includes(q.series)),
  )
  const pool = filtered.filter((q) => !chosen.length || chosen.includes(q.topicId))
  const size = count === 'all' ? pool.length : Math.min(Number(count), pool.length)
  const set = pick(pool, size, (id) => mastery(state.topicStats[id]) ?? 0.6)
  const marks = sum(set.map((q) => q.points.length))

  const weak = SYLLABUS[subject.content]
    .flatMap((u) => u.topics)
    .filter((t) => {
      const v = mastery(state.topicStats[t.id])
      return v !== null && v < 0.65 && bank.some((q) => q.topicId === t.id)
    })

  const begin = () => {
    startPractice(subject.id, set.map((q) => q.id))
    navigate('/practice/session')
  }

  const open = state.practice
  const openTopic = open && questionById(open.items[open.index]?.questionId)?.topicId

  return (
    <Page>
      <PageHeader title="Practice" description="Build a set from the topics you choose. Every question carries marks, and every mark has a reason." />

      {open && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-accent-line bg-accent-soft px-4 py-3">
          <div>
            <div className="font-semibold">You have an unfinished session</div>
            <div className="text-ink-2 t-small">
              {subjectById(open.subjectId)?.name}
              {openTopic && ` · ${topicTitle(openTopic)}`} · {open.items.filter((i) => i.awarded).length} of {open.items.length} answered
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              onClick={() => {
                discardPractice()
                toast('Session discarded')
              }}
            >
              Discard
            </Button>
            <ButtonLink variant="primary" to="/practice/session">
              Resume
            </ButtonLink>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="min-w-0 space-y-7">
          <section>
            <SectionTitle>Subject</SectionTitle>
            <Segmented
              label="Subject"
              className="no-scrollbar max-w-full overflow-x-auto"
              value={subject.id}
              onChange={(id) => {
                setSubjectId(id)
                setTopics([])
              }}
              options={subjects.map((s) => ({ value: s.id, label: s.name }))}
            />
          </section>

          <section>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="t-heading">
                Topics and subtopics <span className="font-normal text-muted">{chosen.length ? `${chosen.length} chosen` : 'all'}</span>
              </h2>
              <div className="flex gap-1">
                {weak.length > 0 && (
                  <Button size="sm" onClick={() => setTopics(weak.map((t) => t.id))}>
                    Select my weak topics
                  </Button>
                )}
                <Button size="sm" variant="ghost" disabled={!chosen.length} onClick={() => setTopics([])}>
                  Clear
                </Button>
              </div>
            </div>
            <div className="panel divide-y divide-line">
              {SYLLABUS[subject.content].map((unit) => {
                const rows = unit.topics
                  .map((t) => ({ t, n: filtered.filter((q) => q.topicId === t.id).length, total: bank.filter((q) => q.topicId === t.id).length }))
                  .filter((r) => r.total)
                if (!rows.length) return null
                const ids = rows.map((r) => r.t.id)
                const all = ids.every((id) => chosen.includes(id))
                return (
                  <fieldset key={unit.id} className="px-4 py-3">
                    <legend className="sr-only">{unit.title}</legend>
                    <div className="mb-1 flex items-center justify-between">
                      <span className="font-semibold t-small" aria-hidden>
                        {unit.title}
                      </span>
                      <button type="button" className="text-accent t-caption hover:underline" onClick={() => setTopics(all ? chosen.filter((x) => !ids.includes(x)) : [...new Set([...chosen, ...ids])])}>
                        {all ? 'Unselect unit' : 'Select unit'}
                      </button>
                    </div>
                    <div className="grid grid-cols-1 gap-x-5 sm:grid-cols-2">
                      {rows.map(({ t, n }) => {
                        const value = mastery(state.topicStats[t.id])
                        return (
                          <label key={t.id} className={cx('flex min-h-9 cursor-pointer items-center gap-2.5 py-1 pointer-coarse:min-h-11', !n && 'opacity-45')}>
                            <input type="checkbox" className="size-4 shrink-0" checked={chosen.includes(t.id)} onChange={() => setTopics(toggle(chosen, t.id))} />
                            <span className="min-w-0 flex-1 truncate t-small">{t.title}</span>
                            <MasteryStrip value={value} status={statusOf(value)} className="max-xl:hidden" />
                            <span className="w-4 text-right text-muted t-caption num">{n}</span>
                          </label>
                        )
                      })}
                    </div>
                  </fieldset>
                )
              })}
            </div>
          </section>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <fieldset>
              <legend className="mb-2 t-heading">Difficulty</legend>
              <div className="flex flex-wrap gap-1.5">
                {DIFFICULTY.map(([v, label]) => (
                  <Chip key={v} active={levels.includes(v)} onClick={() => setLevels(toggle(levels, v))}>
                    {label}
                  </Chip>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="mb-2 t-heading">Question type</legend>
              <div className="flex flex-wrap gap-1.5">
                {TYPES.map(([v, label]) => (
                  <Chip key={v} active={types.includes(v)} onClick={() => setTypes(toggle(types, v))}>
                    {label}
                  </Chip>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="mb-2 t-heading">Examination year style</legend>
              <div className="flex flex-wrap gap-1.5">
                {SERIES.map((y) => (
                  <Chip key={y} active={years.includes(y)} onClick={() => setYears(toggle(years, y))}>
                    {y}
                  </Chip>
                ))}
              </div>
              <p className="mt-1.5 text-muted t-caption">Questions are original and tagged by the style of that year.</p>
            </fieldset>
            <div>
              <h2 className="mb-2 t-heading">Length</h2>
              <Segmented
                label="Number of questions"
                value={count}
                onChange={setCount}
                options={[
                  { value: '5', label: '5' },
                  { value: '10', label: '10' },
                  { value: 'all', label: 'All' },
                ]}
              />
            </div>
          </div>
        </div>

        <aside className="space-y-8">
          <section className="panel p-5 lg:sticky lg:top-20">
            <div className="text-muted t-caption">Your set</div>
            <div className="mt-1 t-display num" aria-live="polite">
              {plural(set.length, 'question')}
            </div>
            <dl className="mt-3 space-y-1.5 border-t border-line pt-3 t-small">
              {[
                ['Marks available', marks],
                ['Suggested time', `${Math.max(set.length ? 2 : 0, Math.round(marks * 1.3))} min`],
                ['Matching in bank', pool.length],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between">
                  <dt className="text-muted">{k}</dt>
                  <dd className="font-medium num">{v}</dd>
                </div>
              ))}
            </dl>
            <Button variant="primary" size="lg" className="mt-4 w-full" disabled={!set.length} onClick={() => (open ? setConfirm(true) : begin())}>
              Start practising
            </Button>
            {!set.length && <p className="mt-2 text-bad t-caption">No questions match. Remove a filter to continue.</p>}
          </section>

          {state.history.length > 0 && (
            <section>
              <SectionTitle>Recent sessions</SectionTitle>
              <ul className="divide-y divide-line border-y border-line">
                {state.history.slice(0, 5).map((h) => {
                  const awarded = h.items.flatMap((i) => i.awarded ?? questionById(i.questionId)?.points.map(() => false) ?? [])
                  const first = questionById(h.items[0]?.questionId)
                  return (
                    <li key={h.id}>
                      <Link to={`/practice/results/${h.id}`} className="flex items-center gap-3 py-2.5 hover:bg-hover">
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-medium t-small">{first ? topicTitle(first.topicId) : 'Practice'}</span>
                          <span className="block text-muted t-caption">
                            {subjectById(h.subjectId)?.name} · {relativeDay(toKey(new Date(h.finishedAt!)))}
                          </span>
                          <MarkStrip awarded={awarded.slice(0, 24)} size="sm" className="mt-1" label={`${awarded.filter(Boolean).length} of ${awarded.length} marks`} />
                        </span>
                        <span className="font-semibold t-small num">
                          {awarded.filter(Boolean).length}/{awarded.length}
                        </span>
                        <ChevronRight className="size-4 text-faint" aria-hidden />
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </section>
          )}
        </aside>
      </div>

      <Confirm
        open={confirm}
        title="Replace your unfinished session?"
        description="Answers in the unfinished session will be discarded."
        confirmLabel="Start new session"
        onClose={() => setConfirm(false)}
        onConfirm={begin}
      />
    </Page>
  )
}
