import { Check, X } from 'lucide-react'
import { cx } from '@/lib/utils'
import type { MarkingPoint } from '@/types'
import { MarkCodeTag } from './Blocks'

/** Marking points with an examiner-style margin showing which were secured. */
export function MarkingPoints({
  points,
  awarded,
  onToggle,
}: {
  points: Pick<MarkingPoint, 'code' | 'text'>[]
  awarded: boolean[]
  onToggle?: (index: number) => void
}) {
  return (
    <ul className="overflow-hidden rounded-md border border-line">
      {points.map((p, i) => {
        const on = awarded[i]
        const margin = (
          <>
            {on ? <Check className="size-4 text-good" aria-hidden /> : <X className="size-4 text-bad" aria-hidden />}
            <span className="font-semibold t-caption num">{on ? 1 : 0}</span>
          </>
        )
        return (
          <li key={i} className="flex items-stretch border-t border-line first:border-t-0">
            <div className="flex min-w-0 flex-1 items-start gap-3 px-3 py-2.5">
              <MarkCodeTag code={p.code} />
              <span className={cx('t-small', !on && 'text-ink-2')}>{p.text}</span>
            </div>
            {onToggle ? (
              <button
                type="button"
                role="switch"
                aria-checked={on}
                aria-label={`Mark ${i + 1} ${on ? 'awarded' : 'not awarded'}. Change`}
                title={on ? 'I did not include this' : 'I did include this'}
                onClick={() => onToggle(i)}
                className={cx('flex w-16 shrink-0 items-center justify-center gap-1.5 border-l border-line transition-colors hover:bg-hover', on ? 'bg-good-soft' : 'bg-bad-soft')}
              >
                {margin}
              </button>
            ) : (
              <span className={cx('flex w-16 shrink-0 items-center justify-center gap-1.5 border-l border-line', on ? 'bg-good-soft' : 'bg-bad-soft')}>
                {margin}
                <span className="sr-only">{on ? 'awarded' : 'not awarded'}</span>
              </span>
            )}
          </li>
        )
      })}
    </ul>
  )
}
