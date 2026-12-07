import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, BookOpen, FileText, Library, Search, Target, type LucideIcon } from 'lucide-react'
import { Modal } from '@/components/ui/overlay'
import { SAMPLE_PAPERS, paperRef, seriesLabel } from '@/data/papers'
import { KIND_LABEL, RESOURCES } from '@/data/resources'
import { levelLabel, subjectById } from '@/data/subjects'
import { SYLLABUS } from '@/data/syllabus'
import { studyable, enrolled } from '@/services/insights'
import { useApp } from '@/store/store'
import { cx } from '@/lib/utils'
import { ALL_NAV } from './nav'

interface Entry {
  group: string
  label: string
  hint: string
  to: string
  icon: LucideIcon
}

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const state = useApp()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const list = useRef<HTMLUListElement>(null)

  useEffect(() => {
    if (open) {
      setQuery('')
      setActive(0)
    }
  }, [open])

  const entries = useMemo<Entry[]>(() => {
    const actions: Entry[] = [
      { group: 'Actions', label: 'Ask the AI Tutor', hint: 'Start a question', to: '/tutor', icon: ArrowRight },
      { group: 'Actions', label: 'Check my paper', hint: 'Upload an attempt', to: '/paper-checker', icon: ArrowRight },
      { group: 'Actions', label: 'Practise a topic', hint: 'Set up a session', to: '/practice', icon: ArrowRight },
      { group: 'Actions', label: 'Add a study session', hint: 'Open the planner', to: '/planner?new=1', icon: ArrowRight },
    ]
    const pages = ALL_NAV.map((n) => ({ group: 'Go to', label: n.label, hint: '', to: n.to, icon: n.icon }))
    const subjects = enrolled(state).map((s) => ({
      group: 'Subjects',
      label: `${s.name} ${s.code}`,
      hint: levelLabel(s.level),
      to: `/subjects/${s.id}`,
      icon: BookOpen,
    }))
    const topics = studyable(state).flatMap((s) =>
      SYLLABUS[s.content!].flatMap((u) =>
        u.topics.map((t) => ({
          group: 'Topics',
          label: t.title,
          hint: `${s.name} · ${u.title}`,
          to: `/subjects/${s.id}/topics/${t.id}`,
          icon: Target,
        })),
      ),
    )
    const papers = SAMPLE_PAPERS.map((p) => ({
      group: 'Past papers',
      label: `${subjectById(p.subjectId)?.name} ${paperRef(p)}`,
      hint: `${seriesLabel(p)} · sample`,
      to: `/past-papers/${p.id}`,
      icon: FileText,
    }))
    const resources = RESOURCES.map((r) => ({
      group: 'Resources',
      label: r.title,
      hint: KIND_LABEL[r.kind],
      to: `/resources/${r.id}`,
      icon: Library,
    }))
    return [...actions, ...pages, ...subjects, ...topics, ...papers, ...resources]
  }, [state])

  const results = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean)
    if (!words.length) return entries.filter((e) => e.group === 'Actions' || e.group === 'Subjects')
    return entries
      .filter((e) => words.every((w) => `${e.label} ${e.hint} ${e.group}`.toLowerCase().includes(w)))
      .slice(0, 12)
  }, [entries, query])

  const go = (entry?: Entry) => {
    if (!entry) return
    onClose()
    navigate(entry.to)
  }

  useEffect(() => {
    list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' })
  }, [active])

  return (
    <Modal open={open} onClose={onClose} title="Search Parhai" placement="top" hideHeader>
      <div className="flex items-center gap-3 border-b border-line px-4">
        <Search className="size-4 text-muted" aria-hidden />
        <input
          data-autofocus
          autoFocus
          role="combobox"
          aria-expanded="true"
          aria-controls="palette-results"
          aria-activedescendant={results[active] ? `palette-${active}` : undefined}
          aria-label="Search subjects, topics, papers and resources"
          placeholder="Search subjects, topics, papers, resources"
          className="h-13 min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setActive(0)
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault()
              setActive((a) => Math.min(a + 1, results.length - 1))
            } else if (e.key === 'ArrowUp') {
              e.preventDefault()
              setActive((a) => Math.max(a - 1, 0))
            } else if (e.key === 'Enter') {
              e.preventDefault()
              go(results[active])
            }
          }}
        />
        <kbd className="hidden rounded-xs border border-line-2 px-1.5 font-mono text-muted t-caption sm:block">esc</kbd>
      </div>
      <ul ref={list} id="palette-results" role="listbox" className="scroll-quiet max-h-[52dvh] overflow-y-auto p-1.5">
        {results.map((r, i) => {
          const header = r.group !== results[i - 1]?.group
          const Icon = r.icon
          return (
            <li key={`${r.group}-${r.to}-${r.label}`} role="presentation">
              {header && <div className="px-2.5 pt-2.5 pb-1 font-medium text-muted t-caption">{r.group}</div>}
              <button
                id={`palette-${i}`}
                type="button"
                role="option"
                aria-selected={i === active}
                tabIndex={-1}
                onPointerMove={() => setActive(i)}
                onClick={() => go(r)}
                className={cx('flex w-full items-center gap-3 rounded-md px-2.5 py-2 text-left', i === active && 'bg-sunken')}
              >
                <Icon className="size-4 shrink-0 text-muted" aria-hidden />
                <span className="min-w-0 flex-1 truncate">{r.label}</span>
                <span className="max-w-[45%] truncate text-muted t-caption">{r.hint}</span>
              </button>
            </li>
          )
        })}
        {!results.length && <li className="px-3 py-8 text-center text-muted">Nothing matches “{query}”.</li>}
      </ul>
    </Modal>
  )
}
