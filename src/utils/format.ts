/** Clamp the HUD chronometer to a 3-digit segment tube (max 999s shown). */
export function formatSeconds(seconds: number): string {
  const clamped = Math.min(999, Math.max(0, Math.floor(seconds)))
  return clamped.toString().padStart(3, '0')
}

/** Signed 3-digit mine counter, e.g. 010, 000, -05 (negative is allowed). */
export function formatMineCount(value: number): string {
  const clamped = Math.max(-99, Math.min(999, value))
  if (clamped < 0) return '-' + Math.abs(clamped).toString().padStart(2, '0')
  return clamped.toString().padStart(3, '0')
}

/** Whole-second best time, mm:ss for readability above a minute. */
export function formatBest(seconds: number): string {
  if (seconds < 60) return `${seconds}s`
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}
