import { Link, useSearchParams } from 'react-router-dom'
import { Bookmark } from 'lucide-react'
import { Page } from '@/components/shell/AppShell'
import { Button, IconButton, SearchInput, Select } from '@/components/ui/controls'
import { Code, EmptyState, PageHeader } from '@/components/ui/display'
import { KIND_LABEL, RESOURCES } from '@/data/resources'
import { SYLLABUS, topicById, topicTitle } from '@/data/syllabus'
import { cx, plural } from '@/lib/utils'
import { studyable } from '@/services/insights'
import { toggleSavedResource } from '@/store/actions'
import { useApp } from '@/store/store'
import type { ContentKey, Resource, ResourceKind } from '@/types'

const CONTENT_NAME: Record<ContentKey | 'general', string> = {
  maths: 'Mathematics',
  physics: 'Physics',
  chemistry: 'Chemistry',
  cs: 'Computer Science',
  english: 'English Language',
  general: 'Exam technique',
}

const KINDS = Object.keys(KIND_LABEL) as ResourceKind[]

export function ResourceRow({ resource, showTopic = true }: { resource: Resource; showTopic?: boolean }) {
  const saved = useApp().savedResources.includes(resource.id)
  return (
    <li className="flex items-start gap-2 py-3 pr-2 pl-4">
      <Link to={`/resources/${resource.id}`} className="group min-w-0 flex-1">
        <span className="block font-semibold group-hover:underline">{resource.title}</span>
        <span className="block text-muted t-small">{resource.summary}</span>
        <span className="mt-1 block text-muted t-caption">
          {KIND_LABEL[resource.kind]}
          {showTopic && resource.topicId && ` · ${topicTitle(resource.topicId)}`} · {resource.minutes} min read
        </span>
      </Link>
      <IconButton label={saved ? `Remove ${resource.title} from saved` : `Save ${resource.title}`} aria-pressed={saved} onClick={() => toggleSavedResource(resource.id)}>
        <Bookmark className={cx('size-4', saved && 'fill-accent text-accent')} />
      </IconButton>
    </li>
  )
}

