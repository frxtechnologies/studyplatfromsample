import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ChevronRight, Download, FileText } from 'lucide-react'
import { Page } from '@/components/shell/AppShell'
import { Button, ButtonLink, SearchInput } from '@/components/ui/controls'
import { Badge, Code, EmptyState, Figure, MasteryStrip, PageHeader, ProgressBar, SectionTitle, StatusBadge, Tabs } from '@/components/ui/display'
import { DOC_LABEL, SAMPLE_PAPERS, paperRef, pdfPath, seriesLabel } from '@/data/papers'
import { QUESTIONS } from '@/data/questions'
import { KIND_LABEL, RESOURCES } from '@/data/resources'
import { levelLabel, subjectById } from '@/data/subjects'
import { SYLLABUS, topicsFor } from '@/data/syllabus'
import { daysBetween, fullDate, relativeDay, shortDate, todayKey } from '@/lib/date'
import { cx, pct, plural, sum } from '@/lib/utils'
import { examDates } from '@/services/exams'
import { mastery, statusOf, subjectSummary, STATUS_LABEL, type Status } from '@/services/insights'
import { addSubject, startPractice } from '@/store/actions'
import { useApp } from '@/store/store'
import type { AppState, DocType, Subject, Topic } from '@/types'

const TABS = [
  { value: 'overview', label: 'Overview' },
  { value: 'syllabus', label: 'Syllabus' },
  { value: 'papers', label: 'Past papers' },
  { value: 'practice', label: 'Practice' },
  { value: 'schemes', label: 'Marking schemes' },
  { value: 'resources', label: 'Resources' },
  { value: 'performance', label: 'Performance' },
] as const
type Tab = (typeof TABS)[number]['value']

function TopicRow({ subject, topic, state }: { subject: Subject; topic: Topic; state: AppState }) {
  const stat = state.topicStats[topic.id]
  const value = mastery(stat)
  const status = statusOf(value)
  return (
    <li>
      <Link
        to={`/subjects/${subject.id}/topics/${topic.id}`}
        className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 gap-y-1.5 px-4 py-3 hover:bg-hover md:grid-cols-[minmax(0,1fr)_7rem_auto_5.5rem_1rem]"
      >
        <span className="min-w-0">
          <span className="block font-medium">{topic.title}</span>
          <span className="block text-muted t-caption md:truncate">{topic.summary}</span>
        </span>
        <span className="hidden items-center gap-2 md:flex">
          <ProgressBar value={stat?.coverage ?? 0} tone="ink" label={`${topic.title} covered`} className="flex-1" />
          <span className="w-8 text-right t-caption num">{pct(stat?.coverage ?? 0)}</span>
        </span>
        <MasteryStrip value={value} status={status} className="max-md:hidden" />
        <StatusBadge status={status} />
        <ChevronRight className="hidden size-4 text-faint md:block" aria-hidden />
      </Link>
    </li>
  )
}

function SyllabusTab({ subject, state }: { subject: Subject; state: AppState }) {
  const [query, setQuery] = useState('')
  const [closed, setClosed] = useState<string[]>([])
  const q = query.toLowerCase().trim()
  const units = SYLLABUS[subject.content!]
    .map((u) => ({ ...u, topics: u.topics.filter((t) => !q || `${t.title} ${t.summary}`.toLowerCase().includes(q)) }))
    .filter((u) => u.topics.length)

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <SearchInput value={query} onChange={setQuery} label="Search the syllabus" placeholder="Find a topic" className="w-full sm:w-72" />
        <Button variant="ghost" size="sm" onClick={() => setClosed(closed.length ? [] : units.map((u) => u.id))}>
          {closed.length ? 'Expand all' : 'Collapse all'}
        </Button>
        <p className="ml-auto text-muted t-caption">Illustrative topic map. Check the official syllabus for your exam year.</p>
      </div>
      <div className="space-y-3">
        {units.map((u) => {
          const open = q ? true : !closed.includes(u.id)
          const number = SYLLABUS[subject.content!].findIndex((x) => x.id === u.id) + 1
          return (
            <section key={u.id} className="panel overflow-hidden">
              <h2>
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setClosed((c) => (c.includes(u.id) ? c.filter((x) => x !== u.id) : [...c, u.id]))}
                  className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-hover"
                >
                  <ChevronRight className={cx('size-4 text-muted transition-transform', open && 'rotate-90')} aria-hidden />
                  <span className="w-5 font-mono text-muted t-small">{number}</span>
                  <span className="flex-1 t-heading">{u.title}</span>
                  <span className="text-muted t-caption">{plural(u.topics.length, 'topic')}</span>
                </button>
              </h2>
              {open && (
                <ul className="divide-y divide-line border-t border-line">
                  {u.topics.map((t) => (
                    <TopicRow key={t.id} subject={subject} topic={t} state={state} />
                  ))}
                </ul>
              )}
            </section>
          )
        })}
        {!units.length && <EmptyState title="No topic matches" description={`Nothing in this syllabus mentions “${query}”.`} />}
      </div>
    </div>
  )
}

