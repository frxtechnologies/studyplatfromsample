import { useId, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { Check, Minus, X } from 'lucide-react'
import { STATUS_LABEL, type Status } from '@/services/insights'
import type { Verdict } from '@/services/marking'
import { VERDICT_LABEL } from '@/services/marking'
import { cx, pct } from '@/lib/utils'

// ------------------------------------------------------------------ Headings

export function PageHeader({
  title,
  description,
  actions,
  eyebrow,
  className,
}: {
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
  eyebrow?: ReactNode
  className?: string
}) {
  return (
    <header className={cx('mb-7 flex flex-wrap items-end justify-between gap-x-6 gap-y-4', className)}>
      <div className="min-w-0">
        {eyebrow && <div className="mb-1.5 t-small text-muted">{eyebrow}</div>}
        <h1 className="t-display text-balance">{title}</h1>
        {description && <p className="mt-1 max-w-[62ch] text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  )
}

export function SectionTitle({ children, aside, id }: { children: ReactNode; aside?: ReactNode; id?: string }) {
  return (
    <div className="mb-3 flex items-baseline justify-between gap-4">
      <h2 id={id} className="t-heading">
        {children}
      </h2>
      {aside && <div className="t-small text-muted">{aside}</div>}
    </div>
  )
}

// ------------------------------------------------------------------ Labels

type Tone = 'neutral' | 'accent' | 'good' | 'warn' | 'bad'

const tones: Record<Tone, string> = {
  neutral: 'bg-sunken text-ink-2',
  accent: 'bg-accent-soft text-accent',
  good: 'bg-good-soft text-good',
  warn: 'bg-warn-soft text-warn',
  bad: 'bg-bad-soft text-bad',
}

export function Badge({ tone = 'neutral', children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span className={cx('inline-flex h-5 items-center gap-1 whitespace-nowrap rounded-xs px-1.5 font-medium t-caption', tones[tone], className)}>
      {children}
    </span>
  )
}

export const STATUS_TONE: Record<Status, Tone> = { strong: 'good', developing: 'warn', weak: 'bad', new: 'neutral' }

export const StatusBadge = ({ status }: { status: Status }) => (
  <Badge tone={STATUS_TONE[status]}>{STATUS_LABEL[status]}</Badge>
)

export function VerdictBadge({ verdict }: { verdict: Verdict }) {
  const Icon = verdict === 'correct' ? Check : verdict === 'partial' ? Minus : X
  return (
    <Badge tone={verdict === 'correct' ? 'good' : verdict === 'partial' ? 'warn' : 'bad'}>
      <Icon className="size-3" aria-hidden />
      {VERDICT_LABEL[verdict]}
    </Badge>
  )
}

/** Syllabus codes and paper references are set in mono, as on the papers. */
export const Code = ({ children, className }: { children: ReactNode; className?: string }) => (
  <span className={cx('font-mono text-[0.92em] tracking-tight', className)}>{children}</span>
)

// ------------------------------------------------------------------ Marks

/**
 * Parhai's signature: one tick per mark. Filled ticks were secured; open ticks
 * were lost. The same device shows a question, a paper and a topic.
 */
export function MarkStrip({
  awarded,
  size = 'md',
  className,
  label,
}: {
  awarded: boolean[]
  size?: 'sm' | 'md' | 'lg'
  className?: string
  label?: string
}) {
  const got = awarded.filter(Boolean).length
  const dims = size === 'sm' ? 'h-2.5 w-[5px]' : size === 'lg' ? 'h-6 w-2' : 'h-3.5 w-1.5'
  return (
    <span
      role="img"
      aria-label={label ?? `${got} of ${awarded.length} marks`}
      className={cx('inline-flex flex-wrap items-center gap-[2px]', className)}
    >
      {awarded.map((on, i) => (
        <span
          key={i}
          className={cx('rounded-[1.5px]', dims, on ? 'bg-ink' : 'border border-bad bg-bad-soft')}
        />
      ))}
    </span>
  )
}

const FILL: Record<Status, string> = { strong: 'bg-good', developing: 'bg-warn', weak: 'bg-bad', new: 'bg-line' }

/** "How many marks in ten you usually secure" for a topic. */
export function MasteryStrip({ value, status, className }: { value: number | null; status: Status; className?: string }) {
  const filled = value === null ? 0 : Math.round(value * 10)
  return (
    <span
      role="img"
      aria-label={value === null ? 'Not attempted' : `About ${filled} of every 10 marks secured`}
      className={cx('inline-flex items-center gap-[2px]', className)}
    >
      {Array.from({ length: 10 }, (_, i) => (
        <span key={i} className={cx('h-3 w-[5px] rounded-[1.5px]', i < filled ? FILL[status] : 'bg-line')} />
      ))}
    </span>
  )
}

// ------------------------------------------------------------------ Progress

export function ProgressBar({
  value,
  label,
  tone = 'accent',
  className,
}: {
  value: number
  label: string
  tone?: 'accent' | 'ink' | 'good'
  className?: string
}) {
  const clamped = Math.max(0, Math.min(1, value))
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped * 100)}
      className={cx('h-1.5 overflow-hidden rounded-full bg-sunken', className)}
    >
      <motion.div
        className={cx('h-full rounded-full', tone === 'accent' ? 'bg-accent' : tone === 'good' ? 'bg-good' : 'bg-ink')}
        initial={{ width: 0 }}
        animate={{ width: pct(clamped) }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      />
    </div>
  )
}

export function Ring({ value, size = 56, label, children }: { value: number; size?: number; label: string; children?: ReactNode }) {
  const r = (size - 6) / 2
  const c = 2 * Math.PI * r
  const clamped = Math.max(0, Math.min(1, value))
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={label}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--sunken)" strokeWidth={5} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--accent)"
          strokeWidth={5}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - clamped) }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center font-semibold t-caption num">{children}</div>
    </div>
  )
}

