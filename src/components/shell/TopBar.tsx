import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Bell, Search } from 'lucide-react'
import { IconButton, Segmented } from '@/components/ui/controls'
import { Popover } from '@/components/ui/overlay'
import { levelLabel } from '@/data/subjects'
import { notifications } from '@/services/notifications'
import { markRead, updatePreferences } from '@/store/actions'
import { useApp } from '@/store/store'
import { cx } from '@/lib/utils'
import { sectionFor } from './nav'
import { Wordmark } from './Wordmark'

export const Avatar = ({ name, size = 'md' }: { name: string; size?: 'md' | 'lg' }) => (
  <span
    aria-hidden
    className={cx(
      'grid shrink-0 place-items-center rounded-full bg-ink font-semibold text-canvas',
      size === 'lg' ? 'size-12 text-base' : 'size-8 t-caption',
    )}
  >
    {name
      .split(' ')
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'P'}
  </span>
)

function Notifications() {
  const state = useApp()
  const navigate = useNavigate()
  const items = notifications(state)
  const unread = items.filter((n) => !state.readNotifications.includes(n.id))

  return (
    <Popover
      label="Notifications"
      width="w-[22rem]"
      trigger={({ open, toggle }) => (
        <div className="relative">
          <IconButton label={`Notifications, ${unread.length} unread`} aria-expanded={open} onClick={toggle}>
            <Bell className="size-[18px]" />
          </IconButton>
          {unread.length > 0 && <span className="pointer-events-none absolute top-2 right-2 size-2 rounded-full border-2 border-canvas bg-accent" />}
        </div>
      )}
    >
      {(close) => (
        <>
          <div className="flex items-center justify-between border-b border-line py-2 pr-2 pl-4">
            <h2 className="t-heading">Notifications</h2>
            <button
              type="button"
              disabled={!unread.length}
              onClick={() => markRead(unread.map((n) => n.id))}
              className="rounded-sm px-2 py-1 text-accent t-small hover:bg-accent-soft disabled:text-muted disabled:hover:bg-transparent"
            >
              Mark all read
            </button>
          </div>
          <ul className="scroll-quiet max-h-[60dvh] overflow-y-auto">
            {items.map((n) => (
              <li key={n.id} className="border-t border-line first:border-t-0">
                <button
                  type="button"
                  className="flex w-full gap-3 px-4 py-3 text-left hover:bg-hover"
                  onClick={() => {
                    markRead([n.id])
                    close()
                    navigate(n.to)
                  }}
                >
                  <span className={cx('mt-1.5 size-1.5 shrink-0 rounded-full', unread.includes(n) ? 'bg-accent' : 'bg-transparent')} />
                  <span className="min-w-0">
                    <span className="block font-medium t-small">{n.title}</span>
                    <span className="block text-muted t-caption">{n.detail}</span>
                  </span>
                </button>
              </li>
            ))}
            {!items.length && <li className="px-4 py-8 text-center text-muted t-small">Nothing needs your attention.</li>}
          </ul>
        </>
      )}
    </Popover>
  )
}

function ProfileMenu() {
  const state = useApp()
  const { profile, preferences } = state
  const name = `${profile.firstName} ${profile.lastName}`.trim()
  return (
    <Popover
      label="Your account"
      trigger={({ open, toggle }) => (
        <button type="button" onClick={toggle} aria-expanded={open} aria-label="Your account" className="ml-1 rounded-full p-0.5 pointer-coarse:p-1.5">
          <Avatar name={name} />
        </button>
      )}
    >
      {(close) => (
        <div>
          <div className="border-b border-line px-4 py-3">
            <div className="truncate font-semibold">{name || 'Student'}</div>
            <div className="truncate text-muted t-small">
              {levelLabel(profile.level)}
              {profile.examSeries && ` · ${profile.examSeries}`}
            </div>
            {state.isDemo && <div className="mt-1 text-muted t-caption">Demonstration student with sample data</div>}
          </div>
          <div className="p-1.5">
            {[
              ['/settings', 'Settings'],
              ['/progress', 'My progress'],
              ['/subjects', 'Manage subjects'],
            ].map(([to, label]) => (
              <Link key={to} to={to} onClick={close} className="block rounded-md px-2.5 py-2 t-small hover:bg-sunken">
                {label}
              </Link>
            ))}
          </div>
          <div className="border-t border-line px-4 py-3">
            <div className="mb-1.5 text-muted t-caption">Appearance</div>
            <Segmented
              label="Appearance"
              size="sm"
              className="w-full"
              value={preferences.appearance}
              onChange={(appearance) => updatePreferences({ appearance })}
              options={[
                { value: 'light', label: 'Light' },
                { value: 'dark', label: 'Dark' },
                { value: 'system', label: 'Auto' },
              ]}
            />
          </div>
        </div>
      )}
    </Popover>
  )
}

export function TopBar({ onSearch }: { onSearch: () => void }) {
  const { pathname } = useLocation()
  const section = sectionFor(pathname)
  const mac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-line bg-canvas/95 px-3 backdrop-blur-sm md:px-6 print:hidden">
      <Link to="/" className="pl-1 text-[1.35rem] md:hidden">
        <Wordmark />
      </Link>
      <div className="hidden min-w-0 items-center gap-2 text-muted t-small md:flex">
        <section.icon className="size-4" aria-hidden />
        <span className="truncate">{section.label}</span>
      </div>

      <div className="ml-auto flex items-center gap-1">
        <button
          type="button"
          onClick={onSearch}
          className="mr-1 hidden h-8 w-64 items-center gap-2 rounded-md border border-line bg-surface px-2.5 text-muted transition-colors t-small hover:border-line-2 sm:flex"
        >
          <Search className="size-3.5" aria-hidden />
          <span className="flex-1 text-left">Search</span>
          <kbd className="rounded-xs border border-line px-1 font-mono t-caption">{mac ? '⌘K' : 'Ctrl K'}</kbd>
        </button>
        <IconButton label="Search" className="sm:hidden" onClick={onSearch}>
          <Search className="size-[18px]" />
        </IconButton>
        <Notifications />
        <ProfileMenu />
      </div>
    </header>
  )
}
