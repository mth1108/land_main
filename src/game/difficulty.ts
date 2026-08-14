import type { GameConfig, PresetId } from './types'

export interface Preset {
  readonly id: PresetId
  readonly label: string
  readonly width: number
  readonly height: number
  readonly mines: number
}

export const PRESETS: Record<PresetId, Preset> = {
  beginner: { id: 'beginner', label: '초급', width: 9, height: 9, mines: 10 },
  intermediate: { id: 'intermediate', label: '중급', width: 16, height: 16, mines: 40 },
  expert: { id: 'expert', label: '고급', width: 30, height: 16, mines: 99 },
}

export const PRESET_ORDER: readonly PresetId[] = ['beginner', 'intermediate', 'expert']

// Bounds for custom boards. The first click clears a 3×3 pocket, so the mine
// count is capped at cells - 9 to guarantee that pocket is always placeable.
export const LIMITS = {
  minWidth: 5,
  maxWidth: 40,
  minHeight: 5,
  maxHeight: 40,
  minMines: 1,
  /** Cells reserved around the first click (the cell itself + 8 neighbours). */
  safePocket: 9,
} as const

export function presetConfig(id: PresetId): GameConfig {
  const p = PRESETS[id]
  return { width: p.width, height: p.height, mines: p.mines, source: id }
}

/** Largest mine count that still leaves a guaranteed 3×3 first-click pocket. */
export function maxMinesFor(width: number, height: number): number {
  return Math.max(LIMITS.minMines, width * height - LIMITS.safePocket)
}

export interface CustomInput {
  readonly width: number
  readonly height: number
  readonly mines: number
}

export type ValidationField = 'width' | 'height' | 'mines'

export interface ValidationResult {
  readonly ok: boolean
  readonly config: GameConfig | null
  readonly errors: Partial<Record<ValidationField, string>>
}

function isInt(n: number): boolean {
  return Number.isInteger(n)
}

/**
 * Validate a custom board request. Returns per-field error messages and, when
 * everything is in range, the normalised {@link GameConfig}.
 */
export function validateCustom(input: CustomInput): ValidationResult {
  const errors: Partial<Record<ValidationField, string>> = {}
  const { width, height, mines } = input

  if (!isInt(width) || width < LIMITS.minWidth || width > LIMITS.maxWidth) {
    errors.width = `가로는 ${LIMITS.minWidth}–${LIMITS.maxWidth} 사이의 정수`
  }
  if (!isInt(height) || height < LIMITS.minHeight || height > LIMITS.maxHeight) {
    errors.height = `세로는 ${LIMITS.minHeight}–${LIMITS.maxHeight} 사이의 정수`
  }

  // Only validate the mine bound once the dimensions are themselves valid.
  if (!errors.width && !errors.height) {
    const max = maxMinesFor(width, height)
    if (!isInt(mines) || mines < LIMITS.minMines || mines > max) {
      errors.mines = `지뢰는 ${LIMITS.minMines}–${max} 사이의 정수`
    }
  } else if (!isInt(mines) || mines < LIMITS.minMines) {
    errors.mines = `지뢰는 ${LIMITS.minMines} 이상의 정수`
  }

  const ok = Object.keys(errors).length === 0
  return {
    ok,
    config: ok ? { width, height, mines, source: 'custom' } : null,
    errors,
  }
}
