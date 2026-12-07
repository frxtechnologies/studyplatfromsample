import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowUp, Check, Copy, FileText, History, Image as ImageIcon, PanelRight, Paperclip, Plus, Trash2, X } from 'lucide-react'
import { Blocks, MarkCodeTag } from '@/components/academic/Blocks'
import { Button, IconButton, Select } from '@/components/ui/controls'
import { Code, MasteryStrip } from '@/components/ui/display'
import { Modal, toast } from '@/components/ui/overlay'
import { lessonById } from '@/data/lessons'
import { levelLabel, subjectById } from '@/data/subjects'
import { SYLLABUS, topicById, topicTitle } from '@/data/syllabus'
import { daysBetween, relativeDay, todayKey, toKey } from '@/lib/date'
import { cx, fileSize, pct } from '@/lib/utils'
import { mastery, statusOf, studyable } from '@/services/insights'
import { findLesson, lessonForTopic, lessonsFor } from '@/services/tutor'
import { MAX_BYTES } from '@/services/checker'
import { addMessage, createThread, deleteThread, restoreThread } from '@/store/actions'
import { getState, useApp } from '@/store/store'
import type { Attachment, Lesson, Subject, TutorMessage, TutorThread } from '@/types'

const NOTICE = 'Prepared explanation shown by the prototype. It is not an official Cambridge marking scheme.'

function lessonText(lesson: Lesson) {
  return [
    lesson.title,
    ...lesson.blocks.map((b) => {
      switch (b.type) {
        case 'p':
        case 'h':
          return b.text
        case 'list':
          return b.items.map((i) => `- ${i}`).join('\n')
        case 'math':
          return b.tex
        case 'steps':
          return b.items.map((s, i) => `${i + 1}. ${s.title} ${s.text ?? s.tex ?? ''}`).join('\n')
        case 'table':
          return [b.head, ...b.rows].map((r) => r.join(' | ')).join('\n')
        case 'definition':
          return `${b.term}: ${b.text}`
        case 'example':
          return `${b.title}: ${b.text} ${b.tex ?? ''}`
        case 'code':
          return b.code
        case 'command-word':
          return `${b.word}: ${b.meaning} ${b.use}`
        case 'exam-answer':
          return [b.question, ...b.lines.map((l) => `${l.text} ${l.code ?? ''}`)].join('\n')
        case 'marking':
          return b.points.map((p) => `${p.code} ${p.text}`).join('\n')
        case 'warning':
          return `${b.title}: ${b.text}`
        case 'diagram':
          return `[Diagram: ${b.caption}]`
      }
    }),
    NOTICE,
  ].join('\n\n')
}

function AttachmentChip({ file, onRemove }: { file: Attachment; onRemove?: () => void }) {
  const Icon = file.kind === 'pdf' ? FileText : ImageIcon
  return (
    <span className="inline-flex max-w-full items-center gap-2 rounded-md border border-line bg-surface py-1 pr-1 pl-2.5 t-small">
      <Icon className="size-3.5 shrink-0 text-muted" aria-hidden />
      <span className="truncate">{file.name}</span>
      <span className="shrink-0 text-muted t-caption">{fileSize(file.size)}</span>
      {onRemove ? (
        <IconButton label={`Remove ${file.name}`} size="sm" onClick={onRemove}>
          <X className="size-3.5" />
        </IconButton>
      ) : (
        <span className="w-1" />
      )}
    </span>
  )
}

