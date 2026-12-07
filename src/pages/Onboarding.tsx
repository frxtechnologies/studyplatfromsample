import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowLeft, ArrowRight, Check, X } from 'lucide-react'
import { Button, Chip, Field, Input, Segmented, Select } from '@/components/ui/controls'
import { Badge, MarkStrip } from '@/components/ui/display'
import { MarkCodeTag } from '@/components/academic/Blocks'
import { Wordmark } from '@/components/shell/Wordmark'
import { BOARDS, LEVELS, SUBJECTS, levelLabel, subjectById, defaultGradeFor, gradesFor } from '@/data/subjects'
import { topicsFor } from '@/data/syllabus'
import { seriesOptions } from '@/services/exams'
import { completeOnboarding, startDemo } from '@/store/actions'
import { useApp } from '@/store/store'
import { cx, plural } from '@/lib/utils'
import type { Level, Preferences } from '@/types'

const STEPS = ['Welcome', 'Exam board', 'Qualification', 'Subjects', 'Goals', 'Study habits', 'Your dashboard']
const EASE = [0.22, 1, 0.36, 1] as const

/** A choice rendered as a full-width row with a native input behind it. */
function Option({
  type,
  name,
  checked,
  onChange,
  disabled,
  title,
  note,
  aside,
}: {
  type: 'radio' | 'checkbox'
  name: string
  checked: boolean
  onChange: () => void
  disabled?: boolean
  title: ReactNode
  note?: string
  aside?: ReactNode
}) {
  return (
    <label
      className={cx(
        'flex items-center gap-3 rounded-md border bg-surface px-4 py-3 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent',
        checked ? 'border-accent bg-accent-soft' : 'border-line-2',
        disabled ? 'cursor-not-allowed opacity-55' : 'cursor-pointer hover:border-faint',
      )}
    >
      <input type={type} name={name} checked={checked} onChange={onChange} disabled={disabled} className="peer sr-only" />
      <span
        aria-hidden
        className={cx(
          'grid size-[18px] shrink-0 place-items-center border',
          type === 'radio' ? 'rounded-full' : 'rounded-xs',
          checked ? 'border-accent bg-accent text-on-accent' : 'border-line-2 bg-surface',
        )}
      >
        {checked && <Check className="size-3" strokeWidth={3} />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-medium">{title}</span>
        {note && <span className="block text-muted t-small">{note}</span>}
      </span>
      {aside}
    </label>
  )
}

/** The product in one picture: an answer marked point by point. */
function MarkedExample() {
  const lines = [
    { text: 'sin B ÷ 11 = sin 52 ÷ 8.75', code: 'M1', got: true },
    { text: 'sin B = 0.991', code: 'M1', got: true },
    { text: 'B = 82.3°', code: 'A1', got: false },
  ]
  return (
    <motion.figure
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: EASE, delay: 0.1 }}
      className="panel w-full max-w-[30rem] overflow-hidden"
      aria-label="Example of an answer marked point by point"
    >
      <div className="border-b border-line px-5 py-4">
        <div className="flex justify-between gap-3 font-mono text-muted t-caption">
          <span>4024 · Trigonometry</span>
          <span>[3]</span>
        </div>
        <p className="mt-1.5 reading !text-[1rem]">In triangle ABC, BC = 8.75 cm, AC = 11 cm and angle A = 52°. Calculate angle B.</p>
      </div>
      <ol>
        {lines.map((line, i) => (
          <li key={i} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-line pl-5">
            <span className="py-2 font-hand text-[1.45rem] leading-7 text-accent">{line.text}</span>
            <motion.span
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.75 + i * 0.45, duration: 0.3, ease: EASE }}
              className="flex h-full w-24 items-center justify-center gap-2 border-l border-line"
            >
              <MarkCodeTag code={line.code} />
              {line.got ? <Check className="size-4 text-good" aria-label="awarded" /> : <X className="size-4 text-bad" aria-label="not awarded" />}
            </motion.span>
          </li>
        ))}
      </ol>
      <motion.figcaption initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.2, duration: 0.4 }} className="px-5 py-4">
        <div className="flex items-center justify-between gap-3">
          <MarkStrip awarded={[true, true, false]} size="lg" />
          <span className="font-semibold num">2 of 3 marks</span>
        </div>
        <p className="mt-2 text-ink-2 t-small">
          Your method is right. Rounding 0.991 too early moved the answer; keeping the full value gives 82.2°.
        </p>
        <p className="mt-2 text-muted t-caption">Illustrative example, not an official marking scheme.</p>
      </motion.figcaption>
    </motion.figure>
  )
}