export default function Resources() {
  const state = useApp()
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const subject = params.get('subject') ?? ''
  const kind = params.get('kind') ?? ''
  const topic = params.get('topic') ?? ''
  const saved = params.get('saved') === '1'

  const mine = [...new Set(studyable(state).map((s) => s.content!))]
  const others = (['maths', 'physics', 'chemistry', 'cs', 'english'] as ContentKey[]).filter((c) => !mine.includes(c))

  const set = (patch: Record<string, string>) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v)
      else next.delete(k)
    }
    setParams(next, { replace: true })
  }

  const text = q.trim().toLowerCase()
  // Everything except the kind filter, so the side list can show counts.
  const scoped = RESOURCES.filter((r) => {
    if (subject ? r.content !== subject : mine.length > 0 && !text && r.content !== 'general' && !mine.includes(r.content)) return false
    if (topic && r.topicId !== topic) return false
    if (saved && !state.savedResources.includes(r.id)) return false
    if (!text) return true
    const haystack = `${r.title} ${r.summary} ${KIND_LABEL[r.kind]} ${CONTENT_NAME[r.content]} ${r.topicId ? topicTitle(r.topicId) : ''} ${JSON.stringify(r.blocks)}`
    return haystack.toLowerCase().includes(text)
  })
  const shown = kind ? scoped.filter((r) => r.kind === kind) : scoped
  const groups = ([...mine, ...others, 'general'] as (ContentKey | 'general')[]).map((c) => ({ content: c, items: shown.filter((r) => r.content === c) })).filter((g) => g.items.length)

  const topics =
    subject && subject !== 'general' && subject in SYLLABUS
      ? SYLLABUS[subject as ContentKey].flatMap((u) => u.topics).filter((t) => RESOURCES.some((r) => r.topicId === t.id))
      : []
  const filtered = !!(q || subject || kind || topic || saved)

  const kindButton = (value: string, label: string, count: number) => (
    <li key={value || 'all'}>
      <button
        type="button"
        aria-pressed={kind === value}
        onClick={() => set({ kind: value })}
        className={cx(
          'flex h-9 w-full items-center justify-between gap-3 whitespace-nowrap rounded-md px-2.5 text-left transition-colors t-small pointer-coarse:h-11',
          kind === value ? 'bg-surface font-semibold ring-1 ring-line ring-inset' : 'text-ink-2 hover:bg-sunken',
        )}
      >
        {label}
        <span className="text-muted num">{count}</span>
      </button>
    </li>
  )

  return (
    <Page>
      <PageHeader title="Resources" description="Notes, revision sheets, formulae, definitions and exam guidance, written by Parhai as sample material." />

      <div className="mb-5 flex flex-wrap gap-2">
        <SearchInput className="min-w-56 flex-1" label="Search resources" placeholder="Search titles and content" value={q} onChange={(v) => set({ q: v })} />
        <Select aria-label="Subject" value={subject} onChange={(e) => set({ subject: e.target.value, topic: '' })}>
          <option value="">My subjects</option>
          {mine.map((c) => (
            <option key={c} value={c}>
              {CONTENT_NAME[c]}
            </option>
          ))}
          <option value="general">{CONTENT_NAME.general}</option>
          {others.length > 0 && (
            <optgroup label="Other subjects">
              {others.map((c) => (
                <option key={c} value={c}>
                  {CONTENT_NAME[c]}
                </option>
              ))}
            </optgroup>
          )}
        </Select>
        {topics.length > 0 && (
          <Select aria-label="Topic" value={topic} onChange={(e) => set({ topic: e.target.value })}>
            <option value="">All topics</option>
            {topics.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
          </Select>
        )}
        <Button aria-pressed={saved} onClick={() => set({ saved: saved ? '' : '1' })} icon={<Bookmark className={cx('size-4', saved && 'fill-accent text-accent')} aria-hidden />}>
          Saved{state.savedResources.length > 0 && ` (${state.savedResources.length})`}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-x-8 gap-y-5 md:grid-cols-[12rem_minmax(0,1fr)]">
        <nav aria-label="Resource types">
          <ul className="no-scrollbar flex gap-1 overflow-x-auto md:sticky md:top-20 md:block md:space-y-0.5">
            {kindButton('', 'Everything', scoped.length)}
            {KINDS.map((k) => kindButton(k, KIND_LABEL[k], scoped.filter((r) => r.kind === k).length))}
          </ul>
        </nav>

        <div className="min-w-0">
          <div className="mb-3 flex items-center justify-between gap-3 text-muted t-small" aria-live="polite">
            <span>
              {plural(shown.length, 'resource')}
              {topic && topicById(topic) && ` on ${topicTitle(topic)}`}
            </span>
            {filtered && (
              <button type="button" className="font-medium text-accent hover:underline" onClick={() => setParams({}, { replace: true })}>
                Clear filters
              </button>
            )}
          </div>
          {groups.length ? (
            <div className="space-y-7">
              {groups.map((g) => {
                const syllabus = studyable(state).find((s) => s.content === g.content)
                return (
                  <section key={g.content}>
                    <h2 className="mb-2 t-heading">
                      {CONTENT_NAME[g.content]} {syllabus && <Code className="font-normal text-muted">{syllabus.code}</Code>}
                    </h2>
                    <ul className="panel divide-y divide-line">
                      {g.items.map((r) => (
                        <ResourceRow key={r.id} resource={r} />
                      ))}
                    </ul>
                  </section>
                )
              })}
            </div>
          ) : (
            <div className="panel">
              <EmptyState
                title={saved && !state.savedResources.length ? 'Nothing saved yet' : 'No resources match'}
                description={saved && !state.savedResources.length ? 'Use the bookmark on any resource to keep it here.' : 'Try a different word, or clear the filters. The sample library is small.'}
                action={<Button onClick={() => setParams({}, { replace: true })}>Show all resources</Button>}
              />
            </div>
          )}
        </div>
      </div>
    </Page>
  )
}