function Answer({
  message,
  thread,
  animate,
  onAsk,
}: {
  message: TutorMessage
  thread: TutorThread
  animate: boolean
  onAsk: (prompt: string, practiceTopic?: string) => void
}) {
  const [copied, setCopied] = useState(false)
  const lesson = message.lessonId ? lessonById(message.lessonId) : null
  const subject = subjectById(thread.subjectId)

  if (!lesson) {
    const options = lessonsFor(subject?.content ?? null).slice(0, 5)
    return (
      <div className="rounded-lg border border-dashed border-line-2 p-5">
        <p className="font-medium">{message.text}</p>
        <p className="mt-1 text-muted t-small">
          The prototype holds a small set of prepared explanations instead of a live model. These are available for {subject?.name}:
        </p>
        <ul className="mt-3 space-y-1.5">
          {options.map((l) => (
            <li key={l.id}>
              <button type="button" onClick={() => onAsk(l.prompt)} className="text-left text-accent underline-offset-4 hover:underline">
                {l.prompt}
              </button>
            </li>
          ))}
        </ul>
      </div>
    )
  }

  return (
    <motion.article
      initial={animate ? { opacity: 0, y: 8 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      <h3 className="mb-4 t-title">{lesson.title}</h3>
      <Blocks blocks={lesson.blocks} />

      <footer className="mt-6 border-t border-line pt-4">
        <div className="text-muted t-caption">Based on</div>
        <ul className="mt-1.5 flex flex-wrap gap-2">
          {lesson.sources.map((s, i) => {
            const body = (
              <>
                <span className="font-mono text-muted">{i + 1}</span>
                <span>
                  <span className="font-medium">{s.label}</span> <span className="text-muted">· {s.detail}</span>
                </span>
              </>
            )
            return (
              <li key={s.detail} className="flex">
                {s.resourceId ? (
                  <Link to={`/resources/${s.resourceId}`} className="flex gap-2 rounded-md border border-line px-2.5 py-1.5 t-caption hover:border-line-2 hover:bg-hover">
                    {body}
                  </Link>
                ) : (
                  <span className="flex gap-2 rounded-md border border-line px-2.5 py-1.5 t-caption">{body}</span>
                )}
              </li>
            )
          })}
        </ul>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-muted t-caption">{NOTICE}</p>
          <div className="flex gap-1">
            <Button
              size="sm"
              variant="ghost"
              icon={copied ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
              onClick={() =>
                navigator.clipboard?.writeText(lessonText(lesson)).then(
                  () => {
                    setCopied(true)
                    setTimeout(() => setCopied(false), 1600)
                  },
                  () => toast('Copying is blocked in this browser'),
                )
              }
            >
              {copied ? 'Copied' : 'Copy'}
            </Button>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {lesson.followUps.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => onAsk(f, lesson.topicId)}
              className="rounded-md border border-line-2 bg-surface px-3 py-1.5 text-left t-small hover:border-accent hover:text-accent"
            >
              {f}
            </button>
          ))}
        </div>
      </footer>
    </motion.article>
  )
}

function ThreadList({ threads, activeId, onNew, onDelete }: { threads: TutorThread[]; activeId?: string; onNew: () => void; onDelete: (t: TutorThread) => void }) {
  const today = todayKey()
  const groups = [
    ['Today', threads.filter((t) => toKey(new Date(t.updatedAt)) === today)],
    ['Past week', threads.filter((t) => { const d = daysBetween(toKey(new Date(t.updatedAt)), today); return d > 0 && d <= 7 })],
    ['Earlier', threads.filter((t) => daysBetween(toKey(new Date(t.updatedAt)), today) > 7)],
  ] as const

  return (
    <div className="flex h-full flex-col">
      <div className="p-3">
        <Button className="w-full" icon={<Plus className="size-4" aria-hidden />} onClick={onNew}>
          New session
        </Button>
      </div>
      <div className="scroll-quiet min-h-0 flex-1 overflow-y-auto px-3 pb-3">
        {!threads.length && <p className="px-1 text-muted t-small">Your sessions will be listed here.</p>}
        {groups.map(([label, list]) =>
          list.length ? (
            <section key={label} className="mb-3">
              <h3 className="px-2 py-1 font-medium text-muted t-caption">{label}</h3>
              <ul>
                {list.map((t) => (
                  <li key={t.id} className="group flex items-center">
                    <Link
                      to={`/tutor/${t.id}`}
                      aria-current={t.id === activeId ? 'page' : undefined}
                      className="min-w-0 flex-1 rounded-md px-2 py-1.5 hover:bg-sunken aria-[current=page]:bg-sunken"
                    >
                      <span className="block truncate font-medium t-small">{t.title}</span>
                      <span className="block truncate text-muted t-caption">
                        {subjectById(t.subjectId)?.name} · {relativeDay(toKey(new Date(t.updatedAt)))}
                      </span>
                    </Link>
                    <IconButton
                      label={`Delete session ${t.title}`}
                      size="sm"
                      className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100"
                      onClick={() => onDelete(t)}
                    >
                      <Trash2 className="size-3.5" />
                    </IconButton>
                  </li>
                ))}
              </ul>
            </section>
          ) : null,
        )}
      </div>
    </div>
  )
}

