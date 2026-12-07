import { useEffect, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Download, Minus, Plus } from 'lucide-react'
import { PAGE_HEIGHT, PAGE_WIDTH, paperPages } from '@/components/academic/PaperDocument'
import { Page } from '@/components/shell/AppShell'
import { ButtonLink, IconButton, buttonClass } from '@/components/ui/controls'
import { Badge, Code, EmptyState, Tabs } from '@/components/ui/display'
import { CHECKER_PAPER_ID, DOC_LABEL, paperById, paperRef, pdfPath, seriesLabel } from '@/data/papers'
import { subjectById } from '@/data/subjects'
import { cx } from '@/lib/utils'
import type { DocType } from '@/types'

export default function PaperViewer() {
  const { paperId = '' } = useParams()
  const [params, setParams] = useSearchParams()
  const paper = paperById(paperId)
  const requested = (params.get('doc') ?? 'qp') as DocType
  const doc: DocType = paper?.docTypes.includes(requested) ? requested : 'qp'

  const [fit, setFit] = useState(1)
  const [zoom, setZoom] = useState(1)
  const [current, setCurrent] = useState(0)
  const stage = useRef<HTMLDivElement>(null)
  const sheets = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    const el = stage.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => setFit(Math.min(1, entry.contentRect.width / PAGE_WIDTH)))
    observer.observe(el)
    return () => observer.disconnect()
  }, [paper?.id])

  useEffect(() => {
    setCurrent(0)
    window.scrollTo(0, 0)
  }, [doc, paperId])

  const pages = paper?.questions ? paperPages(paper, doc) : []

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setCurrent(Number((e.target as HTMLElement).dataset.index))
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    sheets.current.slice(0, pages.length).forEach((s) => s && observer.observe(s))
    return () => observer.disconnect()
  }, [pages.length, doc])

  if (!paper?.questions) {
    return (
      <Page>
        <div className="panel">
          <EmptyState
            title={paper ? 'This document is not in the prototype' : 'Paper not found'}
            description={paper ? `${paperRef(paper)} ${seriesLabel(paper)} is listed in the index to show how the library is organised.` : undefined}
            action={<ButtonLink to="/past-papers">Back to the library</ButtonLink>}
          />
        </div>
      </Page>
    )
  }

  const subject = subjectById(paper.subjectId)!
  const scale = fit * zoom
  const topics = [...new Set(paper.questions.map((q) => q.topicId))]

  return (
    <div>
      <div className="z-20 border-b border-line bg-canvas md:sticky md:top-14">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 pt-3 md:px-6">
          <Link to="/past-papers" aria-label="Back to the library" className={buttonClass('ghost', 'sm', '-ml-2 !px-2')}>
            <ArrowLeft className="size-4" aria-hidden />
          </Link>
          <div className="min-w-0 flex-1">
            <h1 className="truncate t-heading">
              {subject.name} <Code>{paperRef(paper)}</Code>
            </h1>
            <div className="flex flex-wrap items-center gap-x-2 text-muted t-caption">
              <span>
                {seriesLabel(paper)} · {paper.totalMarks} marks · {paper.duration}
              </span>
              <Badge>Sample, not a Cambridge document</Badge>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 max-sm:w-full max-sm:pl-8">
            <div className="hidden items-center sm:flex">
              <IconButton label="Zoom out" size="sm" disabled={zoom <= 0.6} onClick={() => setZoom((z) => Math.round((z - 0.2) * 10) / 10)}>
                <Minus className="size-4" />
              </IconButton>
              <button type="button" onClick={() => setZoom(1)} title="Reset zoom" className="w-12 rounded-sm py-1 text-center t-caption num hover:bg-sunken">
                {Math.round(scale * 100)}%
              </button>
              <IconButton label="Zoom in" size="sm" disabled={zoom >= 1.8} onClick={() => setZoom((z) => Math.round((z + 0.2) * 10) / 10)}>
                <Plus className="size-4" />
              </IconButton>
            </div>
            <a href={pdfPath(paper.id, doc)} download className={buttonClass('secondary', 'sm')}>
              <Download className="size-3.5" aria-hidden />
              PDF
            </a>
            {paper.id === CHECKER_PAPER_ID ? (
              <ButtonLink size="sm" variant="primary" to={`/paper-checker?paper=${paper.id}`}>
                Check my answers
              </ButtonLink>
            ) : (
              <ButtonLink size="sm" variant="primary" to={`/practice?topics=${topics.join(',')}`}>
                Practise these topics
              </ButtonLink>
            )}
          </div>
        </div>
        <Tabs
          label="Documents for this paper"
          className="mt-1 !border-b-0 px-3 md:px-5"
          value={doc}
          onChange={(d) => setParams({ doc: d }, { replace: true })}
          tabs={paper.docTypes.map((d) => ({ value: d, label: DOC_LABEL[d] }))}
        />
      </div>

      <div className="flex bg-sunken">
        <nav aria-label="Pages" className="sticky top-[10.5rem] hidden h-[calc(100dvh-10.5rem)] w-28 shrink-0 self-start overflow-y-auto py-5 no-scrollbar xl:block">
          <ol className="flex flex-col items-center gap-3">
            {pages.map((page, i) => (
              <li key={`${doc}-${i}`}>
                <button
                  type="button"
                  aria-label={`Go to page ${i + 1}`}
                  aria-current={current === i ? 'page' : undefined}
                  onClick={() => sheets.current[i]?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                  className="block text-center"
                >
                  <span
                    className={cx('pointer-events-none block h-[90px] w-[64px] overflow-hidden rounded-xs border bg-white', current === i ? 'border-accent ring-2 ring-accent' : 'border-line-2')}
                    aria-hidden
                    inert
                  >
                    <span className="block origin-top-left" style={{ zoom: 64 / PAGE_WIDTH }}>
                      {page}
                    </span>
                  </span>
                  <span className="mt-1 block text-muted t-caption num">{i + 1}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
        <div className="min-w-0 flex-1 px-3 py-5 md:px-8">
          <div ref={stage} className="mx-auto w-full max-w-[794px]">
            <div className="scroll-quiet overflow-x-auto">
              <div className="mx-auto flex w-fit flex-col gap-4">
                {pages.map((page, i) => (
                  <div
                    key={`${doc}-${i}`}
                    data-index={i}
                    ref={(el) => {
                      sheets.current[i] = el
                    }}
                    className="scroll-mt-44 border border-line shadow-[0_1px_3px_rgb(0_0_0/0.08)]"
                    style={{ width: PAGE_WIDTH * scale, height: PAGE_HEIGHT * scale }}
                  >
                    <div style={{ zoom: scale }}>{page}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="hidden w-28 shrink-0 2xl:block" />
      </div>
    </div>
  )
}
