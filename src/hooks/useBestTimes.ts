import { useCallback, useRef, useState } from 'react'
import { BEST_TIMES_KEY } from '../constants'
import { PRESETS } from '../game/difficulty'
import type { ConfigSource, PresetId } from '../game/types'

export type BestTimes = Partial<Record<PresetId, number>>

function isPreset(source: ConfigSource): source is PresetId {
  return source in PRESETS
}

function load(): BestTimes {
  try {
    const raw = localStorage.getItem(BEST_TIMES_KEY)
    if (!raw) return {}
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return {}
    const out: BestTimes = {}
    for (const id of Object.keys(PRESETS) as PresetId[]) {
      const value = (parsed as Record<string, unknown>)[id]
      if (typeof value === 'number' && Number.isFinite(value)) out[id] = value
    }
    return out
  } catch {
    return {}
  }
}

function save(times: BestTimes): void {
  try {
    localStorage.setItem(BEST_TIMES_KEY, JSON.stringify(times))
  } catch {
    /* storage unavailable (private mode) — best times are non-critical */
  }
}

export interface RecordOutcome {
  readonly isRecord: boolean
  readonly best: number | undefined
}

/** The most recent record broken, so the UI can flash a "new record" badge
 *  without threading it back through an effect. Cleared per game. */
export interface RecordFlash {
  readonly source: PresetId
  readonly seconds: number
}

/** Per-difficulty best times, persisted to localStorage. Only the three fixed
 *  presets are tracked; custom boards are ephemeral. */
export function useBestTimes() {
  const [times, setTimes] = useState<BestTimes>(load)
  const [flash, setFlash] = useState<RecordFlash | null>(null)
  // Mirror in a ref so `record` can decide synchronously without stale reads
  // (and stay idempotent under React 19 StrictMode double-invocation).
  const ref = useRef(times)

  const record = useCallback((source: ConfigSource, seconds: number): RecordOutcome => {
    if (!isPreset(source)) return { isRecord: false, best: undefined }
    const current = ref.current[source]
    if (current === undefined || seconds < current) {
      const next: BestTimes = { ...ref.current, [source]: seconds }
      ref.current = next
      setTimes(next)
      setFlash({ source, seconds })
      save(next)
      return { isRecord: true, best: seconds }
    }
    return { isRecord: false, best: current }
  }, [])

  const resetFlash = useCallback(() => setFlash(null), [])

  return { times, flash, record, resetFlash }
}
