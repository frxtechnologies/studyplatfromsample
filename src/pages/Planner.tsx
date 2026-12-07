import { useEffect, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Check, ChevronLeft, ChevronRight, Plus, X } from 'lucide-react'
import { Page } from '@/components/shell/AppShell'
import { Button, ButtonLink, Field, IconButton, Input, Segmented, Select } from '@/components/ui/controls'
import { Badge, EmptyState, PageHeader, ProgressBar, SectionTitle } from '@/components/ui/display'
import { Modal, toast } from '@/components/ui/overlay'
import { subjectById } from '@/data/subjects'
import { SYLLABUS, topicById, topicTitle, topicsFor } from '@/data/syllabus'
import { addDays, daysBetween, fromKey, longDate, relativeDay, shortDate, todayKey, weekStart, weekday } from '@/lib/date'
import { cx, duration, pct, plural, sum } from '@/lib/utils'
import { examDates } from '@/services/exams'
import { enrolled, mastery, studyable } from '@/services/insights'
import { START_TIME, addTarget, deleteSession, removeTarget, restoreSession, saveSession, suggestSessions, toggleSession } from '@/store/actions'
import { useApp } from '@/store/store'
import type { RevisionTarget, SessionKind, StudySession } from '@/types'

const KIND: Record<SessionKind, string> = { revise: 'Revision', practice: 'Practice', paper: 'Past paper' }
const DURATIONS = [15, 20, 25, 30, 35, 40, 45, 60, 75, 90, 120]

type Draft = Omit<StudySession, 'id' | 'done' | 'credit'> & { id?: string }

const byTime = (a: StudySession, b: StudySession) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start)

/** Subject and topic selects that always stay consistent with each other. */
function TopicPicker({ subjectId, topicId, onChange }: { subjectId: string; topicId: string; onChange: (v: { subjectId: string; topicId: string }) => void }) {
  const state = useApp()
  const subjects = studyable(state)
  const content = subjectById(subjectId)?.content
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <Field label="Subject">
        {(p) => (
          <Select {...p} className="w-full" value={subjectId} onChange={(e) => onChange({ subjectId: e.target.value, topicId: topicsFor(subjectById(e.target.value)!.content)[0].id })}>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} {s.code}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <Field label="Topic">
        {(p) => (
          <Select {...p} className="w-full" value={topicId} onChange={(e) => onChange({ subjectId, topicId: e.target.value })}>
            {content &&
              SYLLABUS[content].map((u) => (
                <optgroup key={u.id} label={u.title}>
                  {u.topics.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title}
                    </option>
                  ))}
                </optgroup>
              ))}
          </Select>
        )}
      </Field>
    </div>
  )
}

