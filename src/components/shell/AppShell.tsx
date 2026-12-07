import { Suspense, useEffect, useState, type ReactNode } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigationType } from 'react-router-dom'
import { motion } from 'motion/react'
import { BookOpen, Ellipsis, House, MessageSquareText, PanelLeftClose, PanelLeftOpen, PenLine } from 'lucide-react'
import { Modal } from '@/components/ui/overlay'
import { Skeleton } from '@/components/ui/display'
import { IconButton } from '@/components/ui/controls'
import { levelLabel } from '@/data/subjects'
import { daysBetween, todayKey } from '@/lib/date'
import { cx } from '@/lib/utils'
import { examDates } from '@/services/exams'
import { enrolled } from '@/services/insights'
import { useApp } from '@/store/store'
import { CommandPalette } from './CommandPalette'
import { ALL_NAV, PRIMARY_NAV, SECONDARY_NAV, SETTINGS_NAV, sectionFor, type NavItem } from './nav'
import { Avatar, TopBar } from './TopBar'
import { Wordmark } from './Wordmark'

/** Standard page width. Full-bleed screens skip this. */
export function Page({ children, className, width = 'wide' }: { children: ReactNode; className?: string; width?: 'wide' | 'narrow' }) {
  return (
    <div className={cx('mx-auto w-full px-4 py-6 md:px-8 md:py-8', width === 'wide' ? 'max-w-[1180px]' : 'max-w-[820px]', className)}>
      {children}
    </div>
  )
}

const COLLAPSE_KEY = 'parhai.rail'

function SidebarLink({ item, compact }: { item: NavItem; compact: boolean }) {
  const Icon = item.icon
  return (
    <NavLink
      to={item.to}
      end={item.to === '/'}
      title={compact ? item.label : undefined}
      aria-label={compact ? item.label : undefined}
      className={({ isActive }) =>
        cx(
          'group relative flex h-9 items-center gap-2.5 rounded-md font-medium transition-colors t-small pointer-coarse:h-11',
          compact ? 'justify-center' : 'px-2.5',
          isActive ? 'text-ink' : 'text-muted hover:bg-sunken/70 hover:text-ink',
        )
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <motion.span
              // The rail and the full list are both in the DOM, so each needs its own indicator.
              layoutId={compact ? 'nav-active-rail' : 'nav-active'}
              className="absolute inset-0 rounded-md border border-line bg-surface"
              transition={{ type: 'spring', stiffness: 520, damping: 44 }}
            />
          )}
          <Icon className={cx('relative size-[17px] shrink-0', isActive && 'text-accent')} aria-hidden />
          {!compact && <span className="relative truncate">{item.label}</span>}
        </>
      )}
    </NavLink>
  )
}

function Sidebar({ compact, onToggle }: { compact: boolean; onToggle: () => void }) {
  const state = useApp()
  const name = `${state.profile.firstName} ${state.profile.lastName}`.trim()
  const exam = examDates(enrolled(state), state.profile.examSeries)[0]

  return (
    <aside
      className={cx(
        'sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-line md:flex print:!hidden',
        compact ? 'w-[68px]' : 'w-[68px] lg:w-[232px]',
      )}
    >
      <div className={cx('flex h-14 shrink-0 items-center', compact ? 'justify-center' : 'justify-center lg:justify-between lg:pr-2 lg:pl-5')}>
        <Link to="/" className="text-[1.4rem]">
          <Wordmark compact className={cx(!compact && 'lg:!hidden')} />
          {!compact && <Wordmark className="!hidden lg:!inline-flex" />}
        </Link>
        {!compact && (
          <IconButton label="Collapse sidebar" size="sm" className="!hidden lg:!inline-flex" onClick={onToggle}>
            <PanelLeftClose className="size-4" />
          </IconButton>
        )}
      </div>

      <nav aria-label="Main" className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-3 pt-2">
        <Group items={PRIMARY_NAV} compact={compact} />
        {!compact && <div className="mt-5 mb-1 hidden px-2.5 text-muted t-caption lg:block">Plan and read</div>}
        <div className={cx('my-3 border-t border-line', !compact && 'lg:hidden')} />
        <Group items={SECONDARY_NAV} compact={compact} />
      </nav>

      <div className="shrink-0 space-y-0.5 border-t border-line p-3">
        {compact && (
          <IconButton label="Expand sidebar" className="!hidden w-full lg:!inline-flex" onClick={onToggle}>
            <PanelLeftOpen className="size-4" />
          </IconButton>
        )}
        <Group items={[SETTINGS_NAV]} compact={compact} />
        {!compact && (
          <Link to="/settings" className="mt-2 hidden items-center gap-2.5 rounded-md p-1.5 hover:bg-sunken lg:flex">
            <Avatar name={name} />
            <span className="min-w-0">
              <span className="block truncate font-medium t-small">{name || 'Student'}</span>
              <span className="block truncate text-muted t-caption">
                {exam ? `${daysBetween(todayKey(), exam.date)} days to exams` : levelLabel(state.profile.level)}
              </span>
            </span>
          </Link>
        )}
      </div>
    </aside>
  )
}

