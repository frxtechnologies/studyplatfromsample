/** Chrome-free rendering of a sample document, used to produce the PDFs. */
import { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { paperPages } from '@/components/academic/PaperDocument'
import { DOC_LABEL, paperById, paperRef, seriesLabel } from '@/data/papers'
import type { DocType } from '@/types'

export default function PrintPaper() {
  const { paperId = '', doc = 'qp' } = useParams()
  const paper = paperById(paperId)
  const type = doc as DocType

  useEffect(() => {
    document.documentElement.dataset.theme = 'light'
    if (paper) document.title = `${paperRef(paper)} ${seriesLabel(paper)} ${DOC_LABEL[type]} (Parhai sample)`
  }, [paper, type])

  // Pages have a fixed height, so report any whose content would be cut off.
  useEffect(() => {
    document.fonts.ready.then(() => {
      const clipped = [...document.querySelectorAll<HTMLElement>('[data-page-body]')].flatMap((el, i) =>
        el.scrollHeight > el.clientHeight + 1 ? [i + 1] : [],
      )
      document.body.dataset.overflow = clipped.join(',')
    })
  }, [paper, type])

  if (!paper?.questions || !paper.docTypes.includes(type)) return <p className="p-8">No such sample document.</p>

  return (
    <main className="bg-white">
      {paperPages(paper, type).map((page, i) => (
        // Break before, not after, so no blank page trails the document.
        <div key={i} style={{ breakBefore: i ? 'page' : 'auto' }}>
          {page}
        </div>
      ))}
    </main>
  )
}
