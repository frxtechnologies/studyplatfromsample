import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ChevronDown, Download, SlidersHorizontal } from 'lucide-react'
import { Page } from '@/components/shell/AppShell'
import { Button, SearchInput, Select, buttonClass } from '@/components/ui/controls'
import { Badge, Code, EmptyState, PageHeader, SectionTitle } from '@/components/ui/display'
import { DOC_LABEL, PAPERS, SESSION_LABEL, paperNumber, paperRef, pdfPath, seriesLabel } from '@/data/papers'
import { LEVELS, levelLabel, subjectById } from '@/data/subjects'
import { cx, plural } from '@/lib/utils'
import type { DocType, PaperSet } from '@/types'

const FILTERS = ['q', 'subject', 'level', 'year', 'session', 'paper', 'variant', 'type'] as const
type Key = (typeof FILTERS)[number]

const unique = <T,>(xs: T[]) => [...new Set(xs)]

function matches(p: PaperSet, f: Record<Key, string>) {
  const subject = subjectById(p.subjectId)!
  if (f.subject && subject.code !== f.subject) return false
  if (f.level && subject.level !== f.level) return false
  if (f.year && String(p.year) !== f.year) return false
  if (f.session && p.session !== f.session) return false
  if (f.paper && String(p.paper) !== f.paper) return false
  if (f.variant && String(p.variant) !== f.variant) return false
  if (f.type === 'specimen' && p.session !== 'specimen') return false
  if (f.type && f.type !== 'specimen' && !p.docTypes.includes(f.type as DocType)) return false
  if (f.q) {
    const haystack = `${subject.name} ${subject.code} ${paperRef(p)} paper ${paperNumber(p)} ${seriesLabel(p)} ${p.title}`.toLowerCase()
    return f.q.toLowerCase().split(/\s+/).every((w) => haystack.includes(w))
  }
  return true
}

function SamplePaper({ paper, type }: { paper: PaperSet; type: string }) {
  const subject = subjectById(paper.subjectId)!
  const docs = type && type !== 'specimen' ? [type as DocType] : paper.docTypes
  return (
    <li className="grid grid-cols-1 gap-x-6 gap-y-3 px-4 py-4 sm:px-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
      <div className="flex gap-4">
        <div className="w-[4.75rem] shrink-0">
          <Code className="font-medium">{paperRef(paper)}</Code>
        </div>
        <div className="min-w-0">
          <h3 className="font-semibold">
            {subject.name} · Paper {paperNumber(paper)}
          </h3>
          <div className="text-muted t-small">{paper.title}</div>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-muted t-caption">
            <span>{levelLabel(subject.level)}</span>
            <span aria-hidden>·</span>
            <span>{seriesLabel(paper)}</span>
            {paper.variant > 0 && (
              <>
                <span aria-hidden>·</span>
                <span>Variant {paper.variant}</span>
              </>
            )}
            <span aria-hidden>·</span>
            <span>{paper.totalMarks} marks</span>
            <Badge>Sample</Badge>
          </div>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 lg:justify-end">
        {docs.map((d) => (
          <span key={d} className="inline-flex">
            <Link to={`/past-papers/${paper.id}?doc=${d}`} className={buttonClass('secondary', 'sm', '!rounded-r-none')} aria-label={`View ${paperRef(paper)} ${DOC_LABEL[d]}`}>
              {DOC_LABEL[d]}
            </Link>
            <a
              href={pdfPath(paper.id, d)}
              download
              title="Download PDF"
              aria-label={`Download ${paperRef(paper)} ${DOC_LABEL[d]} PDF`}
              className={buttonClass('secondary', 'sm', '-ml-px !rounded-l-none !px-2')}
            >
              <Download className="size-3.5" aria-hidden />
            </a>
          </span>
        ))}
      </div>
    </li>
  )
}

