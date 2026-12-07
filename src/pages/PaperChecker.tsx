import { useEffect, useRef, useState, type DragEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { AlertCircle, Check, ChevronRight, FileText, Info, Trash2, Upload as UploadIcon, ArrowUp, ArrowDown, Eye } from 'lucide-react'
import { Page } from '@/components/shell/AppShell'
import { Button, ButtonLink, IconButton } from '@/components/ui/controls'
import { Badge, Code, PageHeader, ProgressBar, SectionTitle } from '@/components/ui/display'
import { Modal, toast } from '@/components/ui/overlay'
import { SAMPLE_SCRIPT } from '@/data/checker'
import { CHECKER_PAPER_ID, paperById, paperRef, seriesLabel } from '@/data/papers'
import { subjectById } from '@/data/subjects'
import { relativeDay, toKey } from '@/lib/date'
import { cx, fileSize, plural, sum, uid } from '@/lib/utils'
import { ACCEPT, STAGES, STAGE_MS, readUpload, validate, type Upload } from '@/services/checker'
import { addReport, deleteReport } from '@/store/actions'
import { useApp } from '@/store/store'
import type { PaperReport } from '@/types'

const SCRIPT_PAGES = [
  SAMPLE_SCRIPT.filter((p) => p.questionNumber <= 3),
  SAMPLE_SCRIPT.filter((p) => p.questionNumber >= 4 && p.questionNumber <= 6),
  SAMPLE_SCRIPT.filter((p) => p.questionNumber >= 7),
]

/** A page of the sample candidate script, written out on lined paper. */
function ScriptPage({ index, className }: { index: number; className?: string }) {
  return (
    <div className={cx('script-paper rounded-xs border border-line-2 px-6 py-[30px]', className)}>
      {SCRIPT_PAGES[index].map((p) => (
        <div key={`${p.questionNumber}${p.label}`} className="mb-[30px] grid grid-cols-[3.25rem_minmax(0,1fr)]">
          <span>
            {p.questionNumber}
            {p.label && `(${p.label})`}
          </span>
          <span className="whitespace-pre-wrap">{p.answer}</span>
        </div>
      ))}
    </div>
  )
}

function Analysing({ source, count, onDone, onCancel }: { source: string; count: number; onDone: () => void; onCancel: () => void }) {
  const [stage, setStage] = useState(0)
  const done = useRef(onDone)
  useEffect(() => {
    done.current = onDone
  })

  useEffect(() => {
    if (stage >= STAGES.length) {
      done.current()
      return
    }
    const timer = setTimeout(() => setStage((s) => s + 1), STAGE_MS)
    return () => clearTimeout(timer)
  }, [stage])

  return (
    <Page width="narrow">
      <div className="panel mx-auto max-w-[34rem] p-6 sm:p-8">
        <h1 className="t-title">Checking your paper</h1>
        <p className="mt-1 text-muted t-small">
          {source} · {plural(count, 'page')}
        </p>
        <ProgressBar value={stage / STAGES.length} label="Analysis progress" className="mt-5" />
        <ol className="mt-5 space-y-3" aria-live="polite">
          {STAGES.map((label, i) => (
            <li key={label} className={cx('flex items-center gap-3 transition-opacity', i > stage && 'opacity-40')}>
              <span className={cx('grid size-5 shrink-0 place-items-center rounded-full border', i < stage ? 'border-accent bg-accent text-on-accent' : 'border-line-2')}>
                {i < stage ? <Check className="size-3" strokeWidth={3} aria-hidden /> : i === stage ? <span className="size-1.5 animate-pulse rounded-full bg-accent" /> : null}
              </span>
              <span className={cx(i === stage && 'font-medium')}>{label}</span>
              {i < stage && <span className="sr-only">complete</span>}
            </li>
          ))}
        </ol>
        <div className="mt-6 flex items-center justify-between gap-3 border-t border-line pt-4">
          <p className="text-muted t-caption">Demonstration of the analysis steps. No file leaves this device.</p>
          <Button variant="ghost" size="sm" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </div>
    </Page>
  )
}

function ReportRow({ report }: { report: PaperReport }) {
  const paper = paperById(report.paperSetId)
  const awarded = report.parts.flatMap((p) => p.awarded)
  return (
    <li className="group flex items-center gap-1">
      <Link to={`/paper-checker/${report.id}`} className="flex min-w-0 flex-1 items-center gap-3 py-3 hover:bg-hover">
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium t-small">
            {paper ? <Code>{paperRef(paper)}</Code> : 'Paper'} · {report.source === 'sample-script' ? 'sample script' : 'your upload'}
          </span>
          <span className="block text-muted t-caption">{relativeDay(toKey(new Date(report.createdAt)))}</span>
        </span>
        <span className="font-semibold t-small num">
          {awarded.filter(Boolean).length}/{awarded.length}
        </span>
        <ChevronRight className="size-4 text-faint" aria-hidden />
      </Link>
      <IconButton
        label="Delete report"
        size="sm"
        onClick={() => {
          deleteReport(report.id)
          toast('Report deleted', { label: 'Undo', run: () => addReport(report) })
        }}
      >
        <Trash2 className="size-3.5" />
      </IconButton>
    </li>
  )
}

export default function PaperChecker() {
  const state = useApp()
  const navigate = useNavigate()
  const paper = paperById(CHECKER_PAPER_ID)!
  const [files, setFiles] = useState<Upload[]>([])
  const [sample, setSample] = useState(false)
  const [errors, setErrors] = useState<string[]>([])
  const [dragging, setDragging] = useState(false)
  const [running, setRunning] = useState(false)
  const [preview, setPreview] = useState<Upload | 'sample' | null>(null)
  const picker = useRef<HTMLInputElement>(null)
  const urls = useRef(new Set<string>())

  useEffect(() => {
    const held = urls.current
    return () => held.forEach((u) => URL.revokeObjectURL(u))
  }, [])

  const patch = (id: string, change: Partial<Upload>) => setFiles((list) => list.map((f) => (f.id === id ? { ...f, ...change } : f)))

  const add = (incoming: FileList | File[]) => {
    const problems: string[] = []
    let count = files.length
    const accepted: Upload[] = []
    for (const file of incoming) {
      const problem = validate(file, count)
      if (problem) {
        problems.push(problem)
        continue
      }
      const url = URL.createObjectURL(file)
      urls.current.add(url)
      const kind = file.type === 'application/pdf' || /\.pdf$/i.test(file.name) ? 'pdf' : 'image'
      accepted.push({ id: uid('file'), file, kind, url, progress: 0, pages: null })
      count++
    }
    setErrors(problems)
    if (!accepted.length) return
    setSample(false)
    setFiles((list) => [...list, ...accepted])
    for (const u of accepted) {
      readUpload(u.file, (progress) => patch(u.id, { progress }))
        .then(({ pages }) => patch(u.id, { pages, progress: 1 }))
        .catch((e: Error) => {
          setFiles((list) => list.filter((f) => f.id !== u.id))
          setErrors((x) => [...x, e.message])
        })
    }
  }

  const move = (i: number, step: number) =>
    setFiles((list) => {
      const next = [...list]
      const [f] = next.splice(i, 1)
      next.splice(i + step, 0, f)
      return next
    })

  const drop = (e: DragEvent) => {
    e.preventDefault()
    setDragging(false)
    add(e.dataTransfer.files)
  }

  const ready = sample || (files.length > 0 && files.every((f) => f.progress === 1))
  const pages = sample ? SCRIPT_PAGES.length : sum(files.map((f) => f.pages ?? 1))

  const finish = () => {
    const id = uid('report')
    addReport({
      id,
      createdAt: new Date().toISOString(),
      paperSetId: paper.id,
      source: sample ? 'sample-script' : 'upload',
      files: sample ? ['sample-script-4024-22.pdf'] : files.map((f) => f.file.name),
      parts: SAMPLE_SCRIPT,
    })
    navigate(`/paper-checker/${id}`)
  }

  if (running) {
    return <Analysing source={sample ? 'Sample script' : files.map((f) => f.file.name).join(', ')} count={pages} onDone={finish} onCancel={() => setRunning(false)} />
  }

  return (
    <Page>
      <PageHeader title="Paper checker" description="Upload an attempted paper and get it back marked: every question, every marking point, and what to do next." />

      <div className="mb-6 flex gap-3 rounded-lg border border-accent-line bg-accent-soft px-4 py-3">
        <Info className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
        <p className="t-small">
          <b>Prototype:</b> files are previewed on this device and are not uploaded or read. The report you receive is a sample assessment of a
          sample script for <Code>{paperRef(paper)}</Code>.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="min-w-0 space-y-7">
          <section>
            <SectionTitle>1. The paper</SectionTitle>
            <div className="panel flex flex-wrap items-center gap-4 px-4 py-3.5">
              <FileText className="size-5 shrink-0 text-muted" aria-hidden />
              <div className="min-w-0 flex-1">
                <div className="font-medium">
                  {subjectById(paper.subjectId)?.name} <Code>{paperRef(paper)}</Code>
                </div>
                <div className="text-muted t-caption">
                  {seriesLabel(paper)} · {paper.totalMarks} marks · Parhai sample paper
                </div>
              </div>
              <ButtonLink size="sm" to={`/past-papers/${paper.id}`}>
                View question paper
              </ButtonLink>
            </div>
          </section>

          <section>
            <SectionTitle aside="PDF, JPG, PNG or WebP, up to 25 MB each">2. Your answer sheets</SectionTitle>
            <div
              onDragOver={(e) => {
                e.preventDefault()
                setDragging(true)
              }}
              onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setDragging(false)}
              onDrop={drop}
              className={cx('rounded-lg border border-dashed px-6 py-9 text-center transition-colors', dragging ? 'border-accent bg-accent-soft' : 'border-line-2 bg-surface')}
            >
              <UploadIcon className="mx-auto size-6 text-muted" aria-hidden />
              <p className="mt-2 font-medium">{dragging ? 'Drop to add' : 'Drag your scanned pages here'}</p>
              <p className="text-muted t-small">Photos of each page work too. Add them in order.</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <Button variant="primary" onClick={() => picker.current?.click()}>
                  Browse files
                </Button>
                <Button
                  onClick={() => {
                    setSample(true)
                    setFiles([])
                    setErrors([])
                  }}
                >
                  Use the sample script
                </Button>
              </div>
              <input
                ref={picker}
                type="file"
                multiple
                accept={ACCEPT}
                className="sr-only"
                tabIndex={-1}
                aria-label="Choose answer sheet files"
                onChange={(e) => {
                  if (e.target.files) add(e.target.files)
                  e.target.value = ''
                }}
              />
            </div>

            {errors.length > 0 && (
              <ul role="alert" className="mt-3 space-y-1 rounded-md bg-bad-soft px-4 py-3 text-bad t-small">
                {errors.map((e) => (
                  <li key={e} className="flex gap-2">
                    <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
                    {e}
                  </li>
                ))}
              </ul>
            )}

            {files.length > 0 && (
              <ol className="panel mt-3 divide-y divide-line">
                {files.map((f, i) => (
                  <motion.li key={f.id} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3 px-3 py-2.5">
                    <button type="button" onClick={() => setPreview(f)} aria-label={`Preview ${f.file.name}`} className="grid h-14 w-11 shrink-0 place-items-center overflow-hidden rounded-xs border border-line bg-sunken">
                      {f.kind === 'image' ? <img src={f.url} alt="" className="size-full object-cover" /> : <FileText className="size-5 text-muted" aria-hidden />}
                    </button>
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-medium t-small">{f.file.name}</div>
                      {f.progress < 1 ? (
                        <ProgressBar value={f.progress} label={`Reading ${f.file.name}`} className="mt-1.5 max-w-56" />
                      ) : (
                        <div className="text-muted t-caption">
                          {fileSize(f.file.size)}
                          {f.pages && ` · ${plural(f.pages, 'page')}`} · ready
                        </div>
                      )}
                    </div>
                    {files.length > 1 && (
                      <div className="flex">
                        <IconButton label={`Move ${f.file.name} earlier`} size="sm" disabled={i === 0} onClick={() => move(i, -1)}>
                          <ArrowUp className="size-3.5" />
                        </IconButton>
                        <IconButton label={`Move ${f.file.name} later`} size="sm" disabled={i === files.length - 1} onClick={() => move(i, 1)}>
                          <ArrowDown className="size-3.5" />
                        </IconButton>
                      </div>
                    )}
                    <IconButton label={`Remove ${f.file.name}`} size="sm" onClick={() => setFiles(files.filter((x) => x.id !== f.id))}>
                      <Trash2 className="size-4" />
                    </IconButton>
                  </motion.li>
                ))}
              </ol>
            )}

            {sample && (
              <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="panel mt-3">
                <div className="flex items-center gap-3 border-b border-line px-4 py-2.5">
                  <div className="min-w-0 flex-1">
                    <div className="font-medium t-small">sample-script-4024-22</div>
                    <div className="text-muted t-caption">{plural(SCRIPT_PAGES.length, 'page')} · an invented candidate’s answers</div>
                  </div>
                  <Button size="sm" icon={<Eye className="size-3.5" aria-hidden />} onClick={() => setPreview('sample')}>
                    Read it
                  </Button>
                  <IconButton label="Remove sample script" size="sm" onClick={() => setSample(false)}>
                    <Trash2 className="size-4" />
                  </IconButton>
                </div>
                <div className="grid grid-cols-3 gap-3 p-3">
                  {SCRIPT_PAGES.map((_, i) => (
                    <button key={i} type="button" onClick={() => setPreview('sample')} aria-label={`Read sample page ${i + 1}`} className="relative flex h-36 flex-col overflow-hidden rounded-xs text-left">
                      <span aria-hidden className="pointer-events-none block w-[250%] origin-top-left scale-[0.4]">
                        <ScriptPage index={i} />
                      </span>
                      <span className="absolute right-1 bottom-1">
                        <Badge>Page {i + 1}</Badge>
                      </span>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </section>

          <section className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
            <p className="text-muted t-small">{ready ? `Ready to check ${plural(pages, 'page')}.` : 'Add your pages, or use the sample script.'}</p>
            <Button variant="primary" size="lg" disabled={!ready} onClick={() => setRunning(true)}>
              Check paper
            </Button>
          </section>
        </div>

        <aside>
          <SectionTitle>Previous reports</SectionTitle>
          {state.reports.length ? (
            <ul className="divide-y divide-line border-y border-line">
              {state.reports.map((r) => (
                <ReportRow key={r.id} report={r} />
              ))}
            </ul>
          ) : (
            <p className="rounded-lg border border-dashed border-line-2 px-4 py-6 text-center text-muted t-small">Checked papers will be listed here.</p>
          )}
        </aside>
      </div>

      <Modal open={preview !== null} onClose={() => setPreview(null)} size="lg" title={preview === 'sample' ? 'Sample script' : (preview?.file.name ?? 'Preview')}>
        <div className="space-y-4 bg-sunken p-4">
          {preview === 'sample' && SCRIPT_PAGES.map((_, i) => <ScriptPage key={i} index={i} />)}
          {preview && preview !== 'sample' && preview.kind === 'image' && <img src={preview.url} alt={`Preview of ${preview.file.name}`} className="mx-auto max-w-full rounded-xs" />}
          {preview && preview !== 'sample' && preview.kind === 'pdf' && (
            <div>
              <object data={preview.url} type="application/pdf" className="h-[60dvh] w-full rounded-xs bg-surface" aria-label={`Preview of ${preview.file.name}`}>
                <p className="p-6 text-center text-muted">This browser cannot show PDFs inline.</p>
              </object>
              <p className="mt-2 text-center t-small">
                <a href={preview.url} target="_blank" rel="noreferrer" className="text-accent underline">
                  Open in a new tab
                </a>
              </p>
            </div>
          )}
        </div>
      </Modal>
    </Page>
  )
}
