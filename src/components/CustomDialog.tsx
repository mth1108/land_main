import { useEffect, useId, useMemo, useState } from 'react'
import clsx from 'clsx'
import { X } from 'lucide-react'
import { LIMITS, maxMinesFor, validateCustom } from '../game/difficulty'
import type { GameConfig } from '../game/types'

interface CustomDialogProps {
  /** Mounted only while open (App renders it conditionally) so its form state
   *  initialises fresh each time — no reset effect required. */
  readonly initial: { width: number; height: number; mines: number }
  readonly onSubmit: (config: GameConfig) => void
  readonly onClose: () => void
}

interface FieldProps {
  readonly id: string
  readonly label: string
  readonly hint: string
  readonly value: string
  readonly error?: string
  readonly onChange: (v: string) => void
}

function Field({ id, label, hint, value, error, onChange }: FieldProps) {
  return (
    <label htmlFor={id} className="flex flex-col gap-1.5">
      <span className="font-display text-[0.7rem] font-bold uppercase tracking-[0.2em] text-ink-dim">
        {label}
      </span>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={`${id}-hint`}
        className={clsx(
          'w-full rounded-lg border bg-abyss/80 px-3 py-2 font-mono text-lg tabular-nums text-ink',
          'focus:outline-none focus:ring-2',
          error
            ? 'border-coral/70 focus:ring-coral'
            : 'border-panel-edge focus:border-scan/60 focus:ring-scan',
        )}
      />
      <span
        id={`${id}-hint`}
        className={clsx('font-mono text-[0.65rem]', error ? 'text-coral-soft' : 'text-ink-faint')}
      >
        {error ?? hint}
      </span>
    </label>
  )
}

export function CustomDialog({ initial, onSubmit, onClose }: CustomDialogProps) {
  const titleId = useId()
  const [width, setWidth] = useState(String(initial.width))
  const [height, setHeight] = useState(String(initial.height))
  const [mines, setMines] = useState(String(initial.mines))
  const [attempted, setAttempted] = useState(false)

  // DOM-only effect (focus the first field on open) — no setState involved.
  useEffect(() => {
    const t = window.setTimeout(() => document.getElementById('custom-width')?.focus(), 0)
    return () => window.clearTimeout(t)
  }, [])

  const result = useMemo(
    () =>
      validateCustom({
        width: Number(width),
        height: Number(height),
        mines: Number(mines),
      }),
    [width, height, mines],
  )

  const liveMax = useMemo(() => {
    const w = Number(width)
    const h = Number(height)
    if (!Number.isInteger(w) || !Number.isInteger(h)) return null
    if (w < LIMITS.minWidth || w > LIMITS.maxWidth || h < LIMITS.minHeight || h > LIMITS.maxHeight)
      return null
    return maxMinesFor(w, h)
  }, [width, height])

  const showErrors = attempted
  const submit = () => {
    setAttempted(true)
    if (result.ok && result.config) onSubmit(result.config)
  }

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-abyss/70 p-4 backdrop-blur-sm"
      onClick={onClose}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="panel w-full max-w-sm p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 id={titleId} className="font-display text-lg font-extrabold text-ink">
            커스텀 필드
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="rounded-lg p-1 text-ink-dim transition-colors hover:bg-panel hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-scan"
          >
            <X size={18} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field
            id="custom-width"
            label="가로"
            hint={`${LIMITS.minWidth}–${LIMITS.maxWidth}`}
            value={width}
            error={showErrors ? result.errors.width : undefined}
            onChange={setWidth}
          />
          <Field
            id="custom-height"
            label="세로"
            hint={`${LIMITS.minHeight}–${LIMITS.maxHeight}`}
            value={height}
            error={showErrors ? result.errors.height : undefined}
            onChange={setHeight}
          />
        </div>

        <div className="mt-3">
          <Field
            id="custom-mines"
            label="지뢰 수"
            hint={liveMax != null ? `${LIMITS.minMines}–${liveMax}` : '가로·세로를 먼저 입력'}
            value={mines}
            error={showErrors ? result.errors.mines : undefined}
            onChange={setMines}
          />
        </div>

        <div className="mt-5 flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="ghost-btn flex-1 rounded-xl py-2.5 font-display text-sm font-bold hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-scan"
          >
            취소
          </button>
          <button
            type="button"
            onClick={submit}
            disabled={showErrors && !result.ok}
            className={clsx(
              'flex-1 rounded-xl py-2.5 font-display text-sm font-extrabold transition-all',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-scan focus-visible:ring-offset-2 focus-visible:ring-offset-panel',
              'tab-active hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40',
            )}
          >
            배치
          </button>
        </div>
      </div>
    </div>
  )
}
