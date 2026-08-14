import clsx from 'clsx'
import { Radar, Radio, ShieldCheck, Skull } from 'lucide-react'
import type { GameStatus } from '../game/types'

interface StatusPipProps {
  readonly status: GameStatus
  readonly onRestart: () => void
}

const META: Record<GameStatus, { label: string; tone: string; ring: string; Icon: typeof Radar }> = {
  idle: { label: '대기', tone: 'text-ink-dim', ring: 'border-panel-edge', Icon: Radar },
  playing: { label: '진행', tone: 'text-scan', ring: 'border-scan/50', Icon: Radio },
  won: { label: '승리', tone: 'text-scan', ring: 'border-scan', Icon: ShieldCheck },
  lost: { label: '패배', tone: 'text-coral', ring: 'border-coral/70', Icon: Skull },
}

/** Central status lamp that doubles as the restart control (classic reset). */
export function StatusPip({ status, onRestart }: StatusPipProps) {
  const { label, tone, ring, Icon } = META[status]
  return (
    <button
      type="button"
      onClick={onRestart}
      aria-label={`상태: ${label}. 눌러서 같은 조건으로 다시 시작`}
      className={clsx(
        'group flex flex-col items-center gap-1 rounded-2xl border px-4 py-1.5',
        'bg-deep/70 transition-all duration-150 hover:-translate-y-0.5 hover:bg-panel active:translate-y-0',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-scan focus-visible:ring-offset-2 focus-visible:ring-offset-abyss',
        ring,
      )}
    >
      <Icon
        size={26}
        strokeWidth={2}
        className={clsx(tone, status === 'playing' && 'motion-safe:animate-[pulse-soft_1.6s_ease-in-out_infinite]')}
      />
      <span className={clsx('font-display text-[0.6rem] font-extrabold uppercase tracking-[0.28em]', tone)}>
        {label}
      </span>
    </button>
  )
}