function SessionDialog({ draft, onClose }: { draft: Draft | null; onClose: () => void }) {
  const state = useApp()
  const [form, setForm] = useState<Draft | null>(draft)
  // Keep the last form while the dialog animates out.
  useEffect(() => {
    if (draft) setForm(draft)
  }, [draft])
  if (!form) return null
  const set = (patch: Partial<Draft>) => setForm({ ...form, ...patch })
  const valid = !!form.date && !!form.start

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!valid) return
    saveSession({ ...form, note: form.note.trim() })
    toast(form.id ? 'Session updated' : `Session added for ${relativeDay(form.date).toLowerCase() === 'today' ? 'today' : shortDate(form.date)}`)
    onClose()
  }

  const remove = () => {
    const original = state.sessions.find((s) => s.id === form.id)
    if (!original) return onClose()
    deleteSession(original.id)
    onClose()
    toast('Session removed', { label: 'Undo', run: () => restoreSession(original) })
  }

  return (
    <Modal open={!!draft} onClose={onClose} title={form.id ? 'Edit session' : 'New study session'}>
      <form onSubmit={submit}>
        <div className="space-y-4 px-5 py-4">
          <TopicPicker subjectId={form.subjectId} topicId={form.topicId} onChange={set} />
          <div>
            <div className="mb-1.5 font-medium text-ink-2 t-small">Type of work</div>
            <Segmented label="Type of work" className="w-full" value={form.kind} onChange={(kind) => set({ kind })} options={(Object.keys(KIND) as SessionKind[]).map((k) => ({ value: k, label: KIND[k] }))} />
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Field label="Date" className="col-span-2 sm:col-span-1">
              {(p) => <Input {...p} type="date" required value={form.date} onChange={(e) => set({ date: e.target.value })} />}
            </Field>
            <Field label="Start">{(p) => <Input {...p} type="time" required value={form.start} onChange={(e) => set({ start: e.target.value })} />}</Field>
            <Field label="Duration">
              {(p) => (
                <Select {...p} className="w-full" value={form.minutes} onChange={(e) => set({ minutes: Number(e.target.value) })}>
                  {[...new Set([...DURATIONS, form.minutes])]
                    .sort((a, b) => a - b)
                    .map((m) => (
                      <option key={m} value={m}>
                        {duration(m)}
                      </option>
                    ))}
                </Select>
              )}
            </Field>
          </div>
          <Field label="Goal (optional)" hint="What should be done by the end of it?">
            {(p) => <Input {...p} value={form.note} maxLength={120} placeholder="e.g. Ten sine rule questions" onChange={(e) => set({ note: e.target.value })} />}
          </Field>
        </div>
        <div className="flex gap-2 border-t border-line px-5 py-3">
          {form.id && (
            <Button variant="danger" onClick={remove}>
              Delete
            </Button>
          )}
          <Button variant="ghost" className="ml-auto" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" disabled={!valid}>
            {form.id ? 'Save changes' : 'Add session'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

function TargetDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const state = useApp()
  const first = studyable(state)[0]
  const [pick, setPick] = useState({ subjectId: first?.id ?? '', topicId: first ? topicsFor(first.content)[0].id : '' })
  const [by, setBy] = useState(() => addDays(todayKey(), 14))
  const taken = state.targets.some((t) => t.topicId === pick.topicId)
  const past = by < todayKey()

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="New revision target"
      description="A topic you want secure by a date."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            disabled={!pick.topicId || !by || taken || past}
            onClick={() => {
              addTarget({ ...pick, by })
              toast('Target added')
              onClose()
            }}
          >
            Add target
          </Button>
        </>
      }
    >
      <div className="space-y-4 px-5 py-4">
        <TopicPicker {...pick} onChange={setPick} />
        <Field label="Secure it by" error={past ? 'Choose today or a later date.' : taken ? 'This topic already has a target.' : undefined}>
          {(p) => <Input {...p} type="date" min={todayKey()} value={by} onChange={(e) => setBy(e.target.value)} />}
        </Field>
      </div>
    </Modal>
  )
}

