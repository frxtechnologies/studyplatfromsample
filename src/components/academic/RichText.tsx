/**
 * Renders the small markup used by the content data: $inline maths$, \$ for a
 * literal dollar, **bold** and ``` fenced pseudocode.
 */
import { Fragment, memo, type ReactNode } from 'react'
import katex from 'katex'

export function Tex({ tex, display = false }: { tex: string; display?: boolean }) {
  const html = katex.renderToString(tex, { displayMode: display, throwOnError: false, output: 'htmlAndMathml' })
  const Tag = display ? 'div' : 'span'
  return <Tag className={display ? 'max-w-full' : undefined} dangerouslySetInnerHTML={{ __html: html }} />
}

function bold(text: string, key: string): ReactNode {
  return text.split(/\*\*(.+?)\*\*/g).map((chunk, i) =>
    i % 2 ? <strong key={`${key}-${i}`}>{chunk}</strong> : <Fragment key={`${key}-${i}`}>{chunk}</Fragment>,
  )
}

function inline(text: string, key: string): ReactNode[] {
  const parts = text.split(/(?<!\\)\$((?:\\.|[^$\\])+?)\$/g)
  return parts.map((part, i) =>
    i % 2 ? (
      <Tex key={`${key}-${i}`} tex={part} />
    ) : (
      <Fragment key={`${key}-${i}`}>{bold(part.replace(/\\\$/g, '$'), `${key}-${i}`)}</Fragment>
    ),
  )
}

export const RichText = memo(function RichText({ children }: { children: string }) {
  const blocks = children.split(/```\n?/g)
  return (
    <>
      {blocks.map((block, i) =>
        i % 2 ? (
          <code key={i} className="my-2 block overflow-x-auto whitespace-pre rounded-md bg-sunken px-4 py-3 font-mono t-small">
            {block.replace(/\n$/, '')}
          </code>
        ) : (
          <span key={i} className="whitespace-pre-line">
            {inline(block.replace(/\n$/, ''), String(i))}
          </span>
        ),
      )}
    </>
  )
})
