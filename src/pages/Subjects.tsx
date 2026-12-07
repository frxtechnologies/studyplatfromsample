import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Ellipsis, Plus } from 'lucide-react'
import { Page } from '@/components/shell/AppShell'
import { Button, ButtonLink, IconButton, SearchInput, Segmented, Select, Field } from '@/components/ui/controls'
import { Code, EmptyState, PageHeader, ProgressBar } from '@/components/ui/display'
import { Confirm, Modal, Popover, toast } from '@/components/ui/overlay'
import { BOARDS, LEVELS, SUBJECTS, levelLabel } from '@/data/subjects'
import { topicsFor } from '@/data/syllabus'
import { cx, pct } from '@/lib/utils'
import { enrolled, mastery, statusOf, subjectSummary, STATUS_LABEL } from '@/services/insights'
import { addSubject, removeSubject } from '@/store/actions'
import { useApp } from '@/store/store'
import type { Level, Subject, TopicStat } from '@/types'

/** One tick per syllabus topic, coloured by how well it is going. */
export function TopicTicks({ subject, stats }: { subject: Subject; stats: Record<string, TopicStat> }) {
  return (
    <div className="flex flex-wrap gap-[3px]">
      {topicsFor(subject.content).map((t) => {
        const status = statusOf(mastery(stats[t.id]))
        return (
          <Link
            key={t.id}
            to={`/subjects/${subject.id}/topics/${t.id}`}
            title={`${t.title}: ${STATUS_LABEL[status]}`}
            aria-label={`${t.title}: ${STATUS_LABEL[status]}`}
            className={cx(
              'h-4 w-[7px] rounded-[2px] transition-transform hover:scale-y-125',
              status === 'strong' ? 'bg-good' : status === 'developing' ? 'bg-warn' : status === 'weak' ? 'bg-bad' : 'bg-line-2',
            )}
          />
        )
      })}
    </div>
  )
}