// ------------------------------------------------------------------ States

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: ReactNode
  title: string
  description?: string
  action?: ReactNode
  className?: string
}) {
  return (
    <div className={cx('flex flex-col items-center px-6 py-12 text-center', className)}>
      {icon && <div className="mb-3 text-faint">{icon}</div>}
      <h3 className="t-heading">{title}</h3>
      {description && <p className="mt-1 max-w-[46ch] text-muted t-small">{description}</p>}
      {action && <div className="mt-4 flex flex-wrap justify-center gap-2">{action}</div>}
    </div>
  )
}

export const Skeleton = ({ className }: { className?: string }) => (
  <div className={cx('animate-pulse rounded-md bg-sunken', className)} />
)

// ------------------------------------------------------------------ Tabs

export function Tabs<T extends string>({
  value,
  onChange,
  tabs,
  label,
  className,
}: {
  value: T
  onChange: (v: T) => void
  tabs: { value: T; label: string; count?: number }[]
  label: string
  className?: string
}) {
  const group = useId()
  return (
    <div role="tablist" aria-label={label} className={cx('no-scrollbar flex gap-1 overflow-x-auto border-b border-line', className)}>
      {tabs.map((t, i) => {
        const active = t.value === value
        return (
          <button
            key={t.value}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(t.value)}
            onKeyDown={(e) => {
              const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
              if (!step) return
              e.preventDefault()
              const next = (i + step + tabs.length) % tabs.length
              onChange(tabs[next].value)
              ;(e.currentTarget.parentElement?.children[next] as HTMLElement)?.focus()
            }}
            className={cx(
              'relative h-10 shrink-0 whitespace-nowrap px-3 font-medium transition-colors t-small -outline-offset-2 pointer-coarse:h-11',
              active ? 'text-ink' : 'text-muted hover:text-ink',
            )}
          >
            {t.label}
            {t.count !== undefined && <span className="ml-1.5 text-muted num">{t.count}</span>}
            {active && (
              <motion.span
                layoutId={`tab-${group}`}
                className="absolute inset-x-3 -bottom-px h-0.5 bg-ink"
                transition={{ type: 'spring', stiffness: 520, damping: 42 }}
              />
            )}
          </button>
        )
      })}
    </div>
  )
}

/** A labelled figure. Used in divided rows rather than individual cards. */
export function Figure({ label, value, note }: { label: string; value: ReactNode; note?: ReactNode }) {
  return (
    <div className="min-w-0">
      <div className="t-caption text-muted">{label}</div>
      <div className="mt-1 t-title num">{value}</div>
      {note && <div className="mt-0.5 t-caption text-muted">{note}</div>}
    </div>
  )
}
