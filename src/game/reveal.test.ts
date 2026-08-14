import { describe, expect, it } from 'vitest'
import { chord, openCell } from './reveal'
import { idx } from './board'
import { boardFromLayout, revealedIndices } from './testUtils'
import type { Board, Cell } from './types'

function withMark(board: Board, index: number, mark: Cell['mark']): Board {
  const cells = board.cells.slice()
  cells[index] = { ...cells[index]!, mark }
  return { ...board, cells }
}

describe('openCell — flood fill', () => {
  it('floods the whole safe region from an empty cell', () => {
    const board = boardFromLayout([
      '.....',
      '.....',
      '..*..',
      '.....',
      '.....',
    ])
    const res = openCell(board, idx(0, 0, 5))
    expect(res.hitMine).toBe(false)
    // Every cell except the single mine opens.
    expect(res.opened).toHaveLength(24)
    expect(res.board.cells[idx(2, 2, 5)]!.revealed).toBe(false)
  })

  it('opening a numbered cell reveals only that cell', () => {
    const board = boardFromLayout(['*.', '..'])
    const res = openCell(board, 3)
    expect(res.opened).toEqual([3])
    expect(res.board.cells[3]!.adjacent).toBe(1)
  })

  it('a flag blocks the flood from crossing it', () => {
    const board = withMark(
      boardFromLayout([
        '......',
        '......',
        '*.....',
      ]),
      idx(1, 2, 6), // flag next to the mine, walling off nothing critical
      'flag',
    )
    const res = openCell(board, idx(5, 0, 6))
    expect(res.board.cells[idx(1, 2, 6)]!.revealed).toBe(false)
    expect(res.board.cells[idx(1, 2, 6)]!.mark).toBe('flag')
  })

  it('is a no-op on already-revealed or flagged cells', () => {
    const board = boardFromLayout(['*.', '..'])
    expect(openCell(withMark(board, 3, 'flag'), 3).opened).toHaveLength(0)
    const opened = openCell(board, 3).board
    expect(openCell(opened, 3).opened).toHaveLength(0)
  })

  it('opening a mine directly reports a hit', () => {
    const board = boardFromLayout(['*.', '..'])
    const res = openCell(board, 0)
    expect(res.hitMine).toBe(true)
    expect(res.board.cells[0]!.revealed).toBe(true)
  })
})

describe('chord', () => {
  const layout = ['*..', '...', '...']

  it('opens the neighbourhood when flags satisfy the number', () => {
    let board = boardFromLayout(layout)
    board = openCell(board, idx(1, 1, 3)).board // reveal the center "1"
    board = withMark(board, 0, 'flag') // flag the real mine
    const res = chord(board, idx(1, 1, 3))
    expect(res.hitMine).toBe(false)
    // Everything except the mine and the already-open center opens.
    expect(revealedIndices(res.board)).toHaveLength(8)
  })

  it('does nothing when the flag count is wrong', () => {
    let board = boardFromLayout(layout)
    board = openCell(board, idx(1, 1, 3)).board
    const res = chord(board, idx(1, 1, 3)) // zero flags, needs one
    expect(res.opened).toHaveLength(0)
  })

  it('detonates when a flag is placed on the wrong cell', () => {
    let board = boardFromLayout(layout)
    board = openCell(board, idx(1, 1, 3)).board
    board = withMark(board, 1, 'flag') // wrong flag: satisfies the count, hides nothing
    const res = chord(board, idx(1, 1, 3))
    expect(res.hitMine).toBe(true)
    expect(res.board.cells[0]!.revealed).toBe(true) // the mine got opened
  })

  it('ignores chording on unrevealed or zero cells', () => {
    const board = boardFromLayout(layout)
    expect(chord(board, idx(1, 1, 3)).opened).toHaveLength(0) // not revealed yet
    const opened = openCell(board, idx(2, 2, 3)).board // corner "0" floods
    expect(chord(opened, idx(2, 2, 3)).opened).toHaveLength(0) // zero cell
  })
})