function Overview({ subject, state, go }: { subject: Subject; state: AppState; go: (t: Tab) => void }) {
  const summary = subjectSummary(subject, state.topicStats)
  const papers = state.paperLog.filter((p) => p.subjectId === subject.id)
  const topics = topicsFor(subject.content)
  const weakest = topics
    .map((t) => ({ t, v: mastery(state.topicStats[t.id]) }))
    .filter((x): x is { t: Topic; v: number } => x.v !== null)
    .sort((a, b) => a.v - b.v)[0]
  const fresh = topics.find((t) => !state.topicStats[t.id]?.coverage)
  const exam = examDates([subject], state.profile.examSeries)[0]

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 gap-x-6 gap-y-4 border-b border-line pb-6 md:grid-cols-4">
        <Figure label="Syllabus covered" value={pct(summary.progress)} note={`${summary.completed} of ${summary.total} topics complete`} />
        <Figure label="Marks secured" value={summary.accuracy === null ? '—' : pct(summary.accuracy)} note="Across all practice" />
        <Figure label="Papers completed" value={papers.length} note={papers.length ? `Latest ${pct(papers[papers.length - 1].earned / papers[papers.length - 1].available)}` : 'None yet'} />
        <Figure label="Exam" value={exam ? `${daysBetween(todayKey(), exam.date)} days` : '—'} note={exam ? `${fullDate(exam.date)}, sample date` : 'Set your exam series'} />
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section>
          <SectionTitle aside={<button type="button" className="text-accent hover:underline" onClick={() => go('syllabus')}>Open syllabus</button>}>
            Units
          </SectionTitle>
          <ul className="panel divide-y divide-line">
            {SYLLABUS[subject.content!].map((u) => {
              const coverage = sum(u.topics.map((t) => state.topicStats[t.id]?.coverage ?? 0)) / u.topics.length
              const earned = sum(u.topics.map((t) => state.topicStats[t.id]?.earned ?? 0))
              const available = sum(u.topics.map((t) => state.topicStats[t.id]?.available ?? 0))
              return (
                <li key={u.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 gap-y-2 px-4 py-3.5 sm:grid-cols-[minmax(0,1fr)_10rem_5rem]">
                  <div>
                    <div className="font-medium">{u.title}</div>
                    <div className="text-muted t-caption">{u.topics.map((t) => t.title).slice(0, 3).join(', ')}</div>
                  </div>
                  <div className="order-last col-span-2 flex items-center gap-3 sm:order-none sm:col-span-1">
                    <ProgressBar value={coverage} tone="ink" label={`${u.title} covered`} className="flex-1" />
                    <span className="w-9 text-right t-small num">{pct(coverage)}</span>
                  </div>
                  <div className="text-right text-muted t-caption num">{available ? `${pct(earned / available)} marks` : 'No marks'}</div>
                </li>
              )
            })}
          </ul>
        </section>

        <section>
          <SectionTitle>Next up</SectionTitle>
          <div className="space-y-3">
            {weakest && (
              <div className="panel p-4">
                <div className="text-muted t-caption">Costing you the most marks</div>
                <div className="mt-1 font-semibold">{weakest.t.title}</div>
                <div className="mt-2 flex items-center gap-2">
                  <MasteryStrip value={weakest.v} status={statusOf(weakest.v)} />
                  <span className="t-small num">{pct(weakest.v)}</span>
                </div>
                <ButtonLink size="sm" variant="primary" className="mt-3" to={`/practice?topic=${weakest.t.id}`}>
                  Practise
                </ButtonLink>
              </div>
            )}
            {fresh && (
              <div className="panel p-4">
                <div className="text-muted t-caption">Not started</div>
                <div className="mt-1 font-semibold">{fresh.title}</div>
                <p className="mt-0.5 text-muted t-small">{fresh.summary}</p>
                <ButtonLink size="sm" className="mt-3" to={`/subjects/${subject.id}/topics/${fresh.id}`}>
                  Open topic
                </ButtonLink>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}

function PapersTab({ subject, docs }: { subject: Subject; docs: DocType[] }) {
  const sets = SAMPLE_PAPERS.filter((p) => p.subjectId === subject.id)
  const rows = sets.flatMap((p) => p.docTypes.filter((d) => docs.includes(d)).map((d) => ({ p, d })))
  return (
    <div>
      {rows.length ? (
        <ul className="panel divide-y divide-line">
          {rows.map(({ p, d }) => (
            <li key={`${p.id}-${d}`} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
              <FileText className="size-5 shrink-0 text-muted" aria-hidden />
              <div className="min-w-0 flex-1">
                <div className="font-medium">
                  <Code>{paperRef(p)}</Code> · {DOC_LABEL[d]}
                </div>
                <div className="text-muted t-caption">
                  {seriesLabel(p)} · {p.title} · {p.totalMarks} marks
                </div>
              </div>
              <Badge>Sample</Badge>
              <div className="flex gap-1.5">
                <ButtonLink size="sm" to={`/past-papers/${p.id}?doc=${d}`}>
                  View
                </ButtonLink>
                <a
                  href={pdfPath(p.id, d)}
                  download
                  aria-label={`Download ${paperRef(p)} ${DOC_LABEL[d]} PDF`}
                  className="grid size-8 place-items-center rounded-md border border-line-2 text-muted hover:bg-hover hover:text-ink pointer-coarse:size-10"
                >
                  <Download className="size-4" aria-hidden />
                </a>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="panel">
          <EmptyState title="No sample documents for this subject" description="The library lists how papers are organised, but this prototype includes no document for it." />
        </div>
      )}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-muted t-caption">Sample documents are written by Parhai. They are not Cambridge papers or marking schemes.</p>
        <ButtonLink size="sm" variant="ghost" to={`/past-papers?subject=${subject.code}`}>
          Open in the library
        </ButtonLink>
      </div>
    </div>
  )
}

function PracticeTab({ subject, state }: { subject: Subject; state: AppState }) {
  const navigate = useNavigate()
  const questions = QUESTIONS.filter((q) => q.content === subject.content)
  const byTopic = topicsFor(subject.content)
    .map((t) => ({ t, qs: questions.filter((q) => q.topicId === t.id) }))
    .filter((x) => x.qs.length)

  const quick = () => {
    // Weakest topics first, so a quick set is spent where it matters.
    const ordered = [...questions].sort(
      (a, b) => (mastery(state.topicStats[a.topicId]) ?? 0.6) - (mastery(state.topicStats[b.topicId]) ?? 0.6),
    )
    startPractice(subject.id, ordered.slice(0, 5).map((q) => q.id))
    navigate('/practice/session')
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted">{plural(questions.length, 'question')} written for this subject.</p>
        <div className="flex gap-2">
          <Button variant="primary" onClick={quick}>
            Practise 5 from weak topics
          </Button>
          <ButtonLink to={`/practice?subject=${subject.id}`}>Build a set</ButtonLink>
        </div>
      </div>
      <ul className="panel divide-y divide-line">
        {byTopic.map(({ t, qs }) => (
          <li key={t.id} className="flex items-center gap-4 px-4 py-3">
            <div className="min-w-0 flex-1">
              <div className="font-medium">{t.title}</div>
              <div className="text-muted t-caption">
                {plural(qs.length, 'question')} · {sum(qs.map((q) => q.points.length))} marks
              </div>
            </div>
            <StatusBadge status={statusOf(mastery(state.topicStats[t.id]))} />
            <ButtonLink size="sm" to={`/practice?topic=${t.id}`}>
              Practise
            </ButtonLink>
          </li>
        ))}
      </ul>
    </div>
  )
}

function ResourcesTab({ subject }: { subject: Subject }) {
  const list = RESOURCES.filter((r) => r.content === subject.content || r.content === 'general')
  return (
    <ul className="panel divide-y divide-line">
      {list.map((r) => (
        <li key={r.id}>
          <Link to={`/resources/${r.id}`} className="flex items-center gap-4 px-4 py-3 hover:bg-hover">
            <div className="min-w-0 flex-1">
              <div className="font-medium">{r.title}</div>
              <div className="text-muted t-caption">{r.summary}</div>
            </div>
            <span className="hidden shrink-0 text-muted t-caption sm:block">
              {KIND_LABEL[r.kind]} · {r.minutes} min
            </span>
            <ChevronRight className="size-4 shrink-0 text-faint" aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  )
}

function PerformanceTab({ subject, state }: { subject: Subject; state: AppState }) {
  const topics = topicsFor(subject.content).map((t) => {
    const value = mastery(state.topicStats[t.id])
    return { t, value, status: statusOf(value) }
  })
  const papers = state.paperLog.filter((p) => p.subjectId === subject.id)
  const groups: Status[] = ['weak', 'developing', 'strong', 'new']

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="space-y-5">
        {groups.map((g) => {
          const rows = topics.filter((x) => x.status === g).sort((a, b) => (a.value ?? 0) - (b.value ?? 0))
          if (!rows.length) return null
          return (
            <section key={g}>
              <SectionTitle aside={plural(rows.length, 'topic')}>{STATUS_LABEL[g]}</SectionTitle>
              <ul className="panel divide-y divide-line">
                {rows.map(({ t, value, status }) => (
                  <li key={t.id}>
                    <Link to={`/subjects/${subject.id}/topics/${t.id}`} className="flex items-center gap-4 px-4 py-2.5 hover:bg-hover">
                      <span className="min-w-0 flex-1 truncate">{t.title}</span>
                      <MasteryStrip value={value} status={status} />
                      <span className="w-10 text-right t-small num">{value === null ? '—' : pct(value)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>
      <section>
        <SectionTitle>Paper scores</SectionTitle>
        {papers.length ? (
          <ul className="panel divide-y divide-line">
            {[...papers].reverse().map((p) => (
              <li key={p.date + p.label} className="px-4 py-3">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="truncate t-small">{p.label}</span>
                  <span className="font-semibold num">
                    {p.earned}/{p.available}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center gap-3">
                  <ProgressBar value={p.earned / p.available} label={`${p.label} score`} className="flex-1" />
                  <span className="text-muted t-caption num">{shortDate(p.date)}</span>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="panel">
            <EmptyState title="No papers yet" description="Completed papers will appear here with their scores." />
          </div>
        )}
      </section>
    </div>
  )
}

export default function SubjectWorkspace() {
  const { subjectId = '' } = useParams()
  const state = useApp()
  const [params, setParams] = useSearchParams()
  const subject = subjectById(subjectId)
  const requested = params.get('tab') as Tab | null
  const tab: Tab = TABS.some((t) => t.value === requested) ? requested! : 'overview'
  const go = (t: Tab) => setParams(t === 'overview' ? {} : { tab: t }, { replace: true })

  if (!subject) {
    return (
      <Page>
        <EmptyState title="Subject not found" action={<ButtonLink to="/subjects">My subjects</ButtonLink>} />
      </Page>
    )
  }

  const added = state.subjects.some((s) => s.subjectId === subject.id)
  const summary = subjectSummary(subject, state.topicStats)

  return (
    <Page>
      <PageHeader
        className="!mb-5"
        eyebrow={
          <>
            <Link to="/subjects" className="hover:text-ink hover:underline">
              My subjects
            </Link>{' '}
            / <Code>{subject.code}</Code>
          </>
        }
        title={subject.name}
        description={`Cambridge ${levelLabel(subject.level)}${summary.lastStudied ? ` · last studied ${relativeDay(summary.lastStudied).toLowerCase()}` : ''}`}
        actions={
          !added ? (
            <Button variant="primary" onClick={() => addSubject(subject.id)}>
              Add to my subjects
            </Button>
          ) : subject.content ? (
            <>
              <ButtonLink to={`/tutor?subject=${subject.id}`}>Ask AI Tutor</ButtonLink>
              <ButtonLink variant="primary" to={`/practice?subject=${subject.id}`}>
                Practise
              </ButtonLink>
            </>
          ) : undefined
        }
      />

      {!subject.content ? (
        <div className="panel">
          <EmptyState
            title="Content for this subject is not in the prototype"
            description="The topic map, questions and resources shown for Mathematics, Physics, Chemistry and Computer Science illustrate how this workspace will fill."
            action={<ButtonLink to="/subjects">Back to my subjects</ButtonLink>}
          />
        </div>
      ) : (
        <>
          <Tabs label={`${subject.name} sections`} value={tab} onChange={go} tabs={[...TABS]} className="mb-6" />
          <div role="tabpanel" aria-label={TABS.find((t) => t.value === tab)!.label}>
            {tab === 'overview' && <Overview subject={subject} state={state} go={go} />}
            {tab === 'syllabus' && <SyllabusTab subject={subject} state={state} />}
            {tab === 'papers' && <PapersTab subject={subject} docs={['qp', 'er']} />}
            {tab === 'practice' && <PracticeTab subject={subject} state={state} />}
            {tab === 'schemes' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-sunken px-4 py-3">
                  <p className="t-small">New to marking schemes? Learn what M, A and B marks mean first.</p>
                  <ButtonLink size="sm" to="/resources/mark-codes">
                    Read the guide
                  </ButtonLink>
                </div>
                <PapersTab subject={subject} docs={['ms']} />
              </div>
            )}
            {tab === 'resources' && <ResourcesTab subject={subject} />}
            {tab === 'performance' && <PerformanceTab subject={subject} state={state} />}
          </div>
        </>
      )}
    </Page>
  )
}
