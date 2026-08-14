import { Bomb } from 'lucide-react'
import type { GameStatus } from '../game/types'
import { formatMineCount } from '../utils/format'
import { Chronometer } from './Chronometer'
import { SegmentDisplay } from './SegmentDisplay'
import { StatusPip } from './StatusPip'

interface HudProps {
  readonly remaining: number
  readonly status: GameStatus
  readonly startedAt: number | null
  readonly frozenSeconds: number | null
  readonly onRestart: () => void
}

export function Hud({ remaining, status, startedAt, frozenSeconds, onRestart }: HudProps) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl border border-panel-edge bg-deep/60 px-3 py-2.5">
      <SegmentDisplay
        value={formatMineCount(remaining)}
        tone={remaining < 0 ? 'coral' : 'amber'}
        icon={<Bomb size={18} strokeWidth={2.4} />}
        label="남은 지뢰"
        srText={`${remaining}개`}
      />
      <StatusPip status={status} onRestart={onRestart} />
      <Chronometer
        key={startedAt ?? 'idle'}
        startedAt={startedAt}
        running={status === 'playing'}
        frozenSeconds={frozenSeconds}
      />
    </div>
  )
}
