import { Link, useParams } from 'react-router-dom'
import { Bookmark, Printer } from 'lucide-react'
import { Blocks, blockAnchor } from '@/components/academic/Blocks'
import { Page } from '@/components/shell/AppShell'
import { Button, ButtonLink } from '@/components/ui/controls'
import { EmptyState, SectionTitle } from '@/components/ui/display'
import { KIND_LABEL, RESOURCES, resourceById } from '@/data/resources'
import { topicTitle } from '@/data/syllabus'
import { cx } from '@/lib/utils'
import { studyable } from '@/services/insights'
import { toggleSavedResource } from '@/store/actions'
import { useApp } from '@/store/store'

export default function ResourceReader() {
  const { resourceId } = useParams()
  const state = useApp()
  const resource = resourceById(resourceId ?? '')

  if (!resource) {
    return (
      <Page>
        <EmptyState title="Resource not found" action={<ButtonLink to="/resources">All resources</ButtonLink>} />
      </Page>
    )
  }

  const subject = studyable(state).find((s) => s.content === resource.content)
  const saved = state.savedResources.includes(resource.id)
  const headings = resource.blocks.flatMap((b) => (b.type === 'h' ? [b.text] : []))
  const related = RESOURCES.filter((r) => r.id !== resource.id && (resource.topicId ? r.topicId === resource.topicId || (r.content === resource.content && r.kind === 'formulae') : r.content === resource.content)).slice(0, 4)

  return (
    <Page>
      <div className="grid grid-cols-1 gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,44rem)_minmax(14rem,1fr)]">
        <article className="min-w-0">
          <nav aria-label="Breadcrumb" className="mb-3 text-muted t-small print:hidden">
            <Link to="/resources" className="hover:text-ink hover:underline">
              Resources
            </Link>
            <span aria-hidden> / </span>
            <Link to={`/resources?subject=${resource.content}`} className="hover:text-ink hover:underline">
              {subject?.name ?? (resource.content === 'general' ? 'Exam technique' : 'Subject')}
            </Link>
          </nav>
          <h1 className="t-display text-balance">{resource.title}</h1>
          <p className="mt-2 text-muted">{resource.summary}</p>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
            <div className="text-muted t-small">
              {KIND_LABEL[resource.kind]}
              {resource.topicId && ` · ${topicTitle(resource.topicId)}`} · {resource.minutes} min read
            </div>
            <div className="flex gap-2 print:hidden">
              <Button size="sm" aria-pressed={saved} onClick={() => toggleSavedResource(resource.id)} icon={<Bookmark className={cx('size-3.5', saved && 'fill-accent text-accent')} aria-hidden />}>
                {saved ? 'Saved' : 'Save'}
              </Button>
              <Button size="sm" onClick={() => window.print()} icon={<Printer className="size-3.5" aria-hidden />}>
                Print
              </Button>
            </div>
          </div>

          <div className="mt-6">
            <Blocks blocks={resource.blocks} anchors />
          </div>

          <p className="mt-8 border-t border-line pt-4 text-muted t-caption">
            Parhai sample study material. It is not a Cambridge publication and has not been endorsed by Cambridge. Check your current syllabus.
          </p>

          {subject && resource.topicId && (
            <div className="mt-5 flex flex-wrap gap-2 print:hidden">
              <ButtonLink variant="primary" to={`/practice?topic=${resource.topicId}`}>
                Practise {topicTitle(resource.topicId)}
              </ButtonLink>
              <ButtonLink to={`/tutor?subject=${subject.id}&topic=${resource.topicId}`}>Ask the tutor</ButtonLink>
              <ButtonLink to={`/subjects/${subject.id}/topics/${resource.topicId}`}>Open topic</ButtonLink>
            </div>
          )}
        </article>

        <aside className="space-y-7 print:hidden lg:sticky lg:top-20 lg:self-start">
          {headings.length > 1 && (
            <nav aria-label="On this page" className="hidden lg:block">
              <SectionTitle>On this page</SectionTitle>
              <ul className="border-l border-line">
                {headings.map((h) => (
                  <li key={h}>
                    <a href={`#${blockAnchor(h)}`} className="-ml-px block border-l border-transparent py-1 pl-3 text-muted t-small hover:border-ink hover:text-ink">
                      {h}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
          {related.length > 0 && (
            <section>
              <SectionTitle>Related</SectionTitle>
              <ul className="divide-y divide-line border-y border-line">
                {related.map((r) => (
                  <li key={r.id}>
                    <Link to={`/resources/${r.id}`} className="block py-2.5 hover:underline">
                      <span className="block font-medium t-small">{r.title}</span>
                      <span className="block text-muted t-caption">{KIND_LABEL[r.kind]}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>
    </Page>
  )
}
