import type { Board, Cell, GameConfig } from './types'

/** Deterministic-friendly RNG signature: returns a float in [0, 1). */
export type Rng = () => number

const EMPTY_CELL: Cell = {
  mine: false,
  adjacent: 0,
  revealed: false,
  mark: 'none',
}

export function idx(x: number, y: number, width: number): number {
  return y * width + x
}

export function coords(index: number, width: number): { x: number; y: number } {
  return { x: index % width, y: Math.floor(index / width) }
}

/**
 * Indices of the (up to 8) cells surrounding `index`. Allocation is kept tight
 * because this is called across the whole board during flood fill.
 */
export function neighbors(index: number, width: number, height: number): number[] {
  const x = index % width
  const y = (index - x) / width
  const out: number[] = []
  for (let dy = -1; dy <= 1; dy++) {
    const ny = y + dy
    if (ny < 0 || ny >= height) continue
    for (let dx = -1; dx <= 1; dx++) {
      if (dx === 0 && dy === 0) continue
      const nx = x + dx
      if (nx < 0 || nx >= width) continue
      out.push(ny * width + nx)
    }
  }
  return out
}

/** A pristine, mine-free board — the state shown before the first click. */
export function createBoard(config: GameConfig): Board {
  const count = config.width * config.height
  const cells: Cell[] = new Array(count)
  for (let i = 0; i < count; i++) cells[i] = EMPTY_CELL
  return { width: config.width, height: config.height, mines: config.mines, cells }
}

/** In-place Fisher–Yates over a copy, so callers keep their input intact. */
function shuffled(source: number[], rng: Rng): number[] {
  const arr = source.slice()
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    const tmp = arr[i]!
    arr[i] = arr[j]!
    arr[j] = tmp
  }
  return arr
}

/**
 * Place mines avoiding the first-clicked cell and its 8 neighbours, then fill
 * in adjacency counts. Returns a brand new {@link Board}.
 *
 * If the requested mine count cannot fit while preserving the full 3×3 pocket
 * (only possible for out-of-range custom inputs), the pocket is shrunk to keep
 * at least the clicked cell safe — the clicked cell is never a mine.
 */
export function placeMines(
  board: Board,
  safeIndex: number,
  rng: Rng = Math.random,
): Board {
  const { width, height, mines } = board
  const total = width * height

  const forbidden = new Set<number>([safeIndex, ...neighbors(safeIndex, width, height)])

  const candidates: number[] = []
  for (let i = 0; i < total; i++) {
    if (!forbidden.has(i)) candidates.push(i)
  }

  // Degenerate fallback: not enough room for the full pocket. Give back cells
  // from the pocket (never the clicked cell) until the mines fit.
  if (candidates.length < mines) {
    const pocket = [...forbidden].filter((i) => i !== safeIndex)
    for (const i of pocket) {
      if (candidates.length >= mines) break
      candidates.push(i)
    }
  }

  const mineSet = new Set(shuffled(candidates, rng).slice(0, mines))

  const cells: Cell[] = new Array(total)
  for (let i = 0; i < total; i++) {
    if (mineSet.has(i)) {
      cells[i] = { mine: true, adjacent: 0, revealed: false, mark: 'none' }
    } else {
      let adjacent = 0
      for (const n of neighbors(i, width, height)) {
        if (mineSet.has(n)) adjacent++
      }
      cells[i] = { mine: false, adjacent, revealed: false, mark: 'none' }
    }
  }

  return { width, height, mines, cells }
}
