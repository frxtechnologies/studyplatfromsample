import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Check, ChevronRight, ClipboardCheck, Files, MessageSquareText, PenLine, TrendingDown, TrendingUp } from 'lucide-react'
import { Page } from '@/components/shell/AppShell'
import { Button, ButtonLink, Segmented } from '@/components/ui/controls'
import { Badge, Code, EmptyState, MasteryStrip, ProgressBar, Ring, SectionTitle, StatusBadge } from '@/components/ui/display'
import { toast } from '@/components/ui/overlay'
import { questionById } from '@/data/questions'
import { levelLabel, subjectById } from '@/data/subjects'
import { topicTitle } from '@/data/syllabus'
import { addDays, daysBetween, greeting, longDate, relativeDay, shortDate, todayKey, weekday } from '@/lib/date'
import { cx, pct } from '@/lib/utils'
import { examDates } from '@/services/exams'
import { attemptedTopics, continueTopic, enrolled, mastery, statusOf, streak, studyable, subjectSummary } from '@/services/insights'
import { toggleSession } from '@/store/actions'
import { useApp } from '@/store/store'
import type { AppState, StudySession } from '@/types'

const ACTIONS = [
  { to: '/tutor', label: 'Ask AI Tutor', note: 'Work through a question', icon: MessageSquareText },
  { to: '/past-papers', label: 'Attempt a past paper', note: 'Browse the library', icon: Files },
  { to: '/paper-checker', label: 'Check my paper', note: 'Get marks back', icon: ClipboardCheck },
  { to: '/practice', label: 'Practise a topic', note: 'Build a short set', icon: PenLine },
]

function QuickActions() {
  return (
    <nav aria-label="Quick actions" className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line lg:grid-cols-4">
      {ACTIONS.map((a) => (
        <Link key={a.to} to={a.to} className="group flex items-center gap-3 bg-surface px-4 py-3.5 transition-colors hover:bg-hover">
          <a.icon className="size-[18px] shrink-0 text-accent" aria-hidden />
          <span className="min-w-0">
            <span className="block font-medium leading-tight">{a.label}</span>
            <span className="hidden truncate text-muted t-caption sm:block">{a.note}</span>
          </span>
        </Link>
      ))}
    </nav>
  )
}

function Today({ state }: { state: AppState }) {
  const today = todayKey()
  const day = state.activity[today]
  const minutes = day?.minutes ?? 0
  const target = state.preferences.dailyMinutes
  const run = streak(state.activity, today)
  const week = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6))

  return (
    <section aria-label="Today" className="grid grid-cols-2 border-y border-line md:grid-cols-[1.4fr_1fr_1fr_1.4fr]">
      <div className="flex items-center gap-3.5 border-line py-4 pr-3">
        <Ring value={minutes / target} label={`${minutes} of ${target} minutes studied today`}>
          {pct(Math.min(1, minutes / target))}
        </Ring>
        <div>
          <div className="text-muted t-caption">Study time today</div>
          <div className="t-title num">
            {minutes} <span className="text-muted t-small font-normal">of {target} min</span>
          </div>
        </div>
      </div>
      <div className="border-l border-line py-4 pr-3 pl-4">
        <div className="text-muted t-caption">Questions completed</div>
        <div className="t-title num">{day?.questions ?? 0}</div>
        <div className="text-muted t-caption">
          {day?.available ? `${day.earned} of ${day.available} marks` : 'No marks yet today'}
        </div>
      </div>
      <div className="border-t border-line py-4 pr-3 md:border-t-0 md:border-l md:pl-4">
        <div className="text-muted t-caption">Topics covered</div>
        <div className="t-title num">{day?.topics.length ?? 0}</div>
        <div className="truncate text-muted t-caption">{day?.topics.length ? day.topics.map(topicTitle).join(', ') : 'Nothing yet'}</div>
      </div>
      <div className="border-t border-l border-line py-4 pl-4 md:border-t-0">
        <div className="text-muted t-caption">Study streak</div>
        <div className="t-title num">
          {run} {run === 1 ? 'day' : 'days'}
        </div>
        <div className="mt-1 flex gap-1" aria-hidden>
          {week.map((d) => (
            <span key={d} title={weekday(d)} className={cx('h-1.5 w-4 rounded-full', state.activity[d]?.minutes ? 'bg-ink' : 'bg-line')} />
          ))}
        </div>
      </div>
    </section>
  )
}