function SessionRow({ session, onEdit, detailed }: { session: StudySession; onEdit: () => void; detailed?: boolean }) {
  const subject = subjectById(session.subjectId)
  const today = todayKey()
  const missed = !session.done && session.date < today
  const title = topicTitle(session.topicId)

  const toggle = () => {
    toggleSession(session.id)
    if (!session.done) toast(`${duration(session.minutes)} logged to ${title}`, { label: 'Undo', run: () => toggleSession(session.id) })
  }

  return (
    <li className="flex items-start gap-2 py-2.5">
      <button
        type="button"
        role="checkbox"
        aria-checked={session.done}
        aria-label={`${title} done`}
        onClick={toggle}
        className="group -m-1.5 grid size-8 shrink-0 place-items-center pointer-coarse:size-11"
      >
        <span className={cx('grid size-[18px] place-items-center rounded-xs border transition-colors', session.done ? 'border-accent bg-accent text-on-accent' : 'border-line-2 bg-surface group-hover:border-accent')}>
          {session.done && <Check className="size-3" strokeWidth={3} aria-hidden />}
        </span>
      </button>
      <div className="w-12 shrink-0 font-mono text-muted t-small">{session.start}</div>
      <div className="min-w-0 flex-1">
        <button type="button" onClick={onEdit} className="block w-full text-left hover:underline" aria-label={`Edit ${title} session`}>
          <span className={cx('block font-medium', session.done && 'text-muted line-through decoration-faint')}>{title}</span>
        </button>
        <div className="text-muted t-caption">
          {subject?.name} · {KIND[session.kind]} · {duration(session.minutes)}
          {session.note && <span> · {session.note}</span>}
        </div>
        {missed && (
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <Badge tone="warn">Not done</Badge>
            <button
              type="button"
              className="rounded-xs font-medium text-accent t-caption hover:underline"
              onClick={() => {
                saveSession({ ...session, date: today })
                toast('Moved to today')
              }}
            >
              Move to today
            </button>
          </div>
        )}
        {detailed && !session.done && (
          <div className="mt-2 flex flex-wrap gap-2">
            <ButtonLink
              size="sm"
              to={
                session.kind === 'practice'
                  ? `/practice?topic=${session.topicId}`
                  : session.kind === 'paper'
                    ? `/past-papers?subject=${subject?.code}`
                    : `/subjects/${session.subjectId}/topics/${session.topicId}`
              }
            >
              {session.kind === 'practice' ? 'Start practice' : session.kind === 'paper' ? 'Choose a paper' : 'Open topic'}
            </ButtonLink>
          </div>
        )}
      </div>
    </li>
  )
}

function TargetRow({ target, onPlan }: { target: RevisionTarget; onPlan: () => void }) {
  const state = useApp()
  const stat = state.topicStats[target.topicId]
  const value = mastery(stat)
  const left = daysBetween(todayKey(), target.by)
  return (
    <li className="py-3">
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <Link to={`/subjects/${target.subjectId}/topics/${target.topicId}`} className="font-medium t-small hover:underline">
            {topicTitle(target.topicId)}
          </Link>
          <div className="text-muted t-caption">
            {subjectById(target.subjectId)?.name} · {left < 0 ? <span className="text-bad">date passed</span> : left === 0 ? 'due today' : `${plural(left, 'day')} left`}
          </div>
        </div>
        <IconButton
          label={`Remove target for ${topicTitle(target.topicId)}`}
          size="sm"
          onClick={() => {
            removeTarget(target.id)
            toast('Target removed', { label: 'Undo', run: () => addTarget(target) })
          }}
        >
          <X className="size-3.5" />
        </IconButton>
      </div>
      <ProgressBar value={stat?.coverage ?? 0} label={`${topicTitle(target.topicId)} covered`} className="mt-2" />
      <div className="mt-1 flex items-center justify-between gap-2 text-muted t-caption">
        <span>
          {pct(stat?.coverage ?? 0)} covered{value !== null && ` · ${pct(value)} of marks`}
        </span>
        <button type="button" onClick={onPlan} className="rounded-xs font-medium text-accent hover:underline">
          Plan time
        </button>
      </div>
    </li>
  )
}

