import { neighbors } from './board'
import type { Board, Cell, GameConfig } from './types'
import type { Rng } from './board'

/** Small deterministic LCG so mine-placement tests are reproducible. */
export function makeRng(seed: number): Rng {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 0x100000000
  }
}

/**
 * Build a board from an ASCII layout for reveal/chord tests.
 * `*` = mine, anything else = empty. Adjacency is computed automatically.
 * Rows must all be the same length.
 */
export function boardFromLayout(rows: string[]): Board {
  const height = rows.length
  const width = rows[0]?.length ?? 0
  const mineAt: boolean[] = []
  for (const row of rows) {
    if (row.length !== width) throw new Error('ragged layout')
    for (const ch of row) mineAt.push(ch === '*')
  }

  const cells: Cell[] = mineAt.map((mine, i) => {
    let adjacent = 0
    for (const n of neighbors(i, width, height)) if (mineAt[n]) adjacent++
    return { mine, adjacent, revealed: false, mark: 'none' }
  })

  const mines = mineAt.filter(Boolean).length
  return { width, height, mines, cells }
}

export function configOf(width: number, height: number, mines: number): GameConfig {
  return { width, height, mines, source: 'custom' }
}

export function revealedIndices(board: Board): number[] {
  const out: number[] = []
  board.cells.forEach((c, i) => {
    if (c.revealed) out.push(i)
  })
  return out
}