function ContinueLearning({ state }: { state: AppState }) {
  const next = continueTopic(state)

  if (!next) {
    const first = studyable(state)[0]
    return (
      <section className="panel">
        <EmptyState
          title="Start your first topic"
          description="Pick a topic or answer a short set of questions. Parhai remembers where you stopped."
          action={
            <>
              <ButtonLink variant="primary" to={first ? `/subjects/${first.id}?tab=syllabus` : '/subjects'}>
                {first ? `Open the ${first.name} syllabus` : 'Add a subject'}
              </ButtonLink>
              <ButtonLink to="/practice">Practise 5 questions</ButtonLink>
            </>
          }
        />
      </section>
    )
  }

  const { subject, topic, stat } = next
  const value = mastery(stat)
  return (
    <section aria-labelledby="continue" className="panel p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 id="continue" className="font-medium text-muted t-small">
          Continue learning
        </h2>
        <span className="text-muted t-caption">Last studied {relativeDay(stat.lastStudied!).toLowerCase()}</span>
      </div>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div className="min-w-0">
          <div className="t-small text-ink-2">
            {subject.name} · {levelLabel(subject.level)} · <Code>{subject.code}</Code>
          </div>
          <h3 className="mt-1 text-[1.75rem] leading-tight font-semibold tracking-[-0.025em]">{topic.title}</h3>
          <p className="mt-1 max-w-[46ch] text-muted">{topic.summary}</p>
        </div>
        {value !== null && (
          <div>
            <div className="mb-1.5 text-muted t-caption">Marks you usually secure</div>
            <MasteryStrip value={value} status={statusOf(value)} />
            <div className="mt-1 font-semibold t-small num">{pct(value)}</div>
          </div>
        )}
      </div>
      <div className="mt-5 flex items-center gap-3">
        <ProgressBar value={stat.coverage} label={`${topic.title} progress`} className="flex-1" />
        <span className="text-muted t-caption num">{pct(stat.coverage)} of topic covered</span>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        <ButtonLink variant="primary" to={`/subjects/${subject.id}/topics/${topic.id}`} iconRight={<ArrowRight className="size-4" aria-hidden />}>
          Continue learning
        </ButtonLink>
        <ButtonLink to={`/practice?topic=${topic.id}`}>Practise this topic</ButtonLink>
      </div>
    </section>
  )
}

function MySubjects({ state }: { state: AppState }) {
  const subjects = enrolled(state)
  return (
    <section aria-labelledby="subjects">
      <SectionTitle id="subjects" aside={<Link to="/subjects" className="text-accent hover:underline">Manage</Link>}>
        My subjects
      </SectionTitle>
      <ul className="panel divide-y divide-line overflow-hidden">
        {subjects.map((s) => {
          const sum = subjectSummary(s, state.topicStats)
          return (
            <li key={s.id}>
              <Link
                to={`/subjects/${s.id}`}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 gap-y-2 px-4 py-3.5 transition-colors hover:bg-hover sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_8.5rem_auto]"
              >
                <span className="min-w-0">
                  <span className="block truncate font-medium">{s.name}</span>
                  <span className="text-muted t-caption">
                    <Code>{s.code}</Code> · {levelLabel(s.level)}
                  </span>
                </span>
                {sum.total ? (
                  <>
                    <span className="order-last col-span-2 flex items-center gap-3 sm:order-none sm:col-span-1">
                      <ProgressBar value={sum.progress} tone="ink" label={`${s.name} progress`} className="flex-1" />
                      <span className="w-9 text-right t-small num">{pct(sum.progress)}</span>
                    </span>
                    <span className="hidden text-muted t-caption num sm:block">
                      {sum.completed} done · {sum.remaining} to go
                    </span>
                  </>
                ) : (
                  <span className="text-muted t-caption sm:col-span-2">Topic map not in this prototype</span>
                )}
                <ChevronRight className="size-4 text-faint" aria-hidden />
              </Link>
            </li>
          )
        })}
        {!subjects.length && (
          <li>
            <EmptyState title="No subjects yet" action={<ButtonLink variant="primary" to="/subjects">Add subjects</ButtonLink>} />
          </li>
        )}
      </ul>
    </section>
  )
}

