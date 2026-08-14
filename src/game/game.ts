import { coords, createBoard, placeMines } from './board'
import { chord, openCell, type RevealResult } from './reveal'
import type { Board, Cell, GameConfig, GameState } from './types'

export function totalSafeCells(config: GameConfig): number {
  return config.width * config.height - config.mines
}

/** Remaining-mine counter shown in the HUD (may go negative — by design). */
export function remainingMines(state: GameState): number {
  return state.config.mines - state.flags
}

export function createGame(config: GameConfig, allowQuestions: boolean): GameState {
  return {
    status: 'idle',
    config,
    board: createBoard(config),
    seeded: false,
    flags: 0,
    safeRevealed: 0,
    allowQuestions,
    pulse: null,
    justEnded: false,
    startedAt: null,
    endedAt: null,
  }
}

/** Whole-second elapsed time between the first input and the game ending. */
export function elapsedSeconds(state: GameState): number {
  if (state.startedAt == null || state.endedAt == null) return 0
  return Math.floor((state.endedAt - state.startedAt) / 1000)
}

/** Annotate every cell for the loss screen (stepped / unstepped / wrong flag). */
function annotateLoss(board: Board, detonated: number): Board {
  const origin = coords(detonated, board.width)
  const cells = board.cells.map((cell, i): Cell => {
    if (cell.mine) {
      // A correctly flagged mine stays a flag — it reads as "you got this one".
      if (cell.mark === 'flag') return cell
      const c = coords(i, board.width)
      const blastOrder = Math.max(Math.abs(c.x - origin.x), Math.abs(c.y - origin.y))
      return {
        ...cell,
        revealed: true,
        mark: 'none',
        loss: cell.revealed ? 'detonated' : 'mine',
        blastOrder,
      }
    }
    if (cell.mark === 'flag') return { ...cell, loss: 'wrong-flag' }
    return cell
  })
  return { ...board, cells }
}

/** Plant flags on every remaining mine when the board is cleared. */
function flagAllMines(board: Board): Board {
  const cells = board.cells.map((cell): Cell =>
    cell.mine && cell.mark !== 'flag' ? { ...cell, mark: 'flag' } : cell,
  )
  return { ...board, cells }
}

function commitReveal(
  prev: GameState,
  result: RevealResult,
  origin: number,
  seeded: boolean,
  at: number,
): GameState {
  const { board, opened, hitMine } = result
  const pulse =
    opened.length > 0
      ? { origin, size: opened.length, id: (prev.pulse?.id ?? 0) + 1 }
      : prev.pulse
  const startedAt = prev.startedAt ?? at

  if (hitMine) {
    return {
      ...prev,
      board: annotateLoss(board, origin),
      seeded,
      status: 'lost',
      pulse,
      justEnded: true,
      startedAt,
      endedAt: at,
    }
  }

  const safeRevealed = prev.safeRevealed + opened.length
  if (safeRevealed >= totalSafeCells(prev.config)) {
    return {
      ...prev,
      board: flagAllMines(board),
      seeded,
      status: 'won',
      flags: prev.config.mines,
      safeRevealed,
      pulse,
      justEnded: true,
      startedAt,
      endedAt: at,
    }
  }

  return {
    ...prev,
    board,
    seeded,
    status: 'playing',
    safeRevealed,
    pulse,
    justEnded: false,
    startedAt,
    endedAt: null,
  }
}

export function reveal(state: GameState, index: number, at = 0): GameState {
  if (state.status === 'won' || state.status === 'lost') return state
  const cell = state.board.cells[index]
  if (!cell || cell.revealed || cell.mark === 'flag') return state

  // First click seeds the board so it — and its 3×3 pocket — are always safe.
  let board = state.board
  let seeded = state.seeded
  if (!seeded) {
    board = placeMines(board, index)
    seeded = true
  }

  return commitReveal(state, openCell(board, index), index, seeded, at)
}

export function chordAt(state: GameState, index: number, at = 0): GameState {
  if (state.status !== 'playing' || !state.seeded) return state
  const result = chord(state.board, index)
  if (result.opened.length === 0) return state
  return commitReveal(state, result, index, true, at)
}

export function toggleFlag(state: GameState, index: number, at = 0): GameState {
  if (state.status === 'won' || state.status === 'lost') return state
  const cell = state.board.cells[index]
  if (!cell || cell.revealed) return state

  let mark: Cell['mark']
  let flagsDelta: number
  if (cell.mark === 'none') {
    mark = 'flag'
    flagsDelta = 1
  } else if (cell.mark === 'flag') {
    mark = state.allowQuestions ? 'question' : 'none'
    flagsDelta = -1
  } else {
    mark = 'none'
    flagsDelta = 0
  }

  const cells = state.board.cells.slice()
  cells[index] = { ...cell, mark }
  return {
    ...state,
    board: { ...state.board, cells },
    flags: state.flags + flagsDelta,
    // Any first input — including a flag — starts the clock.
    status: state.status === 'idle' ? 'playing' : state.status,
    startedAt: state.startedAt ?? (state.status === 'idle' ? at : state.startedAt),
    justEnded: false,
  }
}

export function setAllowQuestions(state: GameState, allow: boolean): GameState {
  if (allow) return { ...state, allowQuestions: true }
  // Turning the setting off clears any lingering question marks.
  const cells = state.board.cells.map((c): Cell =>
    c.mark === 'question' ? { ...c, mark: 'none' } : c,
  )
  return { ...state, allowQuestions: false, board: { ...state.board, cells } }
}

export type GameAction =
  | { type: 'reveal'; index: number; at?: number }
  | { type: 'flag'; index: number; at?: number }
  | { type: 'chord'; index: number; at?: number }
  | { type: 'restart' }
  | { type: 'newGame'; config: GameConfig }
  | { type: 'setQuestions'; allow: boolean }

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'reveal':
      return reveal(state, action.index, action.at)
    case 'flag':
      return toggleFlag(state, action.index, action.at)
    case 'chord':
      return chordAt(state, action.index, action.at)
    case 'restart':
      return createGame(state.config, state.allowQuestions)
    case 'newGame':
      return createGame(action.config, state.allowQuestions)
    case 'setQuestions':
      return setAllowQuestions(state, action.allow)
  }
}
