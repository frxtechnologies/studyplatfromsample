/** Structured academic content, shared by tutor answers and the resource library. */
import { useState } from 'react'
import { Check, Copy, TriangleAlert } from 'lucide-react'
import type { Block } from '@/types'
import { Diagram } from './Diagram'
import { RichText, Tex } from './RichText'

export const MarkCodeTag = ({ code }: { code: string }) => (
  <span className="inline-flex h-5 w-8 shrink-0 items-center justify-center rounded-xs border border-accent-line bg-accent-soft font-mono font-medium text-accent t-caption">
    {code}
  </span>
)

export const blockAnchor = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

function CodeBlock({ code, language }: { code: string; language: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <figure className="overflow-hidden rounded-md border border-line">
      <figcaption className="flex items-center justify-between border-b border-line bg-sunken py-1 pr-1 pl-3 font-mono text-muted t-caption">
        {language}
        <button
          type="button"
          className="flex items-center gap-1 rounded-xs px-2 py-1 font-sans hover:bg-hover hover:text-ink"
          onClick={() => {
            navigator.clipboard?.writeText(code).then(() => {
              setCopied(true)
              setTimeout(() => setCopied(false), 1500)
            })
          }}
        >
          {copied ? <Check className="size-3" aria-hidden /> : <Copy className="size-3" aria-hidden />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </figcaption>
      <pre className="scroll-quiet overflow-x-auto bg-surface px-4 py-3 font-mono t-small">
        <code>{code}</code>
      </pre>
    </figure>
  )
}

function BlockView({ block, anchors }: { block: Block; anchors?: boolean }) {
  switch (block.type) {
    case 'p':
      return (
        <p className="reading">
          <RichText>{block.text}</RichText>
        </p>
      )
    case 'h':
      return (
        <h3 id={anchors ? blockAnchor(block.text) : undefined} className="scroll-mt-20 pt-2 t-heading">
          {block.text}
        </h3>
      )
    case 'list': {
      const Tag = block.ordered ? 'ol' : 'ul'
      return (
        <Tag className={`reading space-y-1.5 pl-5 ${block.ordered ? 'list-decimal' : 'list-disc'} marker:text-faint`}>
          {block.items.map((item, i) => (
            <li key={i}>
              <RichText>{item}</RichText>
            </li>
          ))}
        </Tag>
      )
    }
    case 'math':
      return (
        <div className="rounded-md bg-sunken px-4 py-2 text-center">
          <Tex tex={block.tex} display />
        </div>
      )
    case 'steps':
      return (
        <ol className="space-y-0">
          {block.items.map((step, i) => (
            <li key={i} className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-3">
              <div className="flex flex-col items-center">
                <span className="grid size-6 place-items-center rounded-full border border-line-2 font-medium t-caption num">{i + 1}</span>
                {i < block.items.length - 1 && <span className="w-px flex-1 bg-line" />}
              </div>
              <div className="min-w-0 pb-4">
                <div className="pt-0.5 font-medium">{step.title}</div>
                {step.text && (
                  <p className="mt-0.5 text-ink-2">
                    <RichText>{step.text}</RichText>
                  </p>
                )}
                {step.tex && <Tex tex={step.tex} display />}
              </div>
            </li>
          ))}
        </ol>
      )
    case 'table':
      return (
        <figure>
          <div className="scroll-quiet overflow-x-auto rounded-md border border-line">
            <table className="w-full border-collapse text-left t-small">
              <thead>
                <tr className="bg-sunken">
                  {block.head.map((h, i) => (
                    <th key={i} scope="col" className="px-3 py-2 font-medium text-ink-2">
                      <RichText>{h}</RichText>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row, i) => (
                  <tr key={i} className="border-t border-line">
                    {row.map((cell, j) => (
                      <td key={j} className="px-3 py-2 align-top">
                        <RichText>{cell}</RichText>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {block.caption && <figcaption className="mt-1.5 t-caption text-muted">{block.caption}</figcaption>}
        </figure>
      )
    case 'definition':
      return (
        <dl className="border-l-2 border-ink pl-4">
          <dt className="font-semibold">{block.term}</dt>
          <dd className="mt-0.5 reading">
            <RichText>{block.text}</RichText>
          </dd>
        </dl>
      )
    case 'example':
      return (
        <div className="rounded-md border border-line">
          <div className="border-b border-line px-4 py-2 font-medium t-small">{block.title}</div>
          <div className="px-4 py-3">
            <p className="reading">
              <RichText>{block.text}</RichText>
            </p>
            {block.tex && <Tex tex={block.tex} display />}
          </div>
        </div>
      )
    case 'code':
      return <CodeBlock code={block.code} language={block.language} />
    case 'diagram':
      return (
        <figure className="rounded-md border border-line px-4 py-4">
          <Diagram id={block.id} />
          <figcaption className="mt-2 text-center t-caption text-muted">{block.caption}</figcaption>
        </figure>
      )
    case 'command-word':
      return (
        <div className="grid grid-cols-1 gap-x-4 gap-y-1 rounded-md border border-line px-4 py-3 sm:grid-cols-[7rem_minmax(0,1fr)]">
          <div className="font-semibold">{block.word}</div>
          <div>
            <div>{block.meaning}</div>
            <div className="mt-0.5 text-muted t-small">{block.use}</div>
          </div>
        </div>
      )
    case 'exam-answer':
      return (
        <figure className="overflow-hidden rounded-md border border-line">
          <figcaption className="border-b border-line bg-sunken px-4 py-2 t-small">
            <span className="font-medium">Exam-style answer</span>
            <span className="text-muted"> · {block.question}</span>
          </figcaption>
          <ol>
            {block.lines.map((line, i) => (
              <li key={i} className="flex items-start gap-3 border-t border-line px-4 py-2.5 first:border-t-0">
                <span className="min-w-0 flex-1 reading">{line.text}</span>
                {line.code && <MarkCodeTag code={line.code} />}
              </li>
            ))}
          </ol>
        </figure>
      )
    case 'marking':
      return (
        <ul className="overflow-hidden rounded-md border border-line">
          {block.points.map((p, i) => (
            <li key={i} className="flex items-start gap-3 border-t border-line px-4 py-2.5 first:border-t-0">
              <MarkCodeTag code={p.code} />
              <span>{p.text}</span>
            </li>
          ))}
        </ul>
      )
    case 'warning':
      return (
        <div className="flex gap-3 rounded-md bg-warn-soft px-4 py-3">
          <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warn" aria-hidden />
          <div>
            <div className="font-semibold text-warn t-small">{block.title}</div>
            <p className="mt-0.5">
              <RichText>{block.text}</RichText>
            </p>
          </div>
        </div>
      )
  }
}

export function Blocks({ blocks, anchors }: { blocks: Block[]; anchors?: boolean }) {
  return (
    <div className="space-y-4">
      {blocks.map((block, i) => (
        <BlockView key={i} block={block} anchors={anchors} />
      ))}
    </div>
  )
}
