import { neighbors } from './board'
import type { Board, Cell } from './types'

export interface RevealResult {
  readonly board: Board
  /** Indices newly revealed by this action (never double-counted). */
  readonly opened: number[]
  /** True if the action uncovered at least one mine. */
  readonly hitMine: boolean
}

const NOOP = (board: Board): RevealResult => ({ board, opened: [], hitMine: false })

/**
 * Open a single cell. If it is empty (0 adjacent) the reveal floods outward to
 * the connected empty region and its numbered border, classic-style. Flags
 * block the flood; question marks do not. Returns a new board.
 */
export function openCell(board: Board, index: number): RevealResult {
  const target = board.cells[index]
  if (!target || target.revealed || target.mark === 'flag') return NOOP(board)

  const cells = board.cells.slice()
  const opened: number[] = []

  if (target.mine) {
    cells[index] = { ...target, revealed: true, mark: 'none' }
    return { board: { ...board, cells }, opened: [index], hitMine: true }
  }

  const stack: number[] = [index]
  while (stack.length > 0) {
    const cur = stack.pop() as number
    const cell = cells[cur] as Cell
    if (cell.revealed || cell.mark === 'flag') continue
    cells[cur] = { ...cell, revealed: true, mark: 'none' }
    opened.push(cur)
    if (cell.adjacent === 0) {
      for (const n of neighbors(cur, board.width, board.height)) {
        const nc = cells[n] as Cell
        if (!nc.revealed && nc.mark !== 'flag') stack.push(n)
      }
    }
  }

  return { board: { ...board, cells }, opened, hitMine: false }
}

/**
 * Chording: on a revealed number whose adjacent flag count equals its value,
 * open every remaining (non-flagged) neighbour at once. A wrongly placed flag
 * therefore detonates a mine — exactly the risk that makes chording fast.
 */
export function chord(board: Board, index: number): RevealResult {
  const cell = board.cells[index]
  if (!cell || !cell.revealed || cell.mine || cell.adjacent === 0) return NOOP(board)

  const nb = neighbors(index, board.width, board.height)
  let flags = 0
  for (const n of nb) {
    if ((board.cells[n] as Cell).mark === 'flag') flags++
  }
  if (flags !== cell.adjacent) return NOOP(board)

  let current = board
  const opened: number[] = []
  let hitMine = false
  for (const n of nb) {
    const nc = current.cells[n] as Cell
    if (nc.revealed || nc.mark === 'flag') continue
    const res = openCell(current, n)
    current = res.board
    for (const o of res.opened) opened.push(o)
    if (res.hitMine) hitMine = true
  }

  return { board: current, opened, hitMine }
}
