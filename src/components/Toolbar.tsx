import clsx from 'clsx'
import { HelpCircle, RotateCcw, SlidersHorizontal } from 'lucide-react'
import { PRESETS, PRESET_ORDER } from '../game/difficulty'
import type { ConfigSource, PresetId } from '../game/types'

interface ToolbarProps {
  readonly source: ConfigSource
  readonly allowQuestions: boolean
  readonly onSelectPreset: (id: PresetId) => void
  readonly onOpenCustom: () => void
  readonly onRestart: () => void
  readonly onToggleQuestions: () => void
}

export function Toolbar({
  source,
  allowQuestions,
  onSelectPreset,
  onOpenCustom,
  onRestart,
  onToggleQuestions,
}: ToolbarProps) {
  return (
    <div className="flex flex-col gap-3">
      <div
        role="tablist"
        aria-label="난이도"
        className="flex gap-1.5 rounded-2xl border border-panel-edge bg-deep/60 p-1.5"
      >
        {PRESET_ORDER.map((id) => {
          const p = PRESETS[id]
          const active = source === id
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelectPreset(id)}
              className={clsx(
                'flex flex-1 flex-col items-center rounded-xl px-2 py-1.5 transition-all duration-150',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-scan',
                active ? 'tab-active' : 'text-ink-dim hover:bg-panel hover:text-ink',
              )}
            >
              <span className="font-display text-xs font-extrabold tracking-wide">{p.label}</span>
              <span
                className={clsx(
                  'font-mono text-[0.6rem] tabular-nums',
                  active ? 'text-abyss/70' : 'text-ink-faint',
                )}
              >
                {p.width}×{p.height}·{p.mines}
              </span>
            </button>
          )
        })}
        <button
          type="button"
          role="tab"
          aria-selected={source === 'custom'}
          onClick={onOpenCustom}
          className={clsx(
            'flex flex-col items-center rounded-xl px-3 py-1.5 transition-all duration-150',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-scan',
            source === 'custom' ? 'tab-active' : 'text-ink-dim hover:bg-panel hover:text-ink',
          )}
        >
          <SlidersHorizontal size={15} strokeWidth={2.2} />
          <span className="mt-0.5 font-display text-[0.6rem] font-extrabold tracking-wide">
            커스텀
          </span>
        </button>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onRestart}
          className={clsx(
            'ghost-btn flex flex-1 items-center justify-center gap-2 rounded-xl py-2',
            'font-display text-xs font-bold tracking-wide transition-colors',
            'hover:text-ink hover:border-scan/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-scan',
          )}
        >
          <RotateCcw size={15} strokeWidth={2.4} />
          같은 조건으로 재시작
        </button>

        <button
          type="button"
          onClick={onToggleQuestions}
          aria-pressed={allowQuestions}
          className={clsx(
            'flex items-center gap-2 rounded-xl border px-3 py-2 transition-colors',
            'font-mono text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-scan',
            allowQuestions
              ? 'border-amber/60 bg-amber/10 text-amber'
              : 'border-panel-edge bg-panel/60 text-ink-dim hover:text-ink',
          )}
        >
          <HelpCircle size={15} strokeWidth={2.2} />
          물음표 {allowQuestions ? 'ON' : 'OFF'}
        </button>
      </div>
    </div>
  )
}
