import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import { MarkingPoints } from '@/components/academic/MarkingPoints'
import { RichText } from '@/components/academic/RichText'
import { Page } from '@/components/shell/AppShell'
import { Button, ButtonLink } from '@/components/ui/controls'
import { EmptyState, Figure, MarkStrip, PageHeader, SectionTitle, VerdictBadge } from '@/components/ui/display'
import { questionById } from '@/data/questions'
import { subjectById } from '@/data/subjects'
import { topicTitle } from '@/data/syllabus'
import { fullDate, toKey } from '@/lib/date'
import { clock, cx, pct, plural, sum } from '@/lib/utils'
import { verdict } from '@/services/marking'
import { startPractice } from '@/store/actions'
import { useApp } from '@/store/store'

export default function PracticeResults() {
  const { sessionId } = useParams()
  const state = useApp()
  const navigate = useNavigate()
  const [open, setOpen] = useState<string | null>(null)
  const session = state.history.find((s) => s.id === sessionId)

  if (!session) {
    return (
      <Page>
        <EmptyState title="Results not found" action={<ButtonLink to="/practice">Practice</ButtonLink>} />
      </Page>
    )
  }

  const rows = session.items.flatMap((item) => {
    const question = questionById(item.questionId)
    if (!question) return []
    const awarded = item.awarded ?? question.points.map(() => false)
    return [{ item, question, awarded, skipped: !item.awarded, v: verdict(awarded) }]
  })
  const earned = sum(rows.map((r) => r.awarded.filter(Boolean).length))
  const available = sum(rows.map((r) => r.awarded.length))
  const seconds = sum(session.items.map((i) => i.seconds))
  const count = (v: string) => rows.filter((r) => !r.skipped && r.v === v).length
  const skipped = rows.filter((r) => r.skipped).length

  // Accuracy and weak topics come from answered questions only, as in My progress.
  const answered = rows.filter((r) => !r.skipped)
  const answeredMarks = sum(answered.map((r) => r.awarded.length))
  const topics = [...new Set(answered.map((r) => r.question.topicId))]
    .map((id) => {
      const mine = answered.filter((r) => r.question.topicId === id)
      const got = sum(mine.map((r) => r.awarded.filter(Boolean).length))
      const max = sum(mine.map((r) => r.awarded.length))
      return { id, got, max }
    })
    .sort((a, b) => a.got / a.max - b.got / b.max)
  const improve = topics.filter((t) => t.got / t.max < 0.65)
  const missed = rows.filter((r) => r.v !== 'correct')

  const retry = () => {
    startPractice(session.subjectId, missed.map((r) => r.question.id))
    navigate('/practice/session')
  }

  const show = (id: string) => {
    setOpen(id)
    requestAnimationFrame(() => document.getElementById(`q-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }))
  }

  return (
    <Page width="narrow">
      <PageHeader
        eyebrow={`${subjectById(session.subjectId)?.name} · ${fullDate(toKey(new Date(session.finishedAt!)))}`}
        title="Practice results"
        actions={
          <>
            <ButtonLink to="/practice">New session</ButtonLink>
            {missed.length > 0 && (
              <Button variant="primary" onClick={retry}>
                Retry {plural(missed.length, 'missed question')}
              </Button>
            )}
          </>
        }
      />

      <section className="panel p-5 sm:p-7">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <div className="text-muted t-small">Marks obtained</div>
            <div className="text-[3.25rem] leading-none font-semibold tracking-[-0.04em] num">
              {earned}
              <span className="text-faint"> / {available}</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-x-10 gap-y-3">
            <Figure label="Accuracy on answered" value={answeredMarks ? pct(earned / answeredMarks) : '–'} />
            <Figure label="Time taken" value={clock(seconds)} />
          </div>
        </div>

        <div className="mt-6 border-t border-line pt-5">
          <div className="mb-2 text-muted t-caption">Mark by mark. Select a question to review it.</div>
          <div className="flex flex-wrap gap-x-4 gap-y-3">
            {rows.map((r, i) => (
              <button key={r.question.id} type="button" onClick={() => show(r.question.id)} className="rounded-sm p-1 text-left hover:bg-sunken">
                <MarkStrip awarded={r.awarded} size="lg" />
                <div className="mt-1 text-muted t-caption num">Q{i + 1}</div>
              </button>
            ))}
          </div>
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-line pt-4 sm:grid-cols-4">
          {[
            ['Correct', count('correct'), 'text-good'],
            ['Partially correct', count('partial'), 'text-warn'],
            ['Incorrect', count('incorrect'), 'text-bad'],
            ['Not answered', skipped, 'text-muted'],
          ].map(([label, n, tone]) => (
            <div key={label as string}>
              <dt className="text-muted t-caption">{label}</dt>
              <dd className={cx('t-title num', tone as string)}>{n}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-8">
        <SectionTitle>Topics requiring improvement</SectionTitle>
        {improve.length ? (
          <div className="panel">
            <ul className="divide-y divide-line">
              {improve.map((t) => (
                <li key={t.id} className="flex items-center gap-4 px-4 py-3">
                  <span className="min-w-0 flex-1 font-medium">{topicTitle(t.id)}</span>
                  <span className="text-muted t-small num">
                    {t.got} of {t.max} marks
                  </span>
                  <ButtonLink size="sm" to={`/practice?topic=${t.id}`}>
                    Practise
                  </ButtonLink>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="text-muted">None from this set. You secured at least two thirds of the marks in every topic.</p>
        )}
      </section>

      <section className="mt-8">
        <SectionTitle>Question review</SectionTitle>
        <ul className="panel divide-y divide-line">
          {rows.map((r, i) => {
            const expanded = open === r.question.id
            return (
              <li key={r.question.id} id={`q-${r.question.id}`}>
                <button type="button" aria-expanded={expanded} onClick={() => setOpen(expanded ? null : r.question.id)} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-hover">
                  <span className="w-8 shrink-0 font-semibold num">Q{i + 1}</span>
                  <span className="min-w-0 flex-1 truncate t-small">{topicTitle(r.question.topicId)}</span>
                  <span className="t-small num">
                    {r.awarded.filter(Boolean).length}/{r.awarded.length}
                  </span>
                  <span className="hidden w-32 sm:block">{r.skipped ? <span className="text-muted t-caption">Not answered</span> : <VerdictBadge verdict={r.v} />}</span>
                  <ChevronDown className={cx('size-4 text-muted transition-transform', expanded && 'rotate-180')} aria-hidden />
                </button>
                {expanded && (
                  <div className="space-y-4 border-t border-line px-4 py-4 sm:px-6">
                    <div className="reading">
                      <RichText>{r.question.stem}</RichText>
                    </div>
                    <div>
                      <div className="text-muted t-caption">Your answer</div>
                      <div className="mt-1 whitespace-pre-wrap">
                        {r.item.answer ? (
                          r.question.options ? (
                            <>
                              {r.item.answer} — <RichText>{r.question.options.find((o) => o.id === r.item.answer)?.text ?? ''}</RichText>
                            </>
                          ) : (
                            r.item.answer
                          )
                        ) : (
                          <span className="text-muted">{r.skipped ? 'Not answered' : 'Not recorded'}</span>
                        )}
                      </div>
                    </div>
                    <MarkingPoints points={r.question.points} awarded={r.awarded} />
                    <div className="rounded-md bg-sunken px-4 py-3">
                      <div className="text-muted t-caption">Model answer</div>
                      <div className="mt-1 reading">
                        <RichText>{r.question.modelAnswer}</RichText>
                      </div>
                      <p className="mt-2 text-ink-2 t-small">
                        <RichText>{r.question.explanation}</RichText>
                      </p>
                    </div>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      </section>
    </Page>
  )
}