function Intelligence({ state }: { state: AppState }) {
  const subjects = studyable(state)
  const all = attemptedTopics(state)
  // Open on the subject holding the weakest topic.
  const worst = [...all].sort((a, b) => a.value - b.value)[0]?.subject.id
  const [picked, setPicked] = useState<string | null>(null)
  const current = picked && subjects.some((s) => s.id === picked) ? picked : (worst ?? subjects[0]?.id)
  const subject = subjects.find((s) => s.id === current)
  const topics = all.filter((t) => t.subject.id === current).sort((a, b) => a.value - b.value)
  const count = (status: string) => topics.filter((t) => t.status === status).length

  return (
    <section aria-labelledby="improve">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 id="improve" className="t-heading">
          Where to improve
        </h2>
        {subjects.length > 1 && (
          <Segmented
            label="Subject"
            size="sm"
            className="no-scrollbar max-w-full overflow-x-auto"
            value={current!}
            onChange={setPicked}
            options={subjects.map((s) => ({ value: s.id, label: s.name === 'Computer Science' ? 'Computing' : s.name }))}
          />
        )}
      </div>
      <div className="panel overflow-hidden">
        {!topics.length ? (
          <EmptyState
            title="No marks to analyse yet"
            description="Answer a few questions and your strong and weak topics will appear here."
            action={<ButtonLink to="/practice">Start a practice set</ButtonLink>}
          />
        ) : (
          <>
            <div className="flex flex-wrap gap-x-5 gap-y-1 border-b border-line px-4 py-2.5 text-muted t-caption">
              <span>
                <b className="text-bad num">{count('weak')}</b> need work
              </span>
              <span>
                <b className="text-warn num">{count('developing')}</b> developing
              </span>
              <span>
                <b className="text-good num">{count('strong')}</b> strong
              </span>
              <Link to={`/subjects/${current}?tab=performance`} className="ml-auto text-accent hover:underline">
                Full analysis
              </Link>
            </div>
            <ul className="divide-y divide-line">
              {topics.slice(0, 4).map((t) => (
                <li key={t.topicId} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-4 py-3 sm:grid-cols-[minmax(0,1fr)_auto_6.5rem_5.5rem]">
                  <Link to={`/subjects/${t.subject.id}/topics/${t.topicId}`} className="min-w-0 hover:underline">
                    <span className="block truncate font-medium">{t.title}</span>
                    <span className="flex items-center gap-1 text-muted t-caption">
                      {t.stat.trend > 0 ? <TrendingUp className="size-3 text-good" aria-hidden /> : t.stat.trend < 0 ? <TrendingDown className="size-3 text-bad" aria-hidden /> : null}
                      {t.stat.trend === 0 ? 'No change in 4 weeks' : `${t.stat.trend > 0 ? 'Up' : 'Down'} ${Math.abs(t.stat.trend)} points in 4 weeks`}
                    </span>
                  </Link>
                  <div className="flex items-center gap-2">
                    <MasteryStrip value={t.value} status={t.status} />
                    <span className="w-9 text-right t-small num">{pct(t.value)}</span>
                  </div>
                  <StatusBadge status={t.status} />
                  <ButtonLink size="sm" to={`/practice?topic=${t.topicId}`} className="justify-self-end">
                    Practise
                  </ButtonLink>
                </li>
              ))}
            </ul>
            {subject && topics.length > 4 && (
              <div className="border-t border-line px-4 py-2.5 text-muted t-caption">
                Strongest in {subject.name}: {topics[topics.length - 1].title}, {pct(topics[topics.length - 1].value)} of marks secured.
              </div>
            )}
          </>
        )}
      </div>
    </section>
  )
}

function SessionRow({ session, showDay }: { session: StudySession; showDay?: boolean }) {
  const subject = subjectById(session.subjectId)
  return (
    <li className="flex items-start gap-3 py-2.5">
      <button
        type="button"
        role="checkbox"
        aria-checked={session.done}
        aria-label={`Mark ${topicTitle(session.topicId)} session ${session.done ? 'not done' : 'done'}`}
        onClick={() => {
          toggleSession(session.id)
          if (!session.done) toast(`${session.minutes} minutes logged`, { label: 'Undo', run: () => toggleSession(session.id) })
        }}
        className={cx(
          'mt-0.5 grid size-[18px] shrink-0 place-items-center rounded-xs border transition-colors',
          session.done ? 'border-ink bg-ink text-canvas' : 'border-line-2 bg-surface hover:border-accent',
        )}
      >
        {session.done && <Check className="size-3" strokeWidth={3} aria-hidden />}
      </button>
      <div className="min-w-0 flex-1">
        <div className={cx('truncate font-medium t-small', session.done && 'text-muted line-through')}>{topicTitle(session.topicId)}</div>
        <div className="text-muted t-caption">
          {showDay && `${relativeDay(session.date)}, `}
          {session.start} · {session.minutes} min · {subject?.name}
        </div>
      </div>
    </li>
  )
}

