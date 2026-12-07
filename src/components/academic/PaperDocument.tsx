/**
 * Lays a sample paper out as A4 pages. The in-app viewer and the PDF generator
 * (scripts/generate-papers.mjs) both render from here, so they never disagree.
 */
import type { ReactNode } from 'react'
import { DOC_LABEL, paperNumber, paperRef, seriesLabel } from '@/data/papers'
import { levelLabel, subjectById } from '@/data/subjects'
import { topicTitle } from '@/data/syllabus'
import type { DocType, PaperQuestion, PaperSet } from '@/types'
import { Diagram } from './Diagram'
import { RichText } from './RichText'

export const PAGE_WIDTH = 794
export const PAGE_HEIGHT = 1122

const NOTICE = 'Sample document written by Parhai for this prototype. Not a Cambridge document.'

const marksFor = (q: PaperQuestion) => q.parts.reduce((n, p) => n + p.points.length, 0)

function Cover({ paper, doc }: { paper: PaperSet; doc: DocType }) {
  const subject = subjectById(paper.subjectId)!
  const calculator = !/non-calculator/i.test(paper.title)
  const rows = [
    ['Paper', `${paperNumber(paper)} · ${paper.title}`],
    ['Series', seriesLabel(paper)],
    ['Time', paper.duration],
    ['Total marks', String(paper.totalMarks)],
  ]
  return (
    <div className="flex h-full flex-col">
      <div className="border-y-2 border-ink py-3 font-semibold tracking-wide t-small">PARHAI SAMPLE · NOT A CAMBRIDGE DOCUMENT</div>
      <div className="mt-14">
        <div className="text-muted">Cambridge {levelLabel(subject.level)} syllabus code</div>
        <div className="mt-1 font-mono text-4xl font-medium">{paperRef(paper)}</div>
        <h1 className="mt-8 text-4xl font-semibold tracking-tight">{subject.name}</h1>
        <div className="mt-1 text-2xl">{DOC_LABEL[doc]}</div>
      </div>
      <dl className="mt-10 border-t border-line-2">
        {rows.map(([k, v]) => (
          <div key={k} className="grid grid-cols-[10rem_minmax(0,1fr)] border-b border-line py-2.5">
            <dt className="text-muted">{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      {doc === 'qp' && (
        <>
          <div className="mt-8">
            <div className="font-semibold">Instructions</div>
            <ul className="mt-2 list-disc space-y-1 pl-5 font-serif text-[15px]">
              <li>Answer all questions.</li>
              <li>Write your answer to each question in the space provided.</li>
              <li>Show all necessary working clearly.</li>
              <li>{calculator ? 'You may use a calculator.' : 'You must not use a calculator.'}</li>
              <li>The number of marks for each question or part is shown in brackets [ ].</li>
            </ul>
          </div>
          <div className="mt-auto flex items-end gap-3">
            <span className="font-medium">Candidate name</span>
            <span className="flex-1 border-b border-dotted border-line-2" />
          </div>
        </>
      )}
      {doc === 'ms' && (
        <div className="mt-8 font-serif text-[15px] leading-relaxed">
          <p>M marks are for method, A marks for accuracy following a correct method, and B marks are independent of method.</p>
          <p className="mt-3">This scheme was written by Parhai for its sample paper. It carries no official standing.</p>
        </div>
      )}
      {doc === 'er' && (
        <div className="mt-8 font-serif text-[15px] leading-relaxed">
          <p>
            These notes illustrate the kind of feedback an examiner report gives: where marks were commonly secured and lost, question by
            question. They are written by Parhai and are not based on real candidates.
          </p>
        </div>
      )}
    </div>
  )
}

function QuestionBlock({ q }: { q: PaperQuestion }) {
  return (
    <section className="mb-5 grid grid-cols-[2rem_minmax(0,1fr)] font-serif text-[15px] leading-[1.55]">
      <div className="font-sans font-semibold">{q.number}</div>
      <div>
        <p>
          <RichText>{q.stem}</RichText>
        </p>
        {q.diagram && <Diagram id={q.diagram} className="mx-auto my-2 w-[270px] font-sans" />}
        {q.parts.map((part, i) => (
          <div key={i} className="mt-2.5">
            {(part.label || part.text) && (
              <div className="flex gap-2.5">
                {part.label && <span className="font-sans">({part.label})</span>}
                <span>
                  <RichText>{part.text}</RichText>
                </span>
              </div>
            )}
            <div aria-hidden>
              {Array.from({ length: part.lines }, (_, n) => (
                <div key={n} className="flex h-[26px] items-end gap-3">
                  <span className="flex-1 border-b border-dotted border-line-2" />
                  {n === part.lines - 1 && <span className="translate-y-1 font-sans text-sm font-medium">[{part.points.length}]</span>}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function SchemeTable({ questions }: { questions: PaperQuestion[] }) {
  return (
    <table className="w-full table-fixed border-collapse text-left text-[13px]">
      <colgroup>
        <col className="w-[3.5rem]" />
        <col className="w-[13rem]" />
        <col className="w-[3.5rem]" />
        <col />
      </colgroup>
      <thead>
        <tr className="bg-sunken">
          {['Q', 'Answer', 'Marks', 'Marking points'].map((h) => (
            <th key={h} className="border border-line-2 px-2 py-1.5 font-semibold">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {questions.flatMap((q) =>
          q.parts.map((part, i) => (
            <tr key={`${q.number}-${i}`} className="align-top">
              <td className="border border-line-2 px-2 py-2 font-semibold">
                {q.number}
                {part.label && `(${part.label})`}
              </td>
              <td className="border border-line-2 px-2 py-2 font-serif text-sm">
                <RichText>{part.answer}</RichText>
              </td>
              <td className="border border-line-2 px-2 py-2 text-center font-semibold">{part.points.length}</td>
              <td className="border border-line-2 px-2 py-2">
                {part.points.map((p, n) => (
                  <div key={n} className="flex gap-2">
                    <span className="w-6 shrink-0 font-mono font-medium">{p.code}</span>
                    <span>{p.text}</span>
                  </div>
                ))}
              </td>
            </tr>
          )),
        )}
      </tbody>
    </table>
  )
}

/** Splits questions into pages by an estimated height weight. */
function chunk(questions: PaperQuestion[], weigh: (q: PaperQuestion) => number, limit: number) {
  const pages: PaperQuestion[][] = []
  let used = 0
  for (const q of questions) {
    const w = weigh(q)
    if (!pages.length || used + w > limit) {
      pages.push([])
      used = 0
    }
    pages[pages.length - 1].push(q)
    used += w
  }
  return pages
}

function bodies(paper: PaperSet, doc: DocType): ReactNode[] {
  const questions = paper.questions ?? []

  if (doc === 'qp') {
    const pages: PaperQuestion[][] = []
    for (const q of questions) {
      if (!pages.length || q.breakBefore) pages.push([])
      pages[pages.length - 1].push(q)
    }
    return pages.map((page, i) => (
      <div key={i}>
        {page.map((q) => (
          <QuestionBlock key={q.number} q={q} />
        ))}
      </div>
    ))
  }

  if (doc === 'ms') {
    return chunk(questions, (q) => q.parts.reduce((n, p) => n + Math.max(p.points.length, 2) + 1, 0), 30).map((page, i) => (
      <SchemeTable key={i} questions={page} />
    ))
  }

  return chunk(questions, () => 1, 5).map((page, i) => (
    <div key={i}>
      {page.map((q) => (
        <section key={q.number} className="mb-7">
          <h2 className="border-b border-line-2 pb-1 font-semibold">
            Question {q.number}
            <span className="font-normal text-muted">
              {' '}
              · {topicTitle(q.topicId)} · {marksFor(q)} marks
            </span>
          </h2>
          <p className="mt-2 font-serif text-[15px] leading-relaxed">{q.examinerNote}</p>
        </section>
      ))}
    </div>
  ))
}

export function paperPages(paper: PaperSet, doc: DocType): ReactNode[] {
  const content = [<Cover key="cover" paper={paper} doc={doc} />, ...bodies(paper, doc)]
  return content.map((body, i) => (
    <article
      key={i}
      aria-label={`Page ${i + 1} of ${content.length}`}
      className="sheet relative flex flex-col overflow-hidden px-16 pt-12 pb-9"
      style={{ width: PAGE_WIDTH, height: PAGE_HEIGHT }}
    >
      <span aria-hidden className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-[32deg] text-[150px] font-bold tracking-widest text-black opacity-[0.035] select-none">
        SAMPLE
      </span>
      {i > 0 && (
        <header className="mb-6 flex justify-between border-b border-line pb-2 font-mono text-[11px] text-muted">
          <span>
            {paperRef(paper)} · {seriesLabel(paper)}
          </span>
          <span>{DOC_LABEL[doc]}</span>
        </header>
      )}
      <div data-page-body className="relative min-h-0 flex-1">
        {body}
      </div>
      <footer className="flex justify-between border-t border-line pt-2 text-[10.5px] text-muted">
        <span>{NOTICE}</span>
        <span className="font-mono">
          {i + 1} / {content.length}
        </span>
      </footer>
    </article>
  ))
}