const COMMAND_WORDS = [
  ['State', 'A fact, no reasoning'],
  ['Describe', 'What happens'],
  ['Explain', 'Why or how'],
  ['Calculate', 'Working and answer'],
  ['Show that', 'Every step to a given result'],
]

function ContextPanel({ subject, topicId, lesson }: { subject: Subject; topicId: string; lesson: Lesson | null }) {
  const state = useApp()
  const value = mastery(state.topicStats[topicId])
  return (
    <div className="space-y-6 p-4">
      <section>
        <h3 className="font-medium text-muted t-caption">This session</h3>
        <div className="mt-1 font-semibold">{topicTitle(topicId)}</div>
        <div className="text-muted t-small">
          {subject.name} <Code>{subject.code}</Code> · {levelLabel(subject.level)}
        </div>
        <div className="mt-2 flex items-center gap-2">
          <MasteryStrip value={value} status={statusOf(value)} />
          <span className="text-muted t-caption num">{value === null ? 'Not attempted' : `${pct(value)} of marks`}</span>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <Link to={`/subjects/${subject.id}/topics/${topicId}`} className="rounded-sm border border-line-2 px-2 py-1 t-caption hover:bg-hover">
            Topic page
          </Link>
          <Link to={`/practice?topic=${topicId}`} className="rounded-sm border border-line-2 px-2 py-1 t-caption hover:bg-hover">
            Practise
          </Link>
        </div>
      </section>
      <section>
        <h3 className="font-medium text-muted t-caption">Command words</h3>
        <dl className="mt-1.5 divide-y divide-line border-y border-line">
          {COMMAND_WORDS.map(([w, m]) => (
            <div key={w} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-2 py-1.5 t-caption">
              <dt className="font-semibold">{w}</dt>
              <dd className="text-muted">{m}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section>
        <h3 className="font-medium text-muted t-caption">Mark codes</h3>
        <ul className="mt-2 space-y-1.5">
          {[
            ['M1', 'Correct method'],
            ['A1', 'Accurate answer'],
            ['B1', 'Independent point'],
          ].map(([c, m]) => (
            <li key={c} className="flex items-center gap-2 t-caption">
              <MarkCodeTag code={c} />
              <span className="text-muted">{m}</span>
            </li>
          ))}
        </ul>
      </section>
      {lesson && (
        <section>
          <h3 className="font-medium text-muted t-caption">Sources for the latest answer</h3>
          <ol className="mt-1.5 space-y-1.5">
            {lesson.sources.map((s, i) => (
              <li key={s.detail} className="flex gap-2 t-caption">
                <span className="font-mono text-muted">{i + 1}</span>
                <span>
                  {s.label}: <span className="text-muted">{s.detail}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  )
}

export default function Tutor() {
  const state = useApp()
  const { threadId } = useParams()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const thread = state.threads.find((t) => t.id === threadId)
  const subjects = studyable(state)

  const requested = params.get('topic')
  const [subjectId, setSubjectId] = useState(
    () => params.get('subject') ?? (requested ? subjects.find((s) => s.content === topicById(requested)?.content)?.id : undefined) ?? subjects[0]?.id ?? 'maths-4024',
  )
  const [topicId, setTopicId] = useState(() => requested ?? '')
  const subject = subjectById(thread?.subjectId ?? subjectId) ?? subjectById('maths-4024')!
  const content = subject.content ?? 'maths'
  const topic = thread?.topicId ?? (topicById(topicId)?.content === content ? topicId : SYLLABUS[content][0].topics[0].id)

  const [draft, setDraft] = useState('')
  const [files, setFiles] = useState<Attachment[]>([])
  const [thinking, setThinking] = useState<string | null>(null)
  const [fresh, setFresh] = useState<string | null>(null)
  const [panel, setPanel] = useState<'history' | 'context' | null>(null)
  const [showContext, setShowContext] = useState(true)
  const composer = useRef<HTMLTextAreaElement>(null)
  const picker = useRef<HTMLInputElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => setPanel(null), [threadId])

  // Bring the newest question to the top of the reading area.
  useEffect(() => {
    const box = scroller.current
    if (!box) return
    const asks = box.querySelectorAll<HTMLElement>('[data-question]')
    const last = asks[asks.length - 1]
    if (last) box.scrollTo({ top: last.offsetTop - 20, behavior: thinking || fresh ? 'smooth' : 'auto' })
    else box.scrollTo({ top: 0 })
  }, [threadId, thread?.messages.length, thinking, fresh])

  const ask = (prompt: string, attachments: Attachment[] = [], practiceTopic = topic) => {
    const text = prompt.trim()
    if ((!text && !attachments.length) || thinking) return

    if (/^practise /i.test(text) && !attachments.length) {
      navigate(`/practice?topic=${practiceTopic}`)
      return
    }

    const question = text || 'Please look at the attached work.'
    const id =
      thread?.id ??
      createThread({ title: question.length > 48 ? `${question.slice(0, 46).trim()}…` : question, subjectId: subject.id, topicId: topic })
    addMessage(id, { role: 'student', text: question, attachments: attachments.length ? attachments : undefined })
    if (!thread) navigate(`/tutor/${id}`)
    setDraft('')
    setFiles([])
    setThinking(id)

    timer.current = setTimeout(() => {
      const lesson = findLesson(question, { content, topicId: topic })
      if (!getState().threads.some((t) => t.id === id)) return setThinking(null)
      addMessage(
        id,
        lesson
          ? { role: 'tutor', lessonId: lesson.id }
          : {
              role: 'tutor',
              text: attachments.length
                ? 'This prototype cannot read attachments yet, so I have not looked at your file.'
                : 'I do not have a prepared explanation for that yet.',
            },
      )
      setThinking(null)
      setFresh(id)
    }, 900)
  }

  const attach = (list: FileList | null) => {
    if (!list) return
    const next: Attachment[] = []
    for (const f of list) {
      const pdf = f.type === 'application/pdf' || /\.pdf$/i.test(f.name)
      if (!pdf && !f.type.startsWith('image/')) toast(`${f.name} is not a PDF or image`)
      else if (f.size > MAX_BYTES) toast(`${f.name} is larger than 25 MB`)
      else next.push({ name: f.name, size: f.size, kind: pdf ? 'pdf' : 'image' })
    }
    setFiles((x) => [...x, ...next].slice(0, 4))
  }

  const remove = (t: TutorThread) => {
    deleteThread(t.id)
    if (t.id === thread?.id) navigate('/tutor')
    toast('Session deleted', { label: 'Undo', run: () => restoreThread(t) })
  }

  const newSession = () => {
    setPanel(null)
    setDraft('')
    navigate('/tutor')
    composer.current?.focus()
  }

  const lastLessonId = [...(thread?.messages ?? [])].reverse().find((m) => m.lessonId)?.lessonId
  const lastLesson = lastLessonId ? (lessonById(lastLessonId) ?? null) : null

  const suggestions = [
    { title: 'Explain a difficult topic', note: topicTitle(topic), run: () => ask(lessonForTopic(content, topic)?.prompt ?? `Explain ${topicTitle(topic)}`) },
    {
      title: 'Solve an examination question',
      note: 'Worked line by line, with the marks',
      run: () => ask(lessonsFor(subject.content).find((l) => l.blocks.some((b) => b.type === 'exam-answer'))?.prompt ?? 'How do I read a marking scheme?'),
    },
    { title: 'Understand a marking scheme', note: 'M, A and B marks', run: () => ask('How do I read a marking scheme? What do M1, A1 and B1 mean?') },
    { title: 'Practise a specific topic', note: `Questions on ${topicTitle(topic)}`, run: () => navigate(`/practice?topic=${topic}`) },
    {
      title: 'Clarify a concept',
      note: 'Type what is unclear',
      run: () => {
        setDraft('Can you clarify ')
        composer.current?.focus()
      },
    },
  ]

  const list = <ThreadList threads={state.threads} activeId={thread?.id} onNew={newSession} onDelete={remove} />

  return (
    <div className="flex h-[calc(100dvh-3.5rem-5rem)] md:h-[calc(100dvh-3.5rem)]">
      <aside aria-label="Session history" className="hidden w-60 shrink-0 border-r border-line xl:block">
        {list}
      </aside>

      <section aria-label="Learning space" className="flex min-w-0 flex-1 flex-col">
        <div className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-2 md:px-5">
          <IconButton label="Session history" className="xl:hidden" onClick={() => setPanel('history')}>
            <History className="size-4" />
          </IconButton>
          <Select
            aria-label="Subject"
            className="min-w-0 flex-1 sm:flex-none"
            value={subject.id}
            disabled={!!thread}
            onChange={(e) => {
              setSubjectId(e.target.value)
              setTopicId('')
            }}
          >
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} {s.code}
              </option>
            ))}
            {!subjects.some((s) => s.id === subject.id) && <option value={subject.id}>{subject.name}</option>}
          </Select>
          <span className="hidden h-9 items-center rounded-md border border-line px-3 text-muted t-small lg:inline-flex">{levelLabel(subject.level)}</span>
          <Select aria-label="Topic" className="min-w-0 max-sm:order-last max-sm:basis-full sm:max-w-64 sm:flex-1" value={topic} disabled={!!thread} onChange={(e) => setTopicId(e.target.value)}>
            {SYLLABUS[content].map((u) => (
              <optgroup key={u.id} label={u.title}>
                {u.topics.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </optgroup>
            ))}
          </Select>
          <div className="ml-auto flex">
            {thread && (
              <IconButton label="New session" onClick={newSession}>
                <Plus className="size-4" />
              </IconButton>
            )}
            <IconButton
              label="Study context"
              aria-pressed={showContext}
              onClick={() => (window.matchMedia('(min-width: 1280px)').matches ? setShowContext((v) => !v) : setPanel('context'))}
            >
              <PanelRight className="size-4" />
            </IconButton>
          </div>
        </div>

        <div ref={scroller} className="scroll-quiet relative min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto max-w-[46rem] px-4 py-6 md:px-6 md:py-8">
            {!thread ? (
              <div className="pt-2 md:pt-8">
                <h1 className="t-display">Welcome to your learning space.</h1>
                <p className="mt-1 text-muted">What are we working on today?</p>
                <ul className="mt-6 divide-y divide-line border-y border-line">
                  {suggestions.map((s) => (
                    <li key={s.title}>
                      <button type="button" onClick={s.run} className="group flex w-full items-center gap-4 py-3 text-left">
                        <span className="min-w-0 flex-1">
                          <span className="block font-medium group-hover:text-accent">{s.title}</span>
                          <span className="block truncate text-muted t-small">{s.note}</span>
                        </span>
                        <ArrowUp className="size-4 rotate-45 text-faint group-hover:text-accent" aria-hidden />
                      </button>
                    </li>
                  ))}
                </ul>
                <h2 className="mt-8 mb-2 t-heading">Ready-made explanations for {subject.name}</h2>
                <div className="flex flex-wrap gap-2">
                  {lessonsFor(subject.content).map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => ask(l.prompt)}
                      className="rounded-md border border-line-2 bg-surface px-3 py-1.5 t-small hover:border-accent hover:text-accent"
                    >
                      {l.title}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-8" aria-live="polite">
                <h1 className="sr-only">{thread.title}</h1>
                {thread.messages.map((m, i) =>
                  m.role === 'student' ? (
                    <div key={m.id} data-question className={cx(i > 0 && 'border-t-2 border-ink pt-6')}>
                      <div className="text-muted t-caption">You asked</div>
                      <h2 className="mt-0.5 text-lg leading-snug font-semibold tracking-[-0.01em] whitespace-pre-wrap">{m.text}</h2>
                      {m.attachments && (
                        <div className="mt-2 flex flex-wrap gap-2">
                          {m.attachments.map((a) => (
                            <AttachmentChip key={a.name} file={a} />
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <Answer key={m.id} message={m} thread={thread} animate={fresh === thread.id && i === thread.messages.length - 1} onAsk={(prompt, practiceTopic) => ask(prompt, [], practiceTopic)} />
                  ),
                )}
                {thinking === thread.id && (
                  <div role="status" className="space-y-2.5">
                    <div className="text-muted t-small">Preparing an explanation</div>
                    <div className="h-0.5 w-40 overflow-hidden rounded-full bg-line">
                      <motion.div className="h-full bg-accent" initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: 0.9, ease: 'easeInOut' }} />
                    </div>
                  </div>
                )}
                <div aria-hidden className="h-24" />
              </div>
            )}
          </div>
        </div>

        <form
          className="px-3 pb-3 md:px-6 md:pb-5"
          onSubmit={(e: FormEvent) => {
            e.preventDefault()
            ask(draft, files)
          }}
        >
          <div className="mx-auto max-w-[46rem] rounded-lg border border-line-2 bg-surface focus-within:border-accent">
            {files.length > 0 && (
              <div className="flex flex-wrap gap-2 px-3 pt-3">
                {files.map((f) => (
                  <AttachmentChip key={f.name} file={f} onRemove={() => setFiles(files.filter((x) => x !== f))} />
                ))}
              </div>
            )}
            <div className="flex items-end gap-1 p-1.5">
              <input
                ref={picker}
                type="file"
                multiple
                accept="image/*,.pdf"
                className="sr-only"
                tabIndex={-1}
                aria-hidden
                onChange={(e) => {
                  attach(e.target.files)
                  e.target.value = ''
                }}
              />
              <IconButton label="Attach a photo or PDF" onClick={() => picker.current?.click()}>
                <Paperclip className="size-4" />
              </IconButton>
              <textarea
                ref={composer}
                rows={1}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                    e.preventDefault()
                    ask(draft, files)
                  }
                }}
                aria-label="Your question"
                placeholder={`Ask about ${topicTitle(topic).toLowerCase()}`}
                className="field-sizing-content max-h-40 min-h-9 min-w-0 flex-1 resize-none bg-transparent px-1.5 py-2 outline-none placeholder:text-muted"
              />
              <button
                type="submit"
                aria-label="Send"
                disabled={(!draft.trim() && !files.length) || !!thinking}
                className="grid size-9 shrink-0 place-items-center rounded-md bg-accent text-on-accent hover:bg-accent-hover disabled:bg-sunken disabled:text-faint pointer-coarse:size-11"
              >
                <ArrowUp className="size-4" aria-hidden />
              </button>
            </div>
          </div>
          <p className="mx-auto mt-1.5 hidden max-w-[46rem] text-muted t-caption sm:block">
            Enter to send, Shift + Enter for a new line. Prototype answers are prepared in advance; always check against your syllabus.
          </p>
        </form>
      </section>

      {showContext && (
        <aside aria-label="Study context" className="scroll-quiet hidden w-64 shrink-0 overflow-y-auto border-l border-line xl:block">
          <ContextPanel subject={subject} topicId={topic} lesson={lastLesson} />
        </aside>
      )}

      <Modal open={panel !== null} onClose={() => setPanel(null)} title={panel === 'history' ? 'Sessions' : 'Study context'}>
        {panel === 'history' && <div className="h-[55dvh]">{list}</div>}
        {panel === 'context' && <ContextPanel subject={subject} topicId={topic} lesson={lastLesson} />}
      </Modal>
    </div>
  )
}