function Upcoming({ state }: { state: AppState }) {
  const today = todayKey()
  const todays = state.sessions.filter((s) => s.date === today).sort((a, b) => a.start.localeCompare(b.start))
  const later = state.sessions
    .filter((s) => s.date > today && !s.done)
    .sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start))
    .slice(0, 3)
  const exams = examDates(enrolled(state), state.profile.examSeries).slice(0, 4)
  const open = state.practice
  const openAnswered = open?.items.filter((i) => i.awarded).length ?? 0
  const openTopic = open && questionById(open.items[open.index]?.questionId)?.topicId

  return (
    <div className="space-y-7">
      {open && (
        <section className="rounded-lg border border-accent-line bg-accent-soft p-4">
          <div className="font-medium text-accent t-caption">Unfinished practice</div>
          <div className="mt-1 font-semibold">{openTopic ? topicTitle(openTopic) : subjectById(open.subjectId)?.name}</div>
          <div className="text-ink-2 t-small num">
            {openAnswered} of {open.items.length} questions answered
          </div>
          <ButtonLink to="/practice/session" variant="primary" size="sm" className="mt-3">
            Resume session
          </ButtonLink>
        </section>
      )}

      <section aria-labelledby="plan-today">
        <SectionTitle id="plan-today" aside={<Link to="/planner" className="text-accent hover:underline">Planner</Link>}>
          Today’s plan
        </SectionTitle>
        {todays.length ? (
          <ul className="divide-y divide-line border-y border-line">
            {todays.map((s) => (
              <SessionRow key={s.id} session={s} />
            ))}
          </ul>
        ) : (
          <div className="rounded-lg border border-dashed border-line-2 px-4 py-5 text-center">
            <p className="text-muted t-small">Nothing planned today.</p>
            <ButtonLink to="/planner?new=1" size="sm" className="mt-2">
              Add a session
            </ButtonLink>
          </div>
        )}
      </section>

      {later.length > 0 && (
        <section aria-labelledby="coming">
          <SectionTitle id="coming">Coming up</SectionTitle>
          <ul className="divide-y divide-line border-y border-line">
            {later.map((s) => (
              <SessionRow key={s.id} session={s} showDay />
            ))}
          </ul>
        </section>
      )}

      {exams.length > 0 && (
        <section aria-labelledby="exams">
          <SectionTitle id="exams" aside={state.profile.examSeries}>
            Examinations
          </SectionTitle>
          <ul className="divide-y divide-line border-y border-line">
            {exams.map((e) => (
              <li key={e.subject.id} className="flex items-baseline justify-between gap-3 py-2.5 t-small">
                <span className="truncate">
                  {e.subject.name} <Code className="text-muted">{e.subject.code}</Code>
                </span>
                <span className="shrink-0 text-muted num">
                  {shortDate(e.date)} · {daysBetween(today, e.date)} days
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-muted t-caption">Sample dates. Confirm with your school’s timetable.</p>
        </section>
      )}
    </div>
  )
}

export default function Home() {
  const state = useApp()
  const today = todayKey()
  const [now] = useState(() => new Date())
  const planned = state.sessions.filter((s) => s.date === today && !s.done).length

  return (
    <Page>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-2 text-muted t-small">
            {longDate(today)}
            {state.isDemo && <Badge>Sample student data</Badge>}
          </div>
          <h1 className="t-display">
            {greeting(now)}, {state.profile.firstName}.
          </h1>
          <p className="mt-1 text-muted">
            {planned
              ? `Let’s make today’s study session count. ${planned} still planned.`
              : 'Let’s make today’s study session count.'}
          </p>
        </div>
        {state.reports[0] && (
          <Button variant="ghost" className="max-sm:hidden" onClick={() => document.getElementById('improve')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
            See where to improve
          </Button>
        )}
      </header>

      <QuickActions />
      <div className="mt-6">
        <Today state={state} />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="min-w-0 space-y-8">
          <ContinueLearning state={state} />
          <MySubjects state={state} />
          <Intelligence state={state} />
        </div>
        <aside aria-label="Upcoming" className="min-w-0">
          <Upcoming state={state} />
        </aside>
      </div>
    </Page>
  )
}