/** Nav list that shows icons only below the lg breakpoint (tablet rail). */
function Group({ items, compact }: { items: NavItem[]; compact: boolean }) {
  return (
    <>
      <ul className={cx('space-y-0.5', !compact && 'lg:hidden')}>
        {items.map((item) => (
          <li key={item.to}>
            <SidebarLink item={item} compact />
          </li>
        ))}
      </ul>
      {!compact && (
        <ul className="hidden space-y-0.5 lg:block">
          {items.map((item) => (
            <li key={item.to}>
              <SidebarLink item={item} compact={false} />
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

const TABS = [
  { to: '/', label: 'Home', icon: House },
  { to: '/subjects', label: 'Subjects', icon: BookOpen },
  { to: '/practice', label: 'Practice', icon: PenLine },
  { to: '/tutor', label: 'Tutor', icon: MessageSquareText },
]

function MobileNav() {
  const [more, setMore] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => setMore(false), [pathname])
  const inMore = ALL_NAV.filter((n) => !TABS.some((t) => t.to === n.to))
  const moreActive = inMore.some((n) => pathname.startsWith(n.to))

  const item = 'flex h-14 flex-1 flex-col items-center justify-center gap-1 text-[0.6875rem] font-medium'

  return (
    <>
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 flex border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden print:hidden">
        {TABS.map((t) => (
          <NavLink key={t.to} to={t.to} end={t.to === '/'} className={({ isActive }) => cx(item, isActive ? 'text-accent' : 'text-muted')}>
            <t.icon className="size-5" aria-hidden />
            {t.label}
          </NavLink>
        ))}
        <button type="button" onClick={() => setMore(true)} aria-expanded={more} className={cx(item, moreActive ? 'text-accent' : 'text-muted')}>
          <Ellipsis className="size-5" aria-hidden />
          More
        </button>
      </nav>
      <Modal open={more} onClose={() => setMore(false)} title="More" placement="bottom">
        <ul className="p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
          {inMore.map((n) => (
            <li key={n.to}>
              <NavLink
                to={n.to}
                className={({ isActive }) => cx('flex h-12 items-center gap-3 rounded-md px-3 font-medium', isActive ? 'bg-accent-soft text-accent' : 'hover:bg-sunken')}
              >
                <n.icon className="size-5" aria-hidden />
                {n.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </Modal>
    </>
  )
}

export function PageSkeleton() {
  return (
    <Page>
      <Skeleton className="h-8 w-64" />
      <Skeleton className="mt-3 h-4 w-96 max-w-full" />
      <Skeleton className="mt-8 h-40" />
      <Skeleton className="mt-4 h-64" />
    </Page>
  )
}

export function AppShell() {
  const [search, setSearch] = useState(false)
  const [compact, setCompact] = useState(() => localStorage.getItem(COLLAPSE_KEY) === '1')
  const { pathname } = useLocation()
  const navigation = useNavigationType()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearch((s) => !s)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    if (navigation !== 'POP') window.scrollTo(0, 0)
  }, [pathname, navigation])

  useEffect(() => {
    document.title = `${sectionFor(pathname).label} · Parhai`
  }, [pathname])

  const toggle = () =>
    setCompact((c) => {
      localStorage.setItem(COLLAPSE_KEY, c ? '0' : '1')
      return !c
    })

  // Re-run the entrance only when moving between sections or detail screens.
  const transitionKey = pathname.startsWith('/tutor') ? '/tutor' : pathname

  return (
    <div className="flex min-h-dvh">
      <a href="#main" className="sr-only z-50 rounded-md bg-accent px-3 py-2 text-on-accent focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        Skip to content
      </a>
      <Sidebar compact={compact} onToggle={toggle} />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar onSearch={() => setSearch(true)} />
        <main id="main" tabIndex={-1} className="flex-1 pb-20 outline-none md:pb-0">
          <motion.div key={transitionKey} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}>
            <Suspense fallback={<PageSkeleton />}>
              <Outlet />
            </Suspense>
          </motion.div>
        </main>
      </div>
      <MobileNav />
      <CommandPalette open={search} onClose={() => setSearch(false)} />
    </div>
  )
}