function Heading({ title, note }: { title: string; note: string }) {
  return (
    <div className="mb-6">
      <h1 className="t-display" tabIndex={-1} data-step-heading>
        {title}
      </h1>
      <p className="mt-1 text-muted">{note}</p>
    </div>
  )
}

export default function Onboarding() {
  const state = useApp()
  const navigate = useNavigate()
  const from = (useLocation().state as { from?: string } | null)?.from
  const [step, setStep] = useState(0)
  const [board, setBoard] = useState('cambridge')
  const [level, setLevel] = useState<Level>('o-level')
  const [chosen, setChosen] = useState<string[]>([])
  const [grades, setGrades] = useState<Record<string, string>>({})
  const series = seriesOptions()
  const [examSeries, setExamSeries] = useState(series[0])
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [prefs, setPrefs] = useState<Pick<Preferences, 'dailyMinutes' | 'studyDays' | 'studyTime'>>({
    dailyMinutes: 45,
    studyDays: [1, 2, 3, 4, 5],
    studyTime: 'afternoon',
  })
  const [built, setBuilt] = useState(0)
  const [nameError, setNameError] = useState('')

  const available = SUBJECTS.filter((s) => s.level === level)
  const gradeOptions = gradesFor(level)
  const defaultGrade = defaultGradeFor(level)
  const topicCount = chosen.reduce((n, id) => n + topicsFor(subjectById(id)?.content).length, 0)

  const plan = [
    `Adding ${plural(chosen.length, 'subject')}`,
    topicCount ? `Laying out ${plural(topicCount, 'syllabus topic')}` : 'Setting up your subject list',
    `Planning your first week around ${prefs.dailyMinutes}-minute sessions`,
    `Counting down to ${examSeries}`,
  ]

  useEffect(() => {
    document.title = `${STEPS[step]} · Parhai`
    window.scrollTo(0, 0)
    if (step > 0) document.querySelector<HTMLElement>('[data-step-heading]')?.focus({ preventScroll: true })
    return () => {
      document.title = 'Parhai — Cambridge exam preparation'
    }
  }, [step])

  useEffect(() => {
    if (step !== 6) return setBuilt(0)
    if (built >= plan.length) return
    const timer = setTimeout(() => setBuilt((b) => b + 1), 520)
    return () => clearTimeout(timer)
  }, [step, built, plan.length])

  const canContinue = step === 3 ? chosen.length > 0 : step === 5 ? prefs.studyDays.length > 0 : true

  const next = (e: FormEvent) => {
    e.preventDefault()
    if (!canContinue) return
    if (step === 4 && !firstName.trim()) {
      setNameError('Add a first name so we know what to call you.')
      document.querySelector<HTMLInputElement>('input[name="firstName"]')?.focus()
      return
    }
    setStep((s) => Math.min(s + 1, 6))
  }

  const demo = () => {
    startDemo()
    navigate(from && from !== '/welcome' ? from : '/')
  }

  const finish = () => {
    completeOnboarding({
      profile: { firstName: firstName.trim(), lastName: lastName.trim(), email: '', school: '', level, examSeries },
      subjects: chosen.map((subjectId) => ({ subjectId, targetGrade: grades[subjectId] ?? defaultGrade })),
      preferences: prefs,
    })
    navigate('/')
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex h-16 items-center gap-4 px-4 sm:px-8">
        <span className="text-[1.45rem]">
          <Wordmark />
        </span>
        {step > 0 && (
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden text-muted t-small sm:block">
              {STEPS[step]} · step {step + 1} of {STEPS.length}
            </span>
            <div role="progressbar" aria-label="Setup progress" aria-valuemin={1} aria-valuemax={STEPS.length} aria-valuenow={step + 1} className="flex gap-1">
              {STEPS.map((s, i) => (
                <span key={s} className={cx('h-3.5 w-1.5 rounded-[1.5px] transition-colors duration-300', i <= step ? 'bg-ink' : 'bg-line')} />
              ))}
            </div>
          </div>
        )}
        {step === 0 && state.onboarded && (
          <Link to="/" className="ml-auto text-accent t-small underline-offset-4 hover:underline">
            Back to my dashboard
          </Link>
        )}
      </header>

      <main className="flex flex-1 items-center justify-center px-4 pt-4 pb-12 sm:px-8">
        <motion.form
          key={step}
          onSubmit={next}
          noValidate
          initial={{ opacity: 0, x: 14 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.28, ease: EASE }}
          className={cx('w-full', step === 0 ? 'max-w-[68rem]' : 'max-w-[36rem]')}
        >
          {step === 0 && (
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,30rem)] lg:gap-16">
              <div>
                <h1 className="text-[2.125rem] leading-[1.12] font-semibold tracking-[-0.035em] text-balance sm:text-[2.625rem]">
                  Welcome to Parhai.
                  <br />
                  <span className="text-muted">See where every mark goes.</span>
                </h1>
                <p className="mt-5 max-w-[48ch] text-base text-ink-2">
                  One study space for Cambridge O Level, IGCSE, AS and A Level students: the syllabus, past papers, practice, a tutor and
                  point-by-point feedback, all connected.
                </p>
                <ol className="mt-7 grid grid-cols-1 max-w-[34rem] gap-x-6 sm:grid-cols-2">
                  {[
                    ['Know what to study', 'Your syllabus, topic by topic'],
                    ['Learn how to answer', 'Command words and mark schemes'],
                    ['Practise like the exam', 'Questions with real mark allocations'],
                    ['Fix what costs marks', 'Weak areas lead straight to practice'],
                  ].map(([title, note]) => (
                    <li key={title} className="border-t border-line py-3">
                      <div className="font-medium">{title}</div>
                      <div className="text-muted t-small">{note}</div>
                    </li>
                  ))}
                </ol>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Button type="submit" variant="primary" size="lg" iconRight={<ArrowRight className="size-4" aria-hidden />}>
                    Set up my study space
                  </Button>
                  <Button size="lg" onClick={demo}>
                    Explore with a sample student
                  </Button>
                </div>
                <p className="mt-4 max-w-[52ch] text-muted t-caption">
                  Prototype with sample content. Parhai is independent and is not affiliated with or endorsed by Cambridge University Press & Assessment.
                  {state.onboarded && ' Setting up again replaces the study record saved in this browser.'}
                </p>
              </div>
              <div className="flex justify-center">
                <MarkedExample />
              </div>
            </div>
          )}

          {step === 1 && (
            <fieldset>
              <Heading title="Which exam board?" note="Your syllabus, papers and command words follow from this." />
              <legend className="sr-only">Exam board</legend>
              <div className="space-y-2">
                {BOARDS.map((b) => (
                  <Option
                    key={b.id}
                    type="radio"
                    name="board"
                    title={b.label}
                    checked={board === b.id}
                    disabled={!b.available}
                    onChange={() => setBoard(b.id)}
                    aside={!b.available && <Badge>Planned</Badge>}
                  />
                ))}
              </div>
            </fieldset>
          )}

          {step === 2 && (
            <fieldset>
              <Heading title="What are you studying for?" note="You can change this later in Settings." />
              <legend className="sr-only">Qualification</legend>
              <div className="space-y-2">
                {LEVELS.map((l) => (
                  <Option
                    key={l.id}
                    type="radio"
                    name="level"
                    title={l.label}
                    note={l.note}
                    checked={level === l.id}
                    onChange={() => {
                      if (l.id === level) return
                      setLevel(l.id)
                      setChosen([])
                    }}
                  />
                ))}
              </div>
              {(level === 'as-level' || level === 'a-level') && (
                <p className="mt-3 rounded-md bg-warn-soft px-3 py-2 text-warn t-small">
                  Sample topic maps and questions in this prototype cover O Level and IGCSE. AS and A Level subjects will appear without them.
                </p>
              )}
            </fieldset>
          )}

          {step === 3 && (
            <fieldset>
              <Heading title="Choose your subjects" note={`${levelLabel(level)} syllabus codes shown. Pick at least one.`} />
              <legend className="sr-only">Subjects</legend>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {available.map((s) => (
                  <Option
                    key={s.id}
                    type="checkbox"
                    name="subject"
                    title={s.name}
                    note={`${s.code}${s.content ? ' · sample content' : ''}`}
                    checked={chosen.includes(s.id)}
                    onChange={() => setChosen((c) => (c.includes(s.id) ? c.filter((x) => x !== s.id) : [...c, s.id]))}
                  />
                ))}
              </div>
            </fieldset>
          )}

          {step === 4 && (
            <>
              <Heading title="Set your goals" note="Your name, your exam series and the grades you are aiming for." />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="First name" error={nameError}>
                  {(p) => (
                    <Input
                      {...p}
                      name="firstName"
                      autoComplete="given-name"
                      value={firstName}
                      onChange={(e) => {
                        setFirstName(e.target.value)
                        setNameError('')
                      }}
                    />
                  )}
                </Field>
                <Field label="Last name (optional)">
                  {(p) => <Input {...p} autoComplete="family-name" value={lastName} onChange={(e) => setLastName(e.target.value)} />}
                </Field>
              </div>
              <div className="mt-5">
                <div className="mb-1.5 font-medium text-ink-2 t-small">When are your exams?</div>
                <Segmented
                  label="Exam series"
                  className="flex w-full flex-wrap"
                  value={examSeries}
                  onChange={setExamSeries}
                  options={series.slice(0, 3).map((s) => ({ value: s, label: s }))}
                />
              </div>
              <div className="mt-5">
                <div className="mb-1.5 font-medium text-ink-2 t-small">Target grades</div>
                <ul className="panel divide-y divide-line">
                  {chosen.map((id) => {
                    const subject = subjectById(id)!
                    return (
                      <li key={id} className="flex items-center justify-between gap-4 px-4 py-2.5">
                        <span>
                          {subject.name} <span className="font-mono text-muted t-caption">{subject.code}</span>
                        </span>
                        <Select aria-label={`Target grade for ${subject.name}`} value={grades[id] ?? defaultGrade} onChange={(e) => setGrades({ ...grades, [id]: e.target.value })} className="w-20">
                          {gradeOptions.map((g) => (
                            <option key={g}>{g}</option>
                          ))}
                        </Select>
                      </li>
                    )
                  })}
                </ul>
              </div>
            </>
          )}

          {step === 5 && (
            <>
              <Heading title="How do you like to study?" note="A realistic plan beats an ambitious one." />
              <div className="space-y-6">
                <div>
                  <div className="mb-1.5 font-medium text-ink-2 t-small">Time on a study day</div>
                  <Segmented
                    label="Time on a study day"
                    className="flex w-full"
                    value={String(prefs.dailyMinutes)}
                    onChange={(v) => setPrefs({ ...prefs, dailyMinutes: Number(v) })}
                    options={['30', '45', '60', '90'].map((v) => ({ value: v, label: `${v} min` }))}
                  />
                </div>
                <fieldset>
                  <legend className="mb-1.5 font-medium text-ink-2 t-small">Study days</legend>
                  <div className="flex flex-wrap gap-1.5">
                    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d, i) => {
                      const day = (i + 1) % 7
                      return (
                        <Chip
                          key={d}
                          active={prefs.studyDays.includes(day)}
                          onClick={() =>
                            setPrefs({
                              ...prefs,
                              studyDays: prefs.studyDays.includes(day) ? prefs.studyDays.filter((x) => x !== day) : [...prefs.studyDays, day],
                            })
                          }
                        >
                          {d}
                        </Chip>
                      )
                    })}
                  </div>
                  {!prefs.studyDays.length && <p className="mt-1.5 text-bad t-caption">Choose at least one day.</p>}
                </fieldset>
                <div>
                  <div className="mb-1.5 font-medium text-ink-2 t-small">Best time of day</div>
                  <Segmented
                    label="Best time of day"
                    className="flex w-full"
                    value={prefs.studyTime}
                    onChange={(studyTime) => setPrefs({ ...prefs, studyTime })}
                    options={[
                      { value: 'morning', label: 'Morning' },
                      { value: 'afternoon', label: 'Afternoon' },
                      { value: 'evening', label: 'Evening' },
                    ]}
                  />
                </div>
              </div>
            </>
          )}

          {step === 6 && (
            <>
              <Heading
                title={built >= plan.length ? `Ready when you are, ${firstName.trim()}.` : 'Setting up your dashboard'}
                note={built >= plan.length ? 'Your record starts empty. It fills as you practise.' : 'This only takes a moment.'}
              />
              <ul className="panel divide-y divide-line" aria-live="polite">
                {plan.map((line, i) => (
                  <li key={line} className={cx('flex items-center gap-3 px-4 py-3 transition-opacity duration-300', i > built && 'opacity-35')}>
                    <span className={cx('grid size-5 place-items-center rounded-full border', i < built ? 'border-accent bg-accent text-on-accent' : 'border-line-2')}>
                      {i < built ? <Check className="size-3" strokeWidth={3} aria-hidden /> : i === built ? <span className="size-1.5 animate-pulse rounded-full bg-accent" /> : null}
                    </span>
                    {line}
                  </li>
                ))}
              </ul>
              <Button variant="primary" size="lg" className="mt-6 w-full" disabled={built < plan.length} onClick={finish}>
                Open my dashboard
              </Button>
            </>
          )}

          {step > 0 && step < 6 && (
            <div className="mt-8 flex items-center justify-between">
              <Button variant="ghost" size="lg" icon={<ArrowLeft className="size-4" aria-hidden />} onClick={() => setStep(step - 1)}>
                Back
              </Button>
              <Button type="submit" variant="primary" size="lg" disabled={!canContinue} iconRight={<ArrowRight className="size-4" aria-hidden />}>
                {step === 5 ? 'Build my dashboard' : 'Continue'}
              </Button>
            </div>
          )}
        </motion.form>
      </main>
    </div>
  )
}
