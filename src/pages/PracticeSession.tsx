import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowLeft, ArrowRight, Clock, Flag } from 'lucide-react'
import { Diagram } from '@/components/academic/Diagram'
import { MarkingPoints } from '@/components/academic/MarkingPoints'
import { RichText } from '@/components/academic/RichText'
import { Page } from '@/components/shell/AppShell'
import { Button, Textarea } from '@/components/ui/controls'
import { Badge, MarkStrip, VerdictBadge } from '@/components/ui/display'
import { Confirm, toast } from '@/components/ui/overlay'
import { questionById } from '@/data/questions'
import { subjectById } from '@/data/subjects'
import { topicTitle } from '@/data/syllabus'
import { clock, cx } from '@/lib/utils'
import { markAnswer, verdict } from '@/services/marking'
import { discardPractice, finishPractice, patchPracticeItem, setPracticeIndex, tickPractice } from '@/store/actions'
import { useApp } from '@/store/store'

const SYMBOLS = ['²', '³', '√', 'π', '×', '÷', '−', '±', '≤', '≥', '°', 'θ', 'λ', 'Ω', '→']

export default function PracticeSession() {
  const state = useApp()
  const navigate = useNavigate()
  const session = state.practice
  const [ending, setEnding] = useState<'finish' | 'discard' | null>(null)
  const done = useRef(false)
  const input = useRef<HTMLTextAreaElement>(null)

  const index = session?.index ?? 0
  const item = session?.items[index]
  const question = item ? questionById(item.questionId) : undefined
  const submitted = !!item?.awarded

  useEffect(() => {
    if (!session) return
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') tickPractice(index)
    }, 1000)
    return () => clearInterval(timer)
  }, [index, session?.id])

  // Finishing clears the session; do not bounce back to setup while leaving.
  if (!session || !item || !question) return done.current ? null : <Navigate to="/practice" replace />

  const subject = subjectById(session.subjectId)
  const total = session.items.length
  const answeredCount = session.items.filter((i) => i.awarded).length
  const elapsed = session.items.reduce((n, i) => n + i.seconds, 0)
  const last = index === total - 1
  const canSubmit = item.answer.trim().length > 0

  const submit = () => {
    if (!canSubmit || submitted) return
    patchPracticeItem(index, { awarded: markAnswer(question, item.answer) })
  }

  const finish = () => {
    done.current = true
    const id = finishPractice()
    if (id) navigate(`/practice/results/${id}`, { replace: true })
    else {
      toast('Session ended with no answers')
      navigate('/practice', { replace: true })
    }
  }

  const go = (i: number) => {
    setPracticeIndex(i)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const insert = (symbol: string) => {
    const el = input.current
    if (!el) return
    const at = el.selectionStart ?? item.answer.length
    const to = el.selectionEnd ?? at
    patchPracticeItem(index, { answer: item.answer.slice(0, at) + symbol + item.answer.slice(to) })
    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(at + symbol.length, at + symbol.length)
    })
  }

  return (
    <Page width="narrow">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <Link to="/practice" className="text-muted t-small hover:text-ink hover:underline">
            {subject?.name} practice
          </Link>
          <h1 className="t-title">
            Question {index + 1} <span className="font-normal text-muted">of {total}</span>
          </h1>
        </div>
        <div className="flex items-center gap-3">
          {state.preferences.showTimer && (
            <span className="flex items-center gap-1.5 text-muted t-small num" aria-label={`Time spent ${clock(elapsed)}`}>
              <Clock className="size-4" aria-hidden />
              {clock(elapsed)}
            </span>
          )}
          <Button size="sm" onClick={() => (answeredCount < total ? setEnding('finish') : finish())}>
            End session
          </Button>
        </div>
      </div>

      <nav aria-label="Questions" className="no-scrollbar -mx-1 mb-4 flex gap-1.5 overflow-x-auto px-1 py-1">
        {session.items.map((it, i) => {
          const v = it.awarded ? verdict(it.awarded) : null
          return (
            <button
              key={it.questionId}
              type="button"
              onClick={() => go(i)}
              aria-current={i === index ? 'step' : undefined}
              aria-label={`Question ${i + 1}${v ? `, ${v}` : ', not answered'}${it.flagged ? ', flagged' : ''}`}
              className={cx(
                'relative size-9 shrink-0 rounded-md border font-medium t-small num pointer-coarse:size-11',
                v === 'correct' && 'border-transparent bg-good-soft text-good',
                v === 'partial' && 'border-transparent bg-warn-soft text-warn',
                v === 'incorrect' && 'border-transparent bg-bad-soft text-bad',
                !v && 'border-line-2 bg-surface text-ink-2',
                i === index && '!border-ink',
              )}
            >
              {i + 1}
              {it.flagged && <span className="absolute top-0.5 right-0.5 size-1.5 rounded-full bg-accent" />}
            </button>
          )
        })}
      </nav>

      <motion.article key={question.id} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.2 }} className="panel">
        <header className="flex flex-wrap items-center gap-2 border-b border-line px-5 py-3">
          <span className="font-medium t-small">{topicTitle(question.topicId)}</span>
          <Badge className="capitalize">{question.difficulty}</Badge>
          <Badge>{question.series} style</Badge>
          <span className="ml-auto font-mono font-medium t-small" aria-label={`${question.points.length} marks available`}>
            [{question.points.length}]
          </span>
        </header>

        <div className="px-5 py-5 sm:px-7">
          <div className="reading">
            <RichText>{question.stem}</RichText>
          </div>
          {question.diagram && (
            <div className="mt-4">
              <Diagram id={question.diagram} />
            </div>
          )}

          {question.options ? (
            <fieldset className="mt-5 space-y-2" disabled={submitted}>
              <legend className="sr-only">Choose one answer</legend>
              {question.options.map((o) => {
                const chosen = item.answer === o.id
                const right = submitted && o.id === question.correct
                const wrong = submitted && chosen && o.id !== question.correct
                return (
                  <label
                    key={o.id}
                    className={cx(
                      'flex items-center gap-3 rounded-md border px-3.5 py-3 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-accent',
                      !submitted && 'cursor-pointer',
                      !submitted && (chosen ? 'border-accent bg-accent-soft' : 'border-line-2 hover:border-faint'),
                      submitted && 'border-line',
                      right && '!border-good bg-good-soft',
                      wrong && '!border-bad bg-bad-soft',
                    )}
                  >
                    <input type="radio" name={question.id} value={o.id} checked={chosen} onChange={() => patchPracticeItem(index, { answer: o.id })} className="sr-only" />
                    <span className={cx('grid size-6 shrink-0 place-items-center rounded-full border font-semibold t-caption', chosen ? 'border-ink bg-ink text-canvas' : 'border-line-2')}>
                      {o.id}
                    </span>
                    <span className="min-w-0 flex-1">
                      <RichText>{o.text}</RichText>
                    </span>
                    {right && <span className="text-good t-caption">Correct answer</span>}
                    {wrong && <span className="text-bad t-caption">Your choice</span>}
                  </label>
                )
              })}
            </fieldset>
          ) : (
            <div className="mt-5">
              <label htmlFor="answer" className="mb-1.5 block font-medium text-ink-2 t-small">
                {question.type === 'short' ? 'Your answer (working earns method marks)' : 'Your answer'}
                {question.unit && <span className="font-normal text-muted"> · give units: {question.unit}</span>}
              </label>
              <Textarea
                id="answer"
                ref={input}
                rows={question.type === 'short' ? 3 : 6}
                value={item.answer}
                readOnly={submitted}
                onChange={(e) => patchPracticeItem(index, { answer: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) submit()
                }}
                className={cx(submitted && 'bg-sunken')}
              />
              {!submitted && (
                <div className="mt-2 flex flex-wrap gap-1" role="group" aria-label="Insert a symbol">
                  {SYMBOLS.map((s) => (
                    <button key={s} type="button" onClick={() => insert(s)} className="h-7 min-w-7 rounded-sm border border-line px-1.5 text-ink-2 t-small hover:bg-sunken pointer-coarse:h-10 pointer-coarse:min-w-10">
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {submitted && (
          <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} aria-label="Feedback" className="space-y-4 border-t border-line px-5 py-5 sm:px-7">
            <div className="flex flex-wrap items-center gap-3" role="status">
              <MarkStrip awarded={item.awarded!} size="lg" />
              <span className="t-title num">
                {item.awarded!.filter(Boolean).length} / {item.awarded!.length}
              </span>
              <VerdictBadge verdict={verdict(item.awarded!)} />
            </div>
            <MarkingPoints
              points={question.points}
              awarded={item.awarded!}
              onToggle={
                state.preferences.selfMarking && question.type !== 'multiple-choice'
                  ? (i) => patchPracticeItem(index, { awarded: item.awarded!.map((a, n) => (n === i ? !a : a)) })
                  : undefined
              }
            />
            {question.type !== 'multiple-choice' && (
              <p className="text-muted t-caption">
                Prototype marking looks for key words and values, so check each point yourself.
                {state.preferences.selfMarking && ' Select a tick or cross to correct it.'}
              </p>
            )}
            <div className="rounded-md bg-sunken px-4 py-3">
              <div className="font-medium text-muted t-caption">Model answer</div>
              <div className="mt-1 reading">
                <RichText>{question.modelAnswer}</RichText>
              </div>
              <div className="mt-3 font-medium text-muted t-caption">Why</div>
              <p className="mt-1">
                <RichText>{question.explanation}</RichText>
              </p>
            </div>
            <Link to={`/tutor?subject=${session.subjectId}&topic=${question.topicId}`} className="inline-block text-accent t-small hover:underline">
              Ask the tutor about {topicTitle(question.topicId).toLowerCase()}
            </Link>
          </motion.section>
        )}

        <footer className="flex flex-wrap items-center gap-2 border-t border-line px-5 py-3">
          <Button variant="ghost" icon={<ArrowLeft className="size-4" aria-hidden />} disabled={index === 0} onClick={() => go(index - 1)}>
            Previous
          </Button>
          <Button
            variant="ghost"
            aria-pressed={item.flagged}
            icon={<Flag className={cx('size-4', item.flagged && 'fill-current text-accent')} aria-hidden />}
            onClick={() => patchPracticeItem(index, { flagged: !item.flagged })}
          >
            {item.flagged ? 'Flagged' : 'Flag'}
          </Button>
          <div className="ml-auto flex gap-2">
            {!submitted ? (
              <>
                {!last && (
                  <Button onClick={() => go(index + 1)} iconRight={<ArrowRight className="size-4" aria-hidden />}>
                    Skip
                  </Button>
                )}
                {last && <Button onClick={() => setEnding('finish')}>Finish</Button>}
                <Button variant="primary" disabled={!canSubmit} onClick={submit}>
                  Submit answer
                </Button>
              </>
            ) : last ? (
              <Button variant="primary" onClick={() => (answeredCount < total ? setEnding('finish') : finish())}>
                See results
              </Button>
            ) : (
              <Button variant="primary" onClick={() => go(index + 1)} iconRight={<ArrowRight className="size-4" aria-hidden />}>
                Next question
              </Button>
            )}
          </div>
        </footer>
      </motion.article>

      <div className="mt-4 text-center">
        <button type="button" className="text-muted t-small hover:text-bad hover:underline" onClick={() => setEnding('discard')}>
          Discard this session
        </button>
      </div>

      <Confirm
        open={ending === 'finish'}
        title="End this session?"
        description={`${total - answeredCount} of ${total} questions are unanswered. They score no marks.`}
        confirmLabel="End and see results"
        onClose={() => setEnding(null)}
        onConfirm={finish}
      />
      <Confirm
        open={ending === 'discard'}
        title="Discard this session?"
        description="Your answers will not be saved to your progress."
        confirmLabel="Discard"
        onClose={() => setEnding(null)}
        onConfirm={() => {
          done.current = true
          discardPractice()
          navigate('/practice', { replace: true })
        }}
      />
    </Page>
  )
}
