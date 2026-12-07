import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { AccuracyChart, HoursChart } from '@/components/academic/TrendCharts'
import { Page } from '@/components/shell/AppShell'
import { ButtonLink, Segmented } from '@/components/ui/controls'
import { Code, EmptyState, Figure, PageHeader, ProgressBar, SectionTitle } from '@/components/ui/display'
import { topicsFor, SYLLABUS } from '@/data/syllabus'
import { shortDate } from '@/lib/date'
import { cx, pct, sum } from '@/lib/utils'
import { SKILL_LABEL, STATUS_LABEL, mastery, recommendations, statusOf, studyable, subjectSummary, totals, weekly, type Status } from '@/services/insights'
import { useApp } from '@/store/store'
import type { Skill } from '@/types'

const STATUSES: Status[] = ['strong', 'developing', 'weak', 'new']
const SWATCH: Record<Status, string> = { strong: 'bg-good', developing: 'bg-warn', weak: 'bg-bad', new: 'bg-line-2' }
const CELL: Record<Status, string> = {
  strong: 'border-good/30 bg-good-soft',
  developing: 'border-warn/30 bg-warn-soft',
  weak: 'border-bad/40 bg-bad-soft',
  new: 'border-dashed border-line-2 bg-surface',
}

function TopicMap() {
  const state = useApp()
  const subjects = studyable(state)
  const [only, setOnly] = useState<Status | null>(null)

  const all = subjects.flatMap((s) => topicsFor(s.content).map((t) => statusOf(mastery(state.topicStats[t.id]))))
  const counts = Object.fromEntries(STATUSES.map((s) => [s, all.filter((x) => x === s).length])) as Record<Status, number>

  return (
    <section className="mt-10" aria-labelledby="topic-map">
      <SectionTitle id="topic-map" aside="Marks secured per topic">
        Topic intelligence
      </SectionTitle>
      <div className="panel p-4 sm:p-5">
        <div className="flex h-2 gap-0.5 overflow-hidden rounded-full" role="img" aria-label={STATUSES.map((s) => `${STATUS_LABEL[s]}: ${counts[s]} topics`).join(', ')}>
          {STATUSES.filter((s) => counts[s]).map((s) => (
            <span key={s} className={SWATCH[s]} style={{ flexGrow: counts[s] }} />
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Highlight topics by status">
          {STATUSES.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={only === s}
              onClick={() => setOnly(only === s ? null : s)}
              className={cx('flex h-8 items-center gap-2 rounded-sm border px-2.5 t-small pointer-coarse:h-10', only === s ? 'border-ink' : 'border-line hover:border-line-2')}
            >
              <span className={cx('size-2.5 rounded-[2px]', SWATCH[s])} aria-hidden />
              <span>{STATUS_LABEL[s]}</span>
              <span className="font-semibold num">{counts[s]}</span>
            </button>
          ))}
        </div>

        <div className="mt-5 space-y-6">
          {subjects.map((subject) => (
            <div key={subject.id}>
              <h3 className="mb-2 font-semibold">
                {subject.name} <Code className="font-normal text-muted">{subject.code}</Code>
              </h3>
              <div className="space-y-2">
                {SYLLABUS[subject.content!].map((unit) => (
                  <div key={unit.id} className="grid grid-cols-1 gap-x-4 gap-y-1 md:grid-cols-[11rem_minmax(0,1fr)]">
                    <div className="text-muted t-caption md:pt-2">{unit.title}</div>
                    <ul className="flex flex-wrap gap-1.5">
                      {unit.topics.map((t) => {
                        const value = mastery(state.topicStats[t.id])
                        const status = statusOf(value)
                        return (
                          <li key={t.id}>
                            <Link
                              to={`/subjects/${subject.id}/topics/${t.id}`}
                              title={`${t.title}: ${STATUS_LABEL[status]}`}
                              className={cx(
                                'flex min-h-9 items-center gap-2 rounded-sm border px-2.5 py-1 transition-opacity t-small hover:underline',
                                CELL[status],
                                only && only !== status && 'opacity-25',
                              )}
                            >
                              <span>{t.title}</span>
                              <span className="font-mono font-medium t-caption">{value === null ? '–' : pct(value)}</span>
                              <span className="sr-only">{STATUS_LABEL[status]}</span>
                            </Link>
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <p className="mt-5 border-t border-line pt-3 text-muted t-caption">Strong is 75% of marks or more, developing 55 to 74%, needs work below 55%.</p>
      </div>
    </section>
  )
}

function Trends() {
  const state = useApp()
  const [range, setRange] = useState<'4' | '12'>('12')
  const [table, setTable] = useState(false)
  const data = weekly(state.activity, Number(range))

  return (
    <section className="mt-10" aria-labelledby="trends">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 id="trends" className="t-heading">
          Over time
        </h2>
        <div className="flex flex-wrap gap-2">
          <Segmented
            label="Time range"
            size="sm"
            value={range}
            onChange={setRange}
            options={[
              { value: '4', label: '4 weeks' },
              { value: '12', label: '12 weeks' },
            ]}
          />
          <Segmented
            label="Show as"
            size="sm"
            value={table ? 'table' : 'chart'}
            onChange={(v) => setTable(v === 'table')}
            options={[
              { value: 'chart', label: 'Charts' },
              { value: 'table', label: 'Table' },
            ]}
          />
        </div>
      </div>

      {table ? (
        <div className="panel scroll-quiet overflow-x-auto">
          <table className="w-full text-left t-small num">
            <thead>
              <tr className="border-b border-line text-muted">
                {['Week of', 'Accuracy', 'Study hours', 'Questions'].map((h) => (
                  <th key={h} scope="col" className="px-4 py-2.5 font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...data].reverse().map((w) => (
                <tr key={w.start} className="border-b border-line last:border-0">
                  <th scope="row" className="px-4 py-2 font-normal">
                    {w.label}
                  </th>
                  <td className="px-4 py-2">{w.accuracy === null ? '–' : `${w.accuracy}%`}</td>
                  <td className="px-4 py-2">{w.hours}</td>
                  <td className="px-4 py-2">{w.questions}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <figure className="panel min-w-0 p-4">
            <figcaption className="mb-2 font-medium t-small">
              Accuracy by week <span className="font-normal text-muted">· share of marks secured</span>
            </figcaption>
            <AccuracyChart data={data} />
          </figure>
          <figure className="panel min-w-0 p-4">
            <figcaption className="mb-2 font-medium t-small">
              Study hours by week <span className="font-normal text-muted">· current week still open</span>
            </figcaption>
            <HoursChart data={data} />
          </figure>
        </div>
      )}
    </section>
  )
}

export default function Progress() {
  const state = useApp()
  const subjects = studyable(state)
  const overall = totals(state.activity)
  const summaries = subjects.map((s) => ({ subject: s, ...subjectSummary(s, state.topicStats), target: state.subjects.find((x) => x.subjectId === s.id)?.targetGrade }))
  const completed = sum(summaries.map((s) => s.completed))
  const topicTotal = sum(summaries.map((s) => s.total))
  const skills = (Object.keys(SKILL_LABEL) as Skill[])
    .map((k) => ({ key: k, ...state.skillStats[k] }))
    .filter((s) => s.available > 0)
    .sort((a, b) => b.earned / b.available - a.earned / a.available)
  const advice = recommendations(state)
  const started = overall.questions > 0 || overall.minutes > 0

  if (!started) {
    return (
      <Page>
        <PageHeader title="My progress" />
        <div className="panel">
          <EmptyState
            title="Nothing to measure yet"
            description="Answer a few questions or finish a study session. Your accuracy, topic map and trends appear here from real activity only."
            action={
              <>
                <ButtonLink variant="primary" to="/practice">
                  Start practising
                </ButtonLink>
                <ButtonLink to="/planner">Plan a session</ButtonLink>
              </>
            }
          />
        </div>
        {subjects.length > 0 && <TopicMap />}
      </Page>
    )
  }

  return (
    <Page>
      <PageHeader title="My progress" description={state.isDemo ? 'A sample record for the demonstration student.' : 'Built from the questions you answer and the sessions you complete.'} />

      <div className="panel grid grid-cols-2 gap-px overflow-hidden !bg-line sm:grid-cols-3 lg:grid-cols-5">
        {[
          <Figure label="Questions attempted" value={overall.questions.toLocaleString('en-GB')} />,
          <Figure label="Average accuracy" value={overall.accuracy === null ? '–' : pct(overall.accuracy)} note="of available marks" />,
          <Figure label="Papers completed" value={state.paperLog.length} />,
          <Figure label="Study hours" value={Math.round(overall.minutes / 60)} />,
          <Figure label="Topics completed" value={completed} note={`of ${topicTotal}`} />,
        ].map((figure, i) => (
          <div key={i} className={cx('bg-surface px-4 py-4', i === 4 && 'col-span-2 sm:col-span-2 lg:col-span-1')}>
            {figure}
          </div>
        ))}
      </div>

      <section className="mt-10" aria-labelledby="by-subject">
        <SectionTitle id="by-subject">Subject performance</SectionTitle>
        <ul className="panel divide-y divide-line">
          {summaries.map((s) => (
            <li key={s.subject.id}>
              <Link to={`/subjects/${s.subject.id}?tab=progress`} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 gap-y-2 px-4 py-4 hover:bg-hover md:grid-cols-[14rem_minmax(0,1fr)_6rem_6rem_1rem]">
                <div className="min-w-0">
                  <div className="truncate font-semibold">{s.subject.name}</div>
                  <div className="text-muted t-caption">
                    <Code>{s.subject.code}</Code> · target {s.target}
                  </div>
                </div>
                <div className="order-3 col-span-2 md:order-none md:col-span-1">
                  <div className="mb-1 flex justify-between text-muted t-caption">
                    <span>Syllabus covered</span>
                    <span className="num">{pct(s.progress)}</span>
                  </div>
                  <ProgressBar value={s.progress} label={`${s.subject.name} syllabus covered`} />
                </div>
                <div className="text-right">
                  <div className="font-semibold num">{s.accuracy === null ? '–' : pct(s.accuracy)}</div>
                  <div className="text-muted t-caption">accuracy</div>
                </div>
                <div className="hidden text-right md:block">
                  <div className="font-semibold num">
                    {s.completed}/{s.total}
                  </div>
                  <div className="text-muted t-caption">topics done</div>
                </div>
                <ChevronRight className="hidden size-4 text-faint md:block" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <TopicMap />
      <Trends />

      <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-10 lg:grid-cols-2">
        <section>
          <SectionTitle>Marks secured by question type</SectionTitle>
          {skills.length ? (
            <dl className="panel space-y-4 p-4 sm:p-5">
              {skills.map((s) => (
                <div key={s.key} className="grid grid-cols-[6.5rem_minmax(0,1fr)_3rem] items-center gap-3">
                  <dt className="t-small">{SKILL_LABEL[s.key]}</dt>
                  <dd className="h-4" title={`${s.earned} of ${s.available} marks`}>
                    <div className="h-full rounded-r-xs bg-[var(--chart)]" style={{ width: pct(s.earned / s.available) }} />
                  </dd>
                  <dd className="text-right font-semibold t-small num">{pct(s.earned / s.available)}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="text-muted">Answer practice questions to see which kind costs you marks.</p>
          )}
        </section>

        <section>
          <SectionTitle>Papers completed</SectionTitle>
          {state.paperLog.length ? (
            <ul className="panel divide-y divide-line">
              {[...state.paperLog]
                .sort((a, b) => b.date.localeCompare(a.date))
                .slice(0, 6)
                .map((p, i) => (
                  <li key={i} className="flex items-center gap-3 px-4 py-2.5">
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-medium t-small">{p.label}</div>
                      <div className="text-muted t-caption">{shortDate(p.date)}</div>
                    </div>
                    <span className="text-muted t-small num">
                      {p.earned}/{p.available}
                    </span>
                    <span className="w-11 text-right font-semibold t-small num">{pct(p.earned / p.available)}</span>
                  </li>
                ))}
            </ul>
          ) : (
            <p className="text-muted">No full papers recorded yet.</p>
          )}
        </section>
      </div>

      {advice.length > 0 && (
        <section className="mt-10">
          <SectionTitle aside={state.isDemo ? 'Calculated from sample data' : 'Calculated from your record'}>What to do next</SectionTitle>
          <ol className="panel divide-y divide-line">
            {advice.map((r) => (
              <li key={r.title} className="flex flex-wrap items-center gap-x-6 gap-y-2 px-4 py-4">
                <div className="min-w-0 flex-1 basis-72">
                  <div className="font-semibold">{r.title}</div>
                  <p className="text-muted t-small">{r.detail}</p>
                </div>
                <ButtonLink size="sm" to={r.action.to}>
                  {r.action.label}
                </ButtonLink>
              </li>
            ))}
          </ol>
        </section>
      )}
    </Page>
  )
}
