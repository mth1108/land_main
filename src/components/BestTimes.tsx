import clsx from 'clsx'
import { Trophy } from 'lucide-react'
import { PRESETS, PRESET_ORDER } from '../game/difficulty'
import type { ConfigSource } from '../game/types'
import type { BestTimes as BestTimesMap } from '../hooks/useBestTimes'
import { formatBest } from '../utils/format'

interface BestTimesProps {
  readonly bestTimes: BestTimesMap
  readonly source: ConfigSource
  readonly highlight: boolean
}

export function BestTimes({ bestTimes, source, highlight }: BestTimesProps) {
  return (
    <section
      aria-label="난이도별 최고 기록"
      className="rounded-2xl border border-panel-edge bg-deep/50 p-3"
    >
      <div className="mb-2 flex items-center gap-1.5 text-ink-dim">
        <Trophy size={13} strokeWidth={2.4} className="text-amber" />
        <h3 className="font-display text-[0.65rem] font-bold uppercase tracking-[0.24em]">
          최고 기록
        </h3>
      </div>
      <dl className="flex flex-col gap-1">
        {PRESET_ORDER.map((id) => {
          const best = bestTimes[id]
          const isCurrent = source === id
          return (
            <div
              key={id}
              className={clsx(
                'flex items-center justify-between rounded-lg px-2 py-1 transition-colors',
                isCurrent ? 'bg-panel/70' : 'bg-transparent',
              )}
            >
              <dt
                className={clsx(
                  'font-mono text-xs',
                  isCurrent ? 'text-ink' : 'text-ink-dim',
                )}
              >
                {PRESETS[id].label}
                {isCurrent && highlight && (
                  <span className="ml-2 rounded bg-amber/20 px-1.5 py-0.5 font-display text-[0.55rem] font-bold text-amber">
                    신기록
                  </span>
                )}
              </dt>
              <dd
                className={clsx(
                  'font-mono text-sm tabular-nums',
                  best != null ? 'text-amber' : 'text-ink-faint',
                )}
              >
                {best != null ? formatBest(best) : '—'}
              </dd>
            </div>
          )
        })}
      </dl>
    </section>
  )
}
