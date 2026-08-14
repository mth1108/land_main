import { useEffect, useState } from 'react'
import { Timer } from 'lucide-react'
import { formatSeconds } from '../utils/format'
import { SegmentDisplay } from './SegmentDisplay'

interface ChronometerProps {
  readonly startedAt: number | null
  readonly running: boolean
  /** When the game is over, show the exact recorded time instead of ticking. */
  readonly frozenSeconds: number | null
}

/** Self-contained clock so ticking re-renders never touch the board. */
export function Chronometer({ startedAt, running, frozenSeconds }: ChronometerProps) {
  const [seconds, setSeconds] = useState(0)

  useEffect(() => {
    if (!running || startedAt == null) return
    // setState only from the async interval callback — never synchronously in
    // the effect body. Mounted fresh per game (see key in Hud) so it starts 0.
    const id = window.setInterval(() => {
      setSeconds(Math.floor((performance.now() - startedAt) / 1000))
    }, 200)
    return () => window.clearInterval(id)
  }, [running, startedAt])

  // Final time comes from the recorded outcome; idle shows 0; else it ticks.
  const shown = frozenSeconds ?? (running ? seconds : 0)

  return (
    <SegmentDisplay
      value={formatSeconds(shown)}
      tone="amber"
      icon={<Timer size={18} strokeWidth={2.4} />}
      label="경과 시간"
      srText={`${shown}초`}
    />
  )
}
