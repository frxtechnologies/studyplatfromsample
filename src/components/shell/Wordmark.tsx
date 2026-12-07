import { cx } from '@/lib/utils'

/**
 * "parhai" with the dot of the i set as a single awarded mark tick.
 * Size follows the font size of the container.
 */
export function Wordmark({ compact, className }: { compact?: boolean; className?: string }) {
  return (
    <span role="img" aria-label="Parhai" className={cx('inline-flex items-baseline font-semibold leading-none tracking-[-0.045em]', className)}>
      <span aria-hidden>{compact ? 'p' : 'parha'}</span>
      <span aria-hidden className="relative">
        ı
        <span className="absolute top-[0.1em] left-1/2 h-[0.24em] w-[0.17em] -translate-x-1/2 rounded-[1px] bg-accent" />
      </span>
    </span>
  )
}
