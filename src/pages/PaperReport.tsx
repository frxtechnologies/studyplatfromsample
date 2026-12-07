import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ChevronDown, Info, Printer } from 'lucide-react'
import { MarkingPoints } from '@/components/academic/MarkingPoints'
import { RichText } from '@/components/academic/RichText'
import { Page } from '@/components/shell/AppShell'
import { Button, ButtonLink, Segmented } from '@/components/ui/controls'
import { Badge, Code, EmptyState, MarkStrip, PageHeader, SectionTitle, VerdictBadge } from '@/components/ui/display'
import { SAMPLE_PATTERNS } from '@/data/checker'
import { paperById, paperRef, seriesLabel } from '@/data/papers'
import { subjectById } from '@/data/subjects'
import { topicTitle } from '@/data/syllabus'
import { fullDate, toKey } from '@/lib/date'
import { cx, pct, sum } from '@/lib/utils'
import { verdict, type Verdict } from '@/services/marking'
import { useApp } from '@/store/store'

type Filter = 'all' | 'partial' | 'incorrect' | 'correct'

export default function PaperReport() {
  const { reportId } = useParams()
  const state = useApp()
  const report = state.reports.find((r) => r.id === reportId)
  const paper = report && paperById(report.paperSetId)
  const [open, setOpen] = useState<number | null>(null)
  const [filter, setFilter] = useState<Filter>('all')

  if (!report || !paper?.questions) {
    return (
      <Page>
        <EmptyState title="Report not found" action={<ButtonLink to="/paper-checker">Paper checker</ButtonLink>} />
      </Page>
    )
  }

  const questions = paper.questions.map((q) => {
    const parts = q.parts.map((part) => {
      const result = report.parts.find((p) => p.questionNumber === q.number && p.label === part.label)
      return {
        part,
        answer: result?.answer ?? '',
        feedback: result?.feedback ?? 'No answer found for this part.',
        improved: result?.improved,
        awarded: part.points.map((_, i) => result?.awarded[i] ?? false),
      }
    })
    const awarded = parts.flatMap((p) => p.awarded)
    return { q, parts, awarded, got: awarded.filter(Boolean).length, v: verdict(awarded) }
  })

  const earned = sum(questions.map((q) => q.got))
  const available = sum(questions.map((q) => q.awarded.length))
  const count = (v: Verdict) => questions.filter((q) => q.v === v).length
  const weak = [...questions].filter((q) => q.got / q.awarded.length < 0.7).sort((a, b) => a.got / a.awarded.length - b.got / b.awarded.length)
  const weakTopics = [...new Set(weak.map((q) => q.q.topicId))]
  const shown = questions.filter((q) => filter === 'all' || q.v === filter)

  const reveal = (n: number) => {
    setFilter('all')
    setOpen(n)
    requestAnimationFrame(() => document.getElementById(`question-${n}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }

  const practise = `/practice?topics=${weakTopics.join(',')}`

  return (
    <Page width="narrow">
      <PageHeader
        className="print:!mb-4"
        eyebrow={
          <Link to="/paper-checker" className="hover:text-ink hover:underline print:hidden">
            Paper checker
          </Link>
        }
        title="Assessment report"
        actions={
          <div className="flex gap-2 print:hidden">
            <Button icon={<Printer className="size-4" aria-hidden />} onClick={() => window.print()}>
              Print
            </Button>
            <ButtonLink to="/paper-checker">Check another</ButtonLink>
          </div>
        }
      />

      <div role="note" className="mb-4 flex gap-3 rounded-lg border border-accent-line bg-accent-soft px-4 py-3">
        <Info className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
        <p className="t-small">
          <b>Sample assessment.</b>{' '}
          {report.source === 'upload'
            ? 'Your file was not read. The answers and marks below belong to the sample script.'
            : 'The answers below were written to demonstrate the report.'}{' '}
          Criteria are Parhai’s own for its sample paper, not an official Cambridge marking scheme, and this does not change your progress.
        </p>
      </div>

      <article className="panel overflow-hidden">
        <dl className="grid grid-cols-2 gap-px bg-line sm:grid-cols-4">
          {[
            ['Paper', <><Code>{paperRef(paper)}</Code> {subjectById(paper.subjectId)?.name}</>],
            ['Series', `${seriesLabel(paper)} (sample)`],
            ['Candidate', report.source === 'sample-script' ? 'Sample script' : `${state.profile.firstName} ${state.profile.lastName}`.trim()],
            ['Checked', fullDate(toKey(new Date(report.createdAt)))],
          ].map(([k, v], i) => (
            <div key={i} className="bg-surface px-4 py-3">
              <dt className="text-muted t-caption">{k}</dt>
              <dd className="mt-0.5 font-medium t-small">{v}</dd>
            </div>
          ))}
        </dl>

        <div className="border-t border-line p-5 sm:p-7">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="flex items-end gap-6">
              <div>
                <div className="text-muted t-small">Total marks</div>
                <div className="text-[3.5rem] leading-none font-semibold tracking-[-0.045em] num">
                  {earned}
                  <span className="text-faint"> / {available}</span>
                </div>
              </div>
              <div className="pb-1">
                <div className="t-title num">{pct(earned / available)}</div>
                <div className="text-muted t-caption">percentage</div>
              </div>
            </div>
            <dl className="flex gap-6">
              {(
                [
                  ['Correct', count('correct'), 'text-good'],
                  ['Partial', count('partial'), 'text-warn'],
                  ['Incorrect', count('incorrect'), 'text-bad'],
                ] as const
              ).map(([k, n, tone]) => (
                <div key={k}>
                  <dt className="text-muted t-caption">{k}</dt>
                  <dd className={cx('t-title num', tone)}>{n}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="mt-7">
            <div className="mb-2 flex justify-between text-muted t-caption">
              <span>Mark map: one tick per mark</span>
              <span className="print:hidden">Select a question to inspect it</span>
            </div>
            <div className="flex flex-wrap gap-x-3 gap-y-3 border-t border-line pt-3">
              {questions.map((q) => (
                <button key={q.q.number} type="button" onClick={() => reveal(q.q.number)} className="rounded-sm p-1 text-left hover:bg-sunken" aria-label={`Question ${q.q.number}, ${q.got} of ${q.awarded.length} marks`}>
                  <MarkStrip awarded={q.awarded} size="lg" />
                  <div className="mt-1 text-muted t-caption num">Q{q.q.number}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </article>

      <section className="mt-9">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="t-heading">Question by question</h2>
          <Segmented
            label="Show questions"
            size="sm"
            className="print:hidden"
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'all', label: 'All' },
              { value: 'partial', label: 'Partial' },
              { value: 'incorrect', label: 'Incorrect' },
              { value: 'correct', label: 'Correct' },
            ]}
          />
        </div>
        <ul className="panel divide-y divide-line overflow-hidden">
          {shown.map(({ q, parts, awarded, got, v }) => {
            const expanded = open === q.number
            const missed = parts.flatMap((p) => p.part.points.filter((_, i) => !p.awarded[i]))
            return (
              <li key={q.number} id={`question-${q.number}`} className="scroll-mt-20">
                <button type="button" aria-expanded={expanded} onClick={() => setOpen(expanded ? null : q.number)} className="flex w-full items-center gap-3 px-4 py-3.5 text-left hover:bg-hover">
                  <span className="w-9 shrink-0 font-semibold num">Q{q.number}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">{topicTitle(q.topicId)}</span>
                    <span className="block text-muted t-caption sm:hidden">{v === 'correct' ? 'Correct' : v === 'partial' ? 'Partially correct' : 'Incorrect'}</span>
                  </span>
                  <MarkStrip awarded={awarded} className="max-md:hidden" />
                  <span className="w-12 text-right font-semibold num">
                    {got}/{awarded.length}
                  </span>
                  <span className="hidden w-36 sm:block">
                    <VerdictBadge verdict={v} />
                  </span>
                  <ChevronDown className={cx('size-4 shrink-0 text-muted transition-transform print:hidden', expanded && 'rotate-180')} aria-hidden />
                </button>

                <div className={cx('border-t border-line bg-canvas px-4 py-5 sm:px-6', expanded ? 'block' : 'hidden print:block')}>
                  <div className="reading mb-4">
                    <RichText>{q.stem}</RichText>
                  </div>
                  <div className="space-y-6">
                    {parts.map(({ part, answer, feedback, improved, awarded: marks }) => {
                      const full = marks.every(Boolean)
                      return (
                        <div key={part.label} className="space-y-3">
                          <div className="flex items-baseline justify-between gap-3">
                            <h3 className="font-semibold">
                              {part.label ? `(${part.label}) ` : ''}
                              <span className="font-normal">
                                <RichText>{part.text}</RichText>
                              </span>
                            </h3>
                            <span className="shrink-0 font-mono t-small">
                              {marks.filter(Boolean).length}/{marks.length}
                            </span>
                          </div>
                          <div>
                            <div className="mb-1 text-muted t-caption">Submitted answer</div>
                            <div className="script-paper rounded-xs border border-line-2 px-4 whitespace-pre-wrap">{answer}</div>
                          </div>
                          <div>
                            <div className="mb-1 flex items-center justify-between gap-2">
                              <span className="text-muted t-caption">Marking criteria</span>
                              <Badge>Parhai sample criteria</Badge>
                            </div>
                            <MarkingPoints points={part.points} awarded={marks} />
                          </div>
                          <div className={cx('rounded-md px-4 py-3', full ? 'bg-good-soft' : 'bg-surface ring-1 ring-line ring-inset')}>
                            <div className="text-muted t-caption">AI-style feedback (sample)</div>
                            <p className="mt-1">{feedback}</p>
                            {!full && (
                              <>
                                <div className="mt-3 text-muted t-caption">Suggested improved answer</div>
                                <div className="mt-1 reading whitespace-pre-line">
                                  <RichText>{improved ?? part.answer}</RichText>
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                  {missed.length > 0 && (
                    <div className="mt-6 border-t border-line pt-4">
                      <div className="font-medium t-small">Missing points</div>
                      <ul className="mt-1 list-disc pl-5 text-ink-2 t-small">
                        {missed.map((p, i) => (
                          <li key={i}>{p.text}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <p className="mt-4 text-muted t-caption">
                    An official marking scheme would appear here, labelled as official and kept apart from the assessment. None is included in this prototype.
                  </p>
                </div>
              </li>
            )
          })}
          {!shown.length && <li className="px-4 py-8 text-center text-muted">No questions in this group.</li>}
        </ul>
      </section>

      <section className="mt-9">
        <SectionTitle>Patterns across the paper</SectionTitle>
        <ul className="panel divide-y divide-line">
          {SAMPLE_PATTERNS.map((p) => (
            <li key={p.title} className="grid grid-cols-1 gap-x-6 gap-y-1 px-5 py-4 sm:grid-cols-[minmax(0,1fr)_auto]">
              <div>
                <div className="font-semibold">{p.title}</div>
                <p className="text-muted t-small">{p.detail}</p>
              </div>
              <div className="font-mono text-ink-2 t-caption sm:text-right">{p.questions}</div>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-9 rounded-lg border border-ink p-5 sm:flex sm:items-center sm:justify-between sm:gap-6">
        <div>
          <h2 className="t-heading">Weak topics from this paper</h2>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {weakTopics.map((id) => (
              <Link key={id} to={`/practice?topic=${id}`}>
                <Badge className="hover:underline">{topicTitle(id)}</Badge>
              </Link>
            ))}
            {!weakTopics.length && <span className="text-muted t-small">None. Every question reached 70% of its marks.</span>}
          </div>
        </div>
        {weakTopics.length > 0 && (
          <ButtonLink variant="primary" size="lg" to={practise} className="mt-4 print:hidden sm:mt-0">
            Practise these weak areas
          </ButtonLink>
        )}
      </section>
    </Page>
  )
}