export default function PastPapers() {
  const [params, setParams] = useSearchParams()
  const [open, setOpen] = useState(false)
  const [showIndex, setShowIndex] = useState(false)
  const [limit, setLimit] = useState(15)

  const f = Object.fromEntries(FILTERS.map((k) => [k, params.get(k) ?? ''])) as Record<Key, string>
  const set = (key: Key, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
    setLimit(15)
  }
  const active = FILTERS.filter((k) => k !== 'q' && f[k])

  const results = PAPERS.filter((p) => matches(p, f))
  const samples = results.filter((p) => p.questions)
  const index = results.filter((p) => !p.questions).sort((a, b) => b.year - a.year || a.session.localeCompare(b.session) || paperRef(a).localeCompare(paperRef(b)))
  const indexOpen = showIndex || (!samples.length && index.length > 0)

  const subjects = unique(PAPERS.map((p) => p.subjectId)).map((id) => subjectById(id)!)

  const labelFor = (k: Key, v: string) => {
    if (k === 'subject') return subjects.find((s) => s.code === v)?.name ?? v
    if (k === 'level') return LEVELS.find((l) => l.id === v)?.short ?? v
    if (k === 'session') return SESSION_LABEL[v as keyof typeof SESSION_LABEL]
    if (k === 'paper') return `Paper ${v}`
    if (k === 'variant') return `Variant ${v}`
    if (k === 'type') return v === 'specimen' ? 'Specimen papers' : DOC_LABEL[v as DocType]
    return v
  }

  const select = (key: Key, label: string, options: [string, string][]) => (
    <label className="block min-w-0">
      <span className="mb-1 block text-muted t-caption">{label}</span>
      <Select value={f[key]} onChange={(e) => set(key, e.target.value)} className="w-full">
        <option value="">All</option>
        {options.map(([value, text]) => (
          <option key={value} value={value}>
            {text}
          </option>
        ))}
      </Select>
    </label>
  )

  return (
    <Page>
      <PageHeader
        title="Past papers"
        description="Question papers, marking schemes, examiner reports and specimen papers, arranged the way Cambridge numbers them."
      />

      <div className="panel mb-6 p-3 sm:p-4">
        <div className="flex gap-2">
          <SearchInput value={f.q} onChange={(v) => set('q', v)} label="Search papers" placeholder="Try “4024/22” or “physics 2024”" className="min-w-0 flex-1" />
          <Button className="md:hidden" icon={<SlidersHorizontal className="size-4" aria-hidden />} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            Filters{active.length > 0 && ` (${active.length})`}
          </Button>
        </div>
        <div className={cx('mt-3 grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7', open ? 'grid' : 'hidden md:grid')}>
          {select('subject', 'Subject and code', subjects.map((s) => [s.code, `${s.code} ${s.name}`]))}
          {select('level', 'Qualification', LEVELS.map((l) => [l.id, l.short]))}
          {select('year', 'Year', unique(PAPERS.map((p) => String(p.year))).sort().reverse().map((y) => [y, y]))}
          {select('session', 'Session', Object.entries(SESSION_LABEL))}
          {select('paper', 'Paper', [['1', 'Paper 1'], ['2', 'Paper 2']])}
          {select('variant', 'Variant', [['1', 'Variant 1'], ['2', 'Variant 2']])}
          {select('type', 'Document type', [...Object.entries(DOC_LABEL), ['specimen', 'Specimen papers']])}
        </div>
        {(active.length > 0 || f.q) && (
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3">
            <span className="mr-1 text-muted t-small" role="status">
              {plural(results.length, 'paper')}
            </span>
            {active.map((k) => (
              <button key={k} type="button" onClick={() => set(k, '')} className="inline-flex h-7 items-center gap-1.5 rounded-sm bg-accent-soft px-2 text-accent t-caption" aria-label={`Remove filter ${labelFor(k, f[k])}`}>
                {labelFor(k, f[k])} <span aria-hidden>×</span>
              </button>
            ))}
            <Button variant="ghost" size="sm" onClick={() => setParams({}, { replace: true })}>
              Clear all
            </Button>
          </div>
        )}
      </div>

      {!results.length && (
        <div className="panel">
          <EmptyState
            title="No papers match those filters"
            description="The sample library covers Mathematics 4024, Physics 5054, Chemistry 5070 and Computer Science 2210 from 2023 to 2025."
            action={<Button onClick={() => setParams({}, { replace: true })}>Clear filters</Button>}
          />
        </div>
      )}

      {samples.length > 0 && (
        <section className="mb-8">
          <SectionTitle aside="Open, read and download">Available in this prototype</SectionTitle>
          <ul className="panel divide-y divide-line">
            {samples.map((p) => (
              <SamplePaper key={p.id} paper={p} type={f.type} />
            ))}
          </ul>
          <p className="mt-2 text-muted t-caption">
            Sample documents are written by Parhai to demonstrate the library. They are not Cambridge papers, marking schemes or examiner reports.
          </p>
        </section>
      )}

      {index.length > 0 && (
        <section>
          <button type="button" aria-expanded={indexOpen} onClick={() => setShowIndex((s) => !s)} className="mb-3 flex w-full items-center justify-between gap-3 text-left" disabled={!samples.length}>
            <span className="flex items-center gap-2 t-heading">
              {samples.length > 0 && <ChevronDown className={cx('size-4 text-muted transition-transform', !indexOpen && '-rotate-90')} aria-hidden />}
              Index entries
              <span className="font-normal text-muted num">{index.length}</span>
            </span>
            <span className="text-muted t-small">No documents attached</span>
          </button>
          {indexOpen && (
            <div className="panel overflow-hidden">
              <table className="w-full text-left t-small">
                <thead className="hidden bg-sunken text-muted t-caption sm:table-header-group">
                  <tr>
                    <th className="px-4 py-2 font-medium">Reference</th>
                    <th className="px-4 py-2 font-medium">Subject</th>
                    <th className="px-4 py-2 font-medium">Series</th>
                    <th className="px-4 py-2 font-medium">Paper and variant</th>
                    <th className="px-4 py-2 font-medium">Documents</th>
                  </tr>
                </thead>
                <tbody>
                  {index.slice(0, limit).map((p) => (
                    <tr key={p.id} className="flex flex-wrap gap-x-3 border-t border-line px-4 py-2.5 first:border-t-0 sm:table-row sm:p-0">
                      <td className="sm:px-4 sm:py-2.5">
                        <Code>{paperRef(p)}</Code>
                      </td>
                      <td className="sm:px-4 sm:py-2.5">{subjectById(p.subjectId)!.name}</td>
                      <td className="text-muted sm:px-4 sm:py-2.5">{seriesLabel(p)}</td>
                      <td className="hidden text-muted sm:table-cell sm:px-4 sm:py-2.5">
                        Paper {p.paper}, variant {p.variant}
                      </td>
                      <td className="w-full text-muted t-caption sm:w-auto sm:px-4 sm:py-2.5">Not included in prototype</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {index.length > limit && (
                <div className="border-t border-line p-2 text-center">
                  <Button variant="ghost" size="sm" onClick={() => setLimit((l) => l + 30)}>
                    Show more ({index.length - limit} left)
                  </Button>
                </div>
              )}
            </div>
          )}
        </section>
      )}
    </Page>
  )
}
