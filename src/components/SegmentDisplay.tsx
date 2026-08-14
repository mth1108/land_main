import clsx from 'clsx'
import type { ReactNode } from 'react'

interface SegmentDisplayProps {
  readonly value: string
  readonly tone?: 'amber' | 'coral'
  readonly icon: ReactNode
  readonly label: string
  /** ARIA text; falls back to the visible value. */
  readonly srText?: string
}

/** A sodium-tube readout: dim "888" ghost behind live, glowing digits. */
export function SegmentDisplay({ value, tone = 'amber', icon, label, srText }: SegmentDisplayProps) {
  return (
    <div className="flex items-center gap-2">
      <span
        className={clsx(
          'grid place-items-center text-[0.95rem]',
          tone === 'coral' ? 'text-coral' : 'text-amber',
        )}
        aria-hidden="true"
      >
        {icon}
      </span>
      <div
        className="segment relative px-2.5 py-1.5 text-2xl leading-none"
        role="img"
        aria-label={`${label} ${srText ?? value}`}
      >
        <span className="segment-ghost pointer-events-none absolute inset-0 grid place-items-center px-2.5">
          888
        </span>
        <span
          className={clsx(
            'relative tabular-nums',
            tone === 'coral' ? 'segment-coral' : 'segment-amber',
          )}
        >
          {value}
        </span>
      </div>
    </div>
  )
}
