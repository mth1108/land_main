import { describe, expect, it } from 'vitest'
import { coords, createBoard, idx, neighbors, placeMines } from './board'
import { configOf, makeRng } from './testUtils'

describe('coordinate helpers', () => {
  it('round-trips index <-> coords', () => {
    expect(idx(3, 2, 10)).toBe(23)
    expect(coords(23, 10)).toEqual({ x: 3, y: 2 })
  })

  it('neighbours clip at edges and corners', () => {
    expect(neighbors(0, 3, 3).sort((a, b) => a - b)).toEqual([1, 3, 4])
    expect(neighbors(4, 3, 3).sort((a, b) => a - b)).toEqual([0, 1, 2, 3, 5, 6, 7, 8])
    expect(neighbors(8, 3, 3).sort((a, b) => a - b)).toEqual([4, 5, 7])
  })
})

describe('createBoard', () => {
  it('creates a pristine, mine-free grid', () => {
    const board = createBoard(configOf(9, 9, 10))
    expect(board.cells).toHaveLength(81)
    expect(board.cells.every((c) => !c.mine && !c.revealed && c.mark === 'none')).toBe(true)
  })
})

describe('placeMines', () => {
  it('never places a mine on the first click or its 8 neighbours', () => {
    const width = 16
    const height = 16
    const safe = idx(8, 8, width)
    const pocket = new Set([safe, ...neighbors(safe, width, height)])

    for (let seed = 1; seed <= 50; seed++) {
      const board = placeMines(createBoard(configOf(width, height, 40)), safe, makeRng(seed))
      for (const p of pocket) expect(board.cells[p]!.mine).toBe(false)
      expect(board.cells.filter((c) => c.mine)).toHaveLength(40)
    }
  })

  it('computes adjacency counts consistently with mine positions', () => {
    const width = 12
    const height = 12
    const board = placeMines(createBoard(configOf(width, height, 30)), idx(6, 6, width), makeRng(7))

    board.cells.forEach((cell, i) => {
      if (cell.mine) return
      let expected = 0
      for (const n of neighbors(i, width, height)) if (board.cells[n]!.mine) expected++
      expect(cell.adjacent).toBe(expected)
    })
  })

  it('handles a maximally dense board (mines = cells - pocket)', () => {
    const width = 9
    const height = 9
    const safe = idx(4, 4, width)
    const board = placeMines(createBoard(configOf(width, height, 72)), safe, makeRng(3))
    expect(board.cells.filter((c) => c.mine)).toHaveLength(72)
    // Every non-pocket cell must be a mine at this density.
    const pocket = new Set([safe, ...neighbors(safe, width, height)])
    board.cells.forEach((cell, i) => {
      if (!pocket.has(i)) expect(cell.mine).toBe(true)
    })
  })
})