export default function Planner() {
  const state = useApp()
  const [params, setParams] = useSearchParams()
  const today = todayKey()
  const subjects = studyable(state)
  const [view, setView] = useState<'day' | 'week'>('week')
  const [date, setDate] = useState(today)
  const [draft, setDraft] = useState<Draft | null>(null)
  const [targetOpen, setTargetOpen] = useState(false)

  const blank = (on: string, pick?: { subjectId: string; topicId: string }): Draft => ({
    subjectId: pick?.subjectId ?? subjects[0].id,
    topicId: pick?.topicId ?? topicsFor(subjects[0].content)[0].id,
    date: on < today ? today : on,
    start: START_TIME[state.preferences.studyTime],
    minutes: Math.min(state.preferences.dailyMinutes, 60),
    kind: 'revise',
    note: '',
  })

  useEffect(() => {
    if (!params.has('new') || !subjects.length) return
    const topic = topicById(params.get('topic') ?? '')
    const subject = topic && subjects.find((s) => s.content === topic.content)
    setDraft(blank(today, topic && subject ? { subjectId: subject.id, topicId: topic.id } : undefined))
    setParams({}, { replace: true })
  }, [params])

  if (!subjects.length) {
    return (
      <Page>
        <PageHeader title="Study planner" />
        <div className="panel">
          <EmptyState title="Add a subject to start planning" description="The planner schedules topics from subjects that have sample content." action={<ButtonLink variant="primary" to="/settings?section=subjects">Manage subjects</ButtonLink>} />
        </div>
      </Page>
    )
  }

  const monday = weekStart(date)
  const week = Array.from({ length: 7 }, (_, i) => addDays(monday, i))
  const inWeek = state.sessions.filter((s) => week.includes(s.date))
  const planned = sum(inWeek.map((s) => s.minutes))
  const finished = sum(inWeek.filter((s) => s.done).map((s) => s.minutes))
  const onDay = (key: string) => state.sessions.filter((s) => s.date === key).sort(byTime)
  const upcoming = state.sessions.filter((s) => !s.done && s.date > today).sort(byTime).slice(0, 4)
  const completed = state.sessions.filter((s) => s.done).sort((a, b) => byTime(b, a)).slice(0, 5)
  const exam = examDates(enrolled(state), state.profile.examSeries)[0]
  const step = (n: number) => setDate(addDays(date, n * (view === 'week' ? 7 : 1)))
  const label = view === 'week' ? `${shortDate(week[0])} – ${shortDate(week[6])}` : longDate(date)

  const suggest = () => {
    const added = suggestSessions(monday)
    toast(added ? `Added ${plural(added, 'session')} for your weaker topics` : 'No free study days left in this week')
  }

  return (
    <Page>
      <PageHeader
        title="Study planner"
        description={exam ? `${plural(daysBetween(today, exam.date), 'day')} until ${exam.subject.name} on ${shortDate(exam.date)} (sample date).` : undefined}
        actions={
          <Button variant="primary" icon={<Plus className="size-4" aria-hidden />} onClick={() => setDraft(blank(date))}>
            Add session
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <section className="min-w-0" aria-label="Schedule">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <Segmented
              label="View"
              size="sm"
              value={view}
              onChange={setView}
              options={[
                { value: 'day', label: 'Day' },
                { value: 'week', label: 'Week' },
              ]}
            />
            <div className="flex items-center">
              <IconButton label={`Previous ${view}`} size="sm" onClick={() => step(-1)}>
                <ChevronLeft className="size-4" />
              </IconButton>
              <span className="min-w-40 text-center font-medium t-small" aria-live="polite">
                {label}
              </span>
              <IconButton label={`Next ${view}`} size="sm" onClick={() => step(1)}>
                <ChevronRight className="size-4" />
              </IconButton>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setDate(today)} disabled={date === today}>
              Today
            </Button>
            <Button size="sm" className="ml-auto" onClick={suggest} disabled={week[6] < today}>
              Suggest sessions
            </Button>
          </div>

          <div className="mb-3 flex items-center gap-3">
            <ProgressBar value={planned ? finished / planned : 0} label="Planned time completed this week" className="flex-1" />
            <span className="text-muted t-caption num">
              {duration(finished)} of {duration(planned)} done this week
            </span>
          </div>

          {view === 'week' ? (
            <ol className="panel divide-y divide-line">
              {week.map((key) => {
                const items = onDay(key)
                const rest = !state.preferences.studyDays.includes(fromKey(key).getDay())
                return (
                  <li key={key} className={cx('grid grid-cols-[3.5rem_minmax(0,1fr)_auto] gap-x-3 px-3 sm:px-4', key === today && 'bg-accent-soft/40')}>
                    <button
                      type="button"
                      onClick={() => {
                        setDate(key)
                        setView('day')
                      }}
                      className="self-start rounded-sm py-3 text-left hover:underline"
                      aria-label={`Open ${longDate(key)}`}
                    >
                      <span className={cx('block t-caption', key === today ? 'font-semibold text-accent' : 'text-muted')}>{key === today ? 'Today' : weekday(key)}</span>
                      <span className="block t-title num">{fromKey(key).getDate()}</span>
                    </button>
                    {items.length ? (
                      <ul className="divide-y divide-line py-1">
                        {items.map((s) => (
                          <SessionRow key={s.id} session={s} onEdit={() => setDraft(s)} />
                        ))}
                      </ul>
                    ) : (
                      <div className="self-center py-4 text-muted t-small">{rest ? 'Rest day' : 'Nothing planned'}</div>
                    )}
                    <IconButton label={`Add a session on ${longDate(key)}`} size="sm" className="mt-2.5" disabled={key < today} onClick={() => setDraft(blank(key))}>
                      <Plus className="size-4" />
                    </IconButton>
                  </li>
                )
              })}
            </ol>
          ) : (
            <div className="panel px-4 sm:px-5">
              {onDay(date).length ? (
                <ul className="divide-y divide-line py-1">
                  {onDay(date).map((s) => (
                    <SessionRow key={s.id} session={s} onEdit={() => setDraft(s)} detailed />
                  ))}
                </ul>
              ) : (
                <EmptyState
                  title={state.preferences.studyDays.includes(fromKey(date).getDay()) ? 'Nothing planned for this day' : 'A rest day in your study pattern'}
                  description={date < today ? 'No sessions were recorded.' : 'Add a session, or let Parhai suggest one from your weaker topics.'}
                  action={
                    date >= today && (
                      <Button variant="primary" onClick={() => setDraft(blank(date))}>
                        Add session
                      </Button>
                    )
                  }
                />
              )}
            </div>
          )}
        </section>

        <aside className="space-y-8">
          <section>
            <div className="mb-1 flex items-center justify-between">
              <h2 className="t-heading">Revision targets</h2>
              <Button variant="ghost" size="sm" onClick={() => setTargetOpen(true)}>
                New
              </Button>
            </div>
            {state.targets.length ? (
              <ul className="divide-y divide-line border-y border-line">
                {[...state.targets]
                  .sort((a, b) => a.by.localeCompare(b.by))
                  .map((t) => (
                    <TargetRow key={t.id} target={t} onPlan={() => setDraft(blank(today, t))} />
                  ))}
              </ul>
            ) : (
              <p className="text-muted t-small">Set a topic and a date to keep an eye on it here.</p>
            )}
          </section>

          <section>
            <SectionTitle>Upcoming</SectionTitle>
            {upcoming.length ? (
              <ul className="divide-y divide-line border-y border-line">
                {upcoming.map((s) => (
                  <li key={s.id}>
                    <button type="button" onClick={() => setDraft(s)} className="flex w-full items-baseline justify-between gap-3 py-2.5 text-left hover:bg-hover">
                      <span className="min-w-0 truncate t-small">{topicTitle(s.topicId)}</span>
                      <span className="shrink-0 text-muted t-caption">
                        {relativeDay(s.date)} {s.start}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted t-small">Nothing scheduled after today.</p>
            )}
          </section>

          <section>
            <SectionTitle>Completed</SectionTitle>
            {completed.length ? (
              <ul className="space-y-2">
                {completed.map((s) => (
                  <li key={s.id} className="flex items-baseline gap-2 text-muted t-small">
                    <Check className="size-3.5 shrink-0 translate-y-0.5 text-good" aria-hidden />
                    <span className="min-w-0 flex-1 truncate">{topicTitle(s.topicId)}</span>
                    <span className="shrink-0 t-caption">
                      {duration(s.minutes)} · {relativeDay(s.date)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted t-small">Tick a session when you finish it.</p>
            )}
          </section>
        </aside>
      </div>

      <SessionDialog draft={draft} onClose={() => setDraft(null)} />
      {targetOpen && <TargetDialog open onClose={() => setTargetOpen(false)} />}
    </Page>
  )
}
