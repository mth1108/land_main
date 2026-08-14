// Pure, React-free domain types for the minesweeper core.
// The board is a flat, immutable array indexed by `y * width + x`.

export type CellMark = 'none' | 'flag' | 'question'

/**
 * Post-loss annotation for how a cell should be surfaced when the game ends.
 * - 'detonated'  : the mine the player actually opened
 * - 'mine'       : an un-flagged mine revealed after the blast
 * - 'wrong-flag' : a flag placed on a cell that was not a mine
 */
export type LossReveal = 'detonated' | 'mine' | 'wrong-flag'

export interface Cell {
  readonly mine: boolean
  /** Number of neighbouring mines, 0–8. */
  readonly adjacent: number
  readonly revealed: boolean
  readonly mark: CellMark
  /** Set only when the game is lost, to drive the reveal styling/animation. */
  readonly loss?: LossReveal
  /** Chebyshev distance from the detonation, for staggered blast animation. */
  readonly blastOrder?: number
}

export interface Board {
  readonly width: number
  readonly height: number
  readonly mines: number
  readonly cells: readonly Cell[]
}

export type GameStatus = 'idle' | 'playing' | 'won' | 'lost'

export type PresetId = 'beginner' | 'intermediate' | 'expert'
export type ConfigSource = PresetId | 'custom'

export interface GameConfig {
  readonly width: number
  readonly height: number
  readonly mines: number
  readonly source: ConfigSource
}

/**
 * A transient marker describing the most recent reveal, consumed by the UI to
 * spawn a single shockwave overlay. It lives in game state (not per-cell) so a
 * one-cell open never forces the whole board to re-render.
 */
export interface RevealPulse {
  readonly origin: number
  /** How many cells opened in this action — scales the shockwave. */
  readonly size: number
  /** Monotonic id so identical origins still re-trigger the animation. */
  readonly id: number
}

export interface GameState {
  readonly status: GameStatus
  readonly config: GameConfig
  readonly board: Board
  /** True once mines have been placed (i.e. after the first reveal). */
  readonly seeded: boolean
  readonly flags: number
  /** Count of revealed non-mine cells, for O(1) win detection. */
  readonly safeRevealed: number
  readonly allowQuestions: boolean
  readonly pulse: RevealPulse | null
  /** True when the win/loss just occurred this transition — for one-shot FX. */
  readonly justEnded: boolean
  /**
   * Wall-clock anchors (from `performance.now()`, passed in via the action).
   * Kept in state so elapsed time is pure and testable rather than living in a
   * timer effect. `startedAt` is set by the first input; `endedAt` by win/loss.
   */
  readonly startedAt: number | null
  readonly endedAt: number | null
}