export function AddSubjectDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const state = useApp()
  const [level, setLevel] = useState<Level>(state.profile.level)
  const [board, setBoard] = useState('cambridge')
  const [query, setQuery] = useState('')
  const rows = SUBJECTS.filter((s) => s.level === level && `${s.name} ${s.code}`.toLowerCase().includes(query.toLowerCase().trim()))

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add subjects"
      description="Syllabus codes are shown beside each subject."
      footer={
        <Button variant="primary" onClick={onClose}>
          Done
        </Button>
      }
    >
      <div className="space-y-3 border-b border-line px-5 py-4">
        <Field label="Examination board">
          {(p) => (
            <Select {...p} value={board} onChange={(e) => setBoard(e.target.value)} className="w-full">
              {BOARDS.map((b) => (
                <option key={b.id} value={b.id} disabled={!b.available}>
                  {b.label}
                  {!b.available && ' (planned)'}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Segmented
          label="Qualification"
          className="flex w-full"
          value={level}
          onChange={setLevel}
          options={LEVELS.map((l) => ({ value: l.id, label: l.short }))}
        />
        <SearchInput value={query} onChange={setQuery} label="Search subjects" placeholder="Search by name or code" />
      </div>
      <ul className="divide-y divide-line">
        {rows.map((s) => {
          const added = state.subjects.some((x) => x.subjectId === s.id)
          return (
            <li key={s.id} className="flex items-center justify-between gap-4 px-5 py-2.5">
              <span className="min-w-0">
                <span className="block truncate font-medium">{s.name}</span>
                <span className="text-muted t-caption">
                  <Code>{s.code}</Code> · {s.content ? 'sample content included' : 'no sample content yet'}
                </span>
              </span>
              {added ? (
                <span className="flex items-center gap-1 text-muted t-small">
                  <Check className="size-4" aria-hidden /> Added
                </span>
              ) : (
                <Button
                  size="sm"
                  aria-label={`Add ${s.name} ${s.code}`}
                  onClick={() => {
                    addSubject(s.id, level === 'as-level' ? 'a' : 'A')
                    toast(`${s.name} added`)
                  }}
                >
                  Add
                </Button>
              )}
            </li>
          )
        })}
        {!rows.length && <li className="px-5 py-8 text-center text-muted">No subject matches “{query}”.</li>}
      </ul>
    </Modal>
  )
}

export default function Subjects() {
  const state = useApp()
  const [adding, setAdding] = useState(false)
  const [removing, setRemoving] = useState<Subject | null>(null)
  const subjects = enrolled(state)

  return (
    <Page>
      <PageHeader
        title="My subjects"
        description="Each subject has its own workspace: syllabus, papers, practice, marking schemes, resources and performance."
        actions={
          <Button variant="primary" icon={<Plus className="size-4" aria-hidden />} onClick={() => setAdding(true)}>
            Add subject
          </Button>
        }
      />

      {!subjects.length && (
        <div className="panel">
          <EmptyState
            title="Add your first subject"
            description="Parhai builds your dashboard around the subjects you are sitting."
            action={
              <Button variant="primary" onClick={() => setAdding(true)}>
                Add subject
              </Button>
            }
          />
        </div>
      )}

      <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {subjects.map((s) => {
          const sum = subjectSummary(s, state.topicStats)
          const target = state.subjects.find((x) => x.subjectId === s.id)?.targetGrade
          return (
            <li key={s.id} className="panel flex flex-col">
              <div className="flex items-start justify-between gap-3 px-5 pt-5">
                <div className="min-w-0">
                  <div className="text-muted t-caption">
                    <Code>{s.code}</Code> · Cambridge {levelLabel(s.level)}
                  </div>
                  <h2 className="mt-0.5 truncate t-title">
                    <Link to={`/subjects/${s.id}`} className="hover:underline">
                      {s.name}
                    </Link>
                  </h2>
                </div>
                <Popover
                  label={`${s.name} options`}
                  width="w-52"
                  trigger={({ open, toggle }) => (
                    <IconButton label={`${s.name} options`} aria-expanded={open} onClick={toggle} className="-mt-1 -mr-2">
                      <Ellipsis className="size-4" />
                    </IconButton>
                  )}
                >
                  {(close) => (
                    <div className="p-1.5">
                      <Link className="block rounded-md px-2.5 py-2 t-small hover:bg-sunken" to={`/subjects/${s.id}?tab=resources`} onClick={close}>
                        Resources
                      </Link>
                      <Link className="block rounded-md px-2.5 py-2 t-small hover:bg-sunken" to="/settings?section=subjects" onClick={close}>
                        Change target grade
                      </Link>
                      <button
                        type="button"
                        className="block w-full rounded-md px-2.5 py-2 text-left text-bad t-small hover:bg-bad-soft"
                        onClick={() => {
                          close()
                          setRemoving(s)
                        }}
                      >
                        Remove subject
                      </button>
                    </div>
                  )}
                </Popover>
              </div>

              <div className="flex-1 px-5 pt-4 pb-5">
                {sum.total ? (
                  <>
                    <div className="flex items-center gap-3">
                      <ProgressBar value={sum.progress} tone="ink" label={`${s.name} progress`} className="flex-1" />
                      <span className="font-semibold t-small num">{pct(sum.progress)}</span>
                    </div>
                    <dl className="mt-4 grid grid-cols-4 gap-3">
                      {[
                        ['Done', sum.completed],
                        ['To go', sum.remaining],
                        ['Marks', sum.accuracy === null ? '—' : pct(sum.accuracy)],
                        ['Target', target],
                      ].map(([k, v]) => (
                        <div key={k}>
                          <dt className="text-muted t-caption">{k}</dt>
                          <dd className="font-semibold num">{v}</dd>
                        </div>
                      ))}
                    </dl>
                    <div className="mt-4">
                      <TopicTicks subject={s} stats={state.topicStats} />
                    </div>
                  </>
                ) : (
                  <p className="text-muted t-small">This subject is on your list. Its topic map and questions are not part of the prototype yet.</p>
                )}
              </div>

              <div className="flex flex-wrap gap-2 border-t border-line px-5 py-3">
                <ButtonLink size="sm" to={`/subjects/${s.id}`}>
                  Open workspace
                </ButtonLink>
                {s.content && (
                  <ButtonLink size="sm" variant="ghost" to={`/practice?subject=${s.id}`}>
                    Practise
                  </ButtonLink>
                )}
                <ButtonLink size="sm" variant="ghost" to={`/past-papers?subject=${s.code}`}>
                  Past papers
                </ButtonLink>
              </div>
            </li>
          )
        })}
      </ul>

      {subjects.some((s) => s.content) && (
        <p className="mt-4 text-muted t-caption">Each tick is one syllabus topic: green strong, amber developing, red needs work, grey not attempted.</p>
      )}

      <AddSubjectDialog open={adding} onClose={() => setAdding(false)} />
      <Confirm
        open={!!removing}
        title={`Remove ${removing?.name}?`}
        description="Planned sessions and targets for this subject are removed. Your practice marks are kept, so adding it again restores your progress."
        confirmLabel="Remove subject"
        onClose={() => setRemoving(null)}
        onConfirm={() => {
          if (!removing) return
          removeSubject(removing.id)
          toast(`${removing.name} removed`)
        }}
      />
    </Page>
  )
}
