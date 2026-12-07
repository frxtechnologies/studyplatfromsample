import { useState, type FormEvent, type ReactNode } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Download, Trash2 } from 'lucide-react'
import { Page } from '@/components/shell/AppShell'
import { Button, Chip, Field, IconButton, Input, Segmented, Select, Switch } from '@/components/ui/controls'
import { Code, PageHeader } from '@/components/ui/display'
import { Confirm, toast } from '@/components/ui/overlay'
import { BOARDS, LEVELS, gradesFor, levelLabel, subjectById } from '@/data/subjects'
import { todayKey } from '@/lib/date'
import { cx, download, duration, plural } from '@/lib/utils'
import { seriesOptions } from '@/services/exams'
import { AddSubjectDialog } from '@/pages/Subjects'
import { clearThreads, deleteAllData, removeSubject, setTargetGrade, updatePreferences, updateProfile } from '@/store/actions'
import { getState, useApp } from '@/store/store'
import type { Level, Preferences } from '@/types'

const SECTIONS = [
  ['personal', 'Personal information'],
  ['academic', 'Academic profile'],
  ['subjects', 'Subjects'],
  ['exams', 'Exams and study'],
  ['notifications', 'Notifications'],
  ['appearance', 'Appearance'],
  ['security', 'Account security'],
  ['privacy', 'Privacy and data'],
] as const

type SectionId = (typeof SECTIONS)[number][0]

function Group({ title, description, children }: { title: string; description?: ReactNode; children: ReactNode }) {
  return (
    <section>
      <h2 className="t-title">{title}</h2>
      {description && <p className="mt-0.5 text-muted t-small">{description}</p>}
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  )
}

function Personal() {
  const { profile } = useApp()
  const [form, setForm] = useState({ firstName: profile.firstName, lastName: profile.lastName, email: profile.email, school: profile.school })
  const [tried, setTried] = useState(false)
  const dirty = (Object.keys(form) as (keyof typeof form)[]).some((k) => form[k].trim() !== profile[k])
  const nameError = !form.firstName.trim() ? 'Enter your first name.' : undefined
  const emailError = form.email.trim() && !/^\S+@\S+\.\S+$/.test(form.email.trim()) ? 'Enter an email address like name@example.com.' : undefined

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    if (nameError || emailError) return
    const clean = { firstName: form.firstName.trim(), lastName: form.lastName.trim(), email: form.email.trim(), school: form.school.trim() }
    updateProfile(clean)
    setForm(clean)
    toast('Personal information saved')
  }

  const text = (key: keyof typeof form, label: string, extra: { type?: string; autoComplete?: string; error?: string; hint?: string } = {}) => (
    <Field label={label} error={extra.error} hint={extra.hint}>
      {(p) => <Input {...p} type={extra.type ?? 'text'} autoComplete={extra.autoComplete} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />}
    </Field>
  )

  return (
    <Group title="Personal information" description="Used to greet you and to label your reports.">
      <form onSubmit={submit} noValidate className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {text('firstName', 'First name', { autoComplete: 'given-name', error: tried ? nameError : undefined })}
          {text('lastName', 'Last name', { autoComplete: 'family-name' })}
        </div>
        {text('email', 'Email (optional)', { type: 'email', autoComplete: 'email', error: tried ? emailError : undefined, hint: 'Stored in this browser only. Nothing is sent to it.' })}
        {text('school', 'School (optional)', { autoComplete: 'organization' })}
        <Button type="submit" variant="primary" disabled={!dirty}>
          Save changes
        </Button>
      </form>
    </Group>
  )
}

function Academic() {
  const state = useApp()
  const { profile } = state
  const series = [...new Set([profile.examSeries, ...seriesOptions()])].filter(Boolean)
  const mismatched = state.subjects.filter((s) => subjectById(s.subjectId)?.level !== profile.level).length

  return (
    <Group title="Academic profile" description="Sets which subjects are offered first and how exam countdowns are shown.">
      <Field label="Qualification" hint={mismatched ? `${plural(mismatched, 'subject')} of yours ${mismatched === 1 ? 'is' : 'are'} from another level. Review them under Subjects.` : undefined}>
        {(p) => (
          <Select {...p} className="w-full" value={profile.level} onChange={(e) => updateProfile({ level: e.target.value as Level })}>
            {LEVELS.map((l) => (
              <option key={l.id} value={l.id}>
                {l.label}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <Field label="Examination board" hint="Other boards are not available yet.">
        {(p) => (
          <Select {...p} className="w-full" value="cambridge" onChange={() => {}}>
            {BOARDS.map((b) => (
              <option key={b.id} value={b.id} disabled={!b.available}>
                {b.label}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <Field label="Exam series" hint="Countdowns use sample dates, not the published Cambridge timetable.">
        {(p) => (
          <Select {...p} className="w-full" value={profile.examSeries} onChange={(e) => updateProfile({ examSeries: e.target.value })}>
            <option value="">Not decided</option>
            {series.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </Select>
        )}
      </Field>
    </Group>
  )
}

function Subjects() {
  const state = useApp()
  const [adding, setAdding] = useState(false)
  const [removing, setRemoving] = useState<string | null>(null)
  const target = removing ? subjectById(removing) : null

  return (
    <Group title="Subjects" description="Your target grade appears beside each subject in My progress.">
      {state.subjects.length ? (
        <ul className="panel divide-y divide-line">
          {state.subjects.map(({ subjectId, targetGrade }) => {
            const subject = subjectById(subjectId)
            if (!subject) return null
            return (
              <li key={subjectId} className="flex items-center gap-3 py-2.5 pr-2 pl-4">
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium">{subject.name}</div>
                  <div className="text-muted t-caption">
                    <Code>{subject.code}</Code> · {levelLabel(subject.level)}
                    {!subject.content && ' · no sample content yet'}
                  </div>
                </div>
                <Select aria-label={`Target grade for ${subject.name}`} className="w-20" value={targetGrade} onChange={(e) => setTargetGrade(subjectId, e.target.value)}>
                  {gradesFor(subject.level).map((g) => (
                    <option key={g}>{g}</option>
                  ))}
                </Select>
                <IconButton label={`Remove ${subject.name}`} onClick={() => setRemoving(subjectId)}>
                  <Trash2 className="size-4" />
                </IconButton>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="text-muted">You have no subjects yet.</p>
      )}
      <Button onClick={() => setAdding(true)}>Add a subject</Button>
      <AddSubjectDialog open={adding} onClose={() => setAdding(false)} />
      <Confirm
        open={!!removing}
        onClose={() => setRemoving(null)}
        title={`Remove ${target?.name ?? 'subject'}?`}
        description="Its unfinished sessions and revision targets are removed. Your marks history is kept and returns if you add the subject again."
        confirmLabel="Remove subject"
        onConfirm={() => {
          removeSubject(removing!)
          toast('Subject removed')
        }}
      />
    </Group>
  )
}

const DAYS = [
  [1, 'Mon'],
  [2, 'Tue'],
  [3, 'Wed'],
  [4, 'Thu'],
  [5, 'Fri'],
  [6, 'Sat'],
  [0, 'Sun'],
] as const

function Exams() {
  const { preferences: p } = useApp()
  return (
    <>
      <Group title="Practice">
        <div className="panel divide-y divide-line px-4">
          <Switch label="Show the timer" description="Time each practice question on screen." checked={p.showTimer} onChange={(showTimer) => updatePreferences({ showTimer })} />
          <Switch label="Allow self-marking" description="Correct the automatic ticks and crosses on written answers against the criteria." checked={p.selfMarking} onChange={(selfMarking) => updatePreferences({ selfMarking })} />
        </div>
      </Group>
      <div className="mt-9">
        <Group title="Study routine" description="The planner uses this for new sessions and suggestions. Home uses the daily goal.">
          <Field label="Daily study goal">
            {(f) => (
              <Select {...f} className="w-full" value={p.dailyMinutes} onChange={(e) => updatePreferences({ dailyMinutes: Number(e.target.value) })}>
                {[...new Set([20, 30, 45, 60, 90, 120, p.dailyMinutes])]
                  .sort((a, b) => a - b)
                  .map((m) => (
                    <option key={m} value={m}>
                      {duration(m)}
                    </option>
                  ))}
              </Select>
            )}
          </Field>
          <fieldset>
            <legend className="mb-1.5 font-medium text-ink-2 t-small">Study days</legend>
            <div className="flex flex-wrap gap-1.5">
              {DAYS.map(([day, label]) => (
                <Chip
                  key={day}
                  active={p.studyDays.includes(day)}
                  onClick={() => {
                    const studyDays = p.studyDays.includes(day) ? p.studyDays.filter((d) => d !== day) : [...p.studyDays, day]
                    if (studyDays.length) updatePreferences({ studyDays })
                    else toast('Keep at least one study day')
                  }}
                >
                  {label}
                </Chip>
              ))}
            </div>
          </fieldset>
          <div>
            <div className="mb-1.5 font-medium text-ink-2 t-small">Usual study time</div>
            <Segmented
              label="Usual study time"
              value={p.studyTime}
              onChange={(studyTime) => updatePreferences({ studyTime })}
              options={[
                { value: 'morning', label: 'Morning' },
                { value: 'afternoon', label: 'Afternoon' },
                { value: 'evening', label: 'Evening' },
              ]}
            />
          </div>
        </Group>
      </div>
    </>
  )
}

function Notifications() {
  const { preferences: p } = useApp()
  const row = (key: 'notifyStudy' | 'notifyExams' | 'notifyInsights', label: string, description: string) => (
    <Switch label={label} description={description} checked={p[key]} onChange={(v) => updatePreferences({ [key]: v } as Partial<Preferences>)} />
  )
  return (
    <Group title="Notifications" description="These control what appears under the bell. The prototype sends no email or phone notifications.">
      <div className="panel divide-y divide-line px-4">
        {row('notifyStudy', 'Today’s study sessions', 'Sessions planned for today that are not done.')}
        {row('notifyExams', 'Exam countdown', 'Days left until your first sample exam date.')}
        {row('notifyInsights', 'Weak topic reminders', 'The topic where you are losing the most marks.')}
      </div>
    </Group>
  )
}

function Appearance() {
  const { preferences: p } = useApp()
  return (
    <Group title="Appearance">
      <div>
        <div className="mb-1.5 font-medium text-ink-2 t-small">Theme</div>
        <Segmented
          label="Theme"
          value={p.appearance}
          onChange={(appearance) => updatePreferences({ appearance })}
          options={[
            { value: 'light', label: 'Light' },
            { value: 'dark', label: 'Dark' },
            { value: 'system', label: 'Match device' },
          ]}
        />
      </div>
      <div className="panel divide-y divide-line px-4">
        <Switch label="Larger reading text" description="For notes, questions and tutor answers." checked={p.largeReading} onChange={(largeReading) => updatePreferences({ largeReading })} />
        <Switch label="Reduce motion" description="Turn off transitions. Your device setting is respected either way." checked={p.reduceMotion} onChange={(reduceMotion) => updatePreferences({ reduceMotion })} />
      </div>
      <figure className="panel px-5 py-4">
        <figcaption className="mb-1 text-muted t-caption">Reading preview</figcaption>
        <p className="reading">The resultant force on an object is the single force that has the same effect as all the forces acting on it.</p>
      </figure>
    </Group>
  )
}

function Security() {
  const state = useApp()
  return (
    <Group title="Account security">
      <div className="panel px-5 py-4">
        <h3 className="font-semibold">This prototype has no sign-in</h3>
        <p className="mt-1 text-ink-2">
          There is no server account, so there is no password to change and no other device to sign out. Everything you do here is stored in this browser, and anyone using this browser can see it.
        </p>
        <dl className="mt-4 grid grid-cols-1 gap-x-6 gap-y-2 border-t border-line pt-4 t-small sm:grid-cols-[10rem_minmax(0,1fr)]">
          <dt className="text-muted">Profile</dt>
          <dd>{state.isDemo ? 'Demonstration student (sample data)' : 'Created on this device'}</dd>
          <dt className="text-muted">Storage</dt>
          <dd>Browser local storage</dd>
          <dt className="text-muted">Sent to a server</dt>
          <dd>Nothing</dd>
        </dl>
      </div>
      <p className="text-muted t-small">Passwords, two-step verification and device management belong here once accounts are connected.</p>
    </Group>
  )
}

function Privacy() {
  const state = useApp()
  const navigate = useNavigate()
  const [confirm, setConfirm] = useState<'threads' | 'all' | null>(null)

  const row = (title: string, description: string, action: ReactNode) => (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3.5">
      <div className="min-w-0 flex-1 basis-60">
        <div className="font-medium">{title}</div>
        <div className="text-muted t-small">{description}</div>
      </div>
      {action}
    </div>
  )

  return (
    <Group title="Privacy and data" description="You control what is kept.">
      <div className="panel divide-y divide-line px-4">
        <Switch
          label="Keep tutor history"
          description="When off, conversations are not saved and disappear when you reload."
          checked={state.preferences.keepTutorHistory}
          onChange={(keepTutorHistory) => updatePreferences({ keepTutorHistory })}
        />
        {row(
          'Tutor history',
          state.threads.length ? `${plural(state.threads.length, 'conversation')} stored` : 'No conversations stored',
          <Button disabled={!state.threads.length} onClick={() => setConfirm('threads')}>
            Clear history
          </Button>,
        )}
        {row(
          'Download your data',
          'A JSON file of your profile, progress, plans and reports.',
          <Button
            icon={<Download className="size-4" aria-hidden />}
            onClick={() => {
              download(`parhai-data-${todayKey()}.json`, JSON.stringify(getState(), null, 2))
              toast('Your data file has been downloaded')
            }}
          >
            Download
          </Button>,
        )}
        {row(
          'Delete everything',
          'Removes your profile and all study data from this browser, then returns to the start.',
          <Button variant="danger" onClick={() => setConfirm('all')}>
            Delete data
          </Button>,
        )}
      </div>
      <Confirm
        open={confirm === 'threads'}
        onClose={() => setConfirm(null)}
        title="Clear tutor history?"
        description="All saved conversations are removed. This cannot be undone."
        confirmLabel="Clear history"
        onConfirm={() => {
          clearThreads()
          toast('Tutor history cleared')
        }}
      />
      <Confirm
        open={confirm === 'all'}
        onClose={() => setConfirm(null)}
        title="Delete all data?"
        description="Your profile, progress, plans, reports and conversations are removed from this browser. This cannot be undone. Download a copy first if you want one."
        confirmLabel="Delete everything"
        onConfirm={() => {
          deleteAllData()
          navigate('/welcome')
        }}
      />
    </Group>
  )
}

const VIEWS: Record<SectionId, () => ReactNode> = {
  personal: Personal,
  academic: Academic,
  subjects: Subjects,
  exams: Exams,
  notifications: Notifications,
  appearance: Appearance,
  security: Security,
  privacy: Privacy,
}

export default function Settings() {
  const [params, setParams] = useSearchParams()
  const requested = params.get('section') as SectionId | null
  const section: SectionId = requested && requested in VIEWS ? requested : 'personal'
  const View = VIEWS[section]

  return (
    <Page>
      <PageHeader title="Settings" />
      <div className="grid grid-cols-1 gap-x-12 gap-y-6 md:grid-cols-[13rem_minmax(0,34rem)]">
        <nav aria-label="Settings sections" className="min-w-0">
          <ul className="no-scrollbar flex gap-1 overflow-x-auto md:block md:space-y-0.5">
            {SECTIONS.map(([id, label]) => (
              <li key={id}>
                <button
                  type="button"
                  aria-current={section === id ? 'page' : undefined}
                  onClick={() => setParams({ section: id }, { replace: true })}
                  className={cx(
                    'flex h-9 w-full items-center whitespace-nowrap rounded-md px-2.5 text-left font-medium transition-colors t-small pointer-coarse:h-11',
                    section === id ? 'bg-surface text-ink ring-1 ring-line ring-inset' : 'text-muted hover:bg-sunken hover:text-ink',
                  )}
                >
                  {label}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div className="min-w-0">
          <View />
        </div>
      </div>
    </Page>
  )
}
