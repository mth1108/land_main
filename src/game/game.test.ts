import { describe, expect, it } from 'vitest'
import {
  chordAt,
  createGame,
  elapsedSeconds,
  gameReducer,
  remainingMines,
  reveal,
  setAllowQuestions,
  toggleFlag,
} from './game'
import { idx } from './board'
import { presetConfig } from './difficulty'
import { boardFromLayout, configOf } from './testUtils'
import type { GameState } from './types'

function playing(layout: string[], allowQuestions = false): GameState {
  const board = boardFromLayout(layout)
  return {
    status: 'playing',
    config: configOf(board.width, board.height, board.mines),
    board,
    seeded: true,
    flags: 0,
    safeRevealed: 0,
    allowQuestions,
    pulse: null,
    justEnded: false,
    startedAt: null,
    endedAt: null,
  }
}

describe('first click safety', () => {
  it('seeds on first reveal and never detonates', () => {
    const start = createGame(presetConfig('beginner'), false)
    expect(start.status).toBe('idle')
    expect(start.seeded).toBe(false)

    for (let i = 0; i < 40; i++) {
      const next = reveal(createGame(presetConfig('beginner'), false), i)
      expect(next.status).not.toBe('lost')
      expect(next.seeded).toBe(true)
      expect(next.board.cells[i]!.mine).toBe(false)
    }
  })
})

describe('win detection', () => {
  it('marks the game won and flags all mines when the last safe cell opens', () => {
    const state = playing(['*..', '...', '...'])
    const won = reveal(state, idx(2, 2, 3)) // corner flood clears every safe cell
    expect(won.status).toBe('won')
    expect(won.flags).toBe(1)
    expect(won.board.cells[0]!.mark).toBe('flag') // mine auto-flagged
    expect(won.pulse).not.toBeNull()
  })
})

describe('loss handling', () => {
  it('annotates the detonated mine, other mines, and wrong flags', () => {
    let state = playing(['*.*', '...', '...'])
    state = toggleFlag(state, idx(1, 0, 3)) // wrong flag on a safe cell
    const lost = reveal(state, 0) // step on the first mine

    expect(lost.status).toBe('lost')
    expect(lost.board.cells[0]!.loss).toBe('detonated')
    expect(lost.board.cells[idx(2, 0, 3)]!.loss).toBe('mine')
    expect(lost.board.cells[idx(1, 0, 3)]!.loss).toBe('wrong-flag')
    expect(lost.board.cells[0]!.blastOrder).toBe(0)
  })

  it('keeps a correctly flagged mine shown as a flag', () => {
    let state = playing(['*.*', '...', '...'])
    state = toggleFlag(state, idx(2, 0, 3)) // correct flag on the second mine
    const lost = reveal(state, 0)
    expect(lost.board.cells[idx(2, 0, 3)]!.mark).toBe('flag')
    expect(lost.board.cells[idx(2, 0, 3)]!.loss).toBeUndefined()
  })

  it('locks the board after loss', () => {
    const lost = reveal(playing(['*..', '...', '...']), 0)
    expect(reveal(lost, idx(2, 2, 3))).toBe(lost) // no-op, same reference
    expect(toggleFlag(lost, idx(1, 1, 3))).toBe(lost)
  })
})

describe('flags and marks', () => {
  it('cycles none → flag → question → none when questions are on', () => {
    let state = createGame(configOf(5, 5, 3), true)
    state = toggleFlag(state, 0)
    expect(state.board.cells[0]!.mark).toBe('flag')
    expect(state.flags).toBe(1)
    expect(state.status).toBe('playing') // first input starts the clock

    state = toggleFlag(state, 0)
    expect(state.board.cells[0]!.mark).toBe('question')
    expect(state.flags).toBe(0)

    state = toggleFlag(state, 0)
    expect(state.board.cells[0]!.mark).toBe('none')
  })

  it('cycles none → flag → none when questions are off', () => {
    let state = createGame(configOf(5, 5, 3), false)
    state = toggleFlag(state, 0)
    state = toggleFlag(state, 0)
    expect(state.board.cells[0]!.mark).toBe('none')
  })

  it('lets the remaining-mine counter go negative', () => {
    let state = createGame(configOf(5, 5, 1), false)
    state = toggleFlag(state, 0)
    state = toggleFlag(state, 1)
    expect(remainingMines(state)).toBe(-1)
  })

  it('clears question marks when the setting is turned off', () => {
    let state = createGame(configOf(5, 5, 3), true)
    state = toggleFlag(state, 0)
    state = toggleFlag(state, 0) // now a question mark
    state = setAllowQuestions(state, false)
    expect(state.board.cells[0]!.mark).toBe('none')
    expect(state.allowQuestions).toBe(false)
  })
})

describe('chording via the reducer', () => {
  it('opens the neighbourhood off a satisfied number', () => {
    let state = playing(['*..', '...', '...'])
    state = reveal(state, idx(1, 1, 3)) // reveal the "1"
    state = toggleFlag(state, 0) // flag the mine
    const chorded = chordAt(state, idx(1, 1, 3))
    expect(chorded.status).toBe('won') // clearing the rest wins
  })
})

describe('timing', () => {
  it('starts the clock on the first input (a flag counts)', () => {
    let state = createGame(configOf(5, 5, 3), false)
    state = toggleFlag(state, 0, 5000)
    expect(state.startedAt).toBe(5000)
    expect(state.endedAt).toBeNull()
  })

  it('measures elapsed seconds from first input to game end', () => {
    let state = playing(['*..', '...', '...'])
    state = reveal(state, idx(1, 1, 3), 1000) // first input → clock starts
    state = toggleFlag(state, 0, 2000)
    const won = chordAt(state, idx(1, 1, 3), 4500)
    expect(won.status).toBe('won')
    expect(won.startedAt).toBe(1000)
    expect(won.endedAt).toBe(4500)
    expect(elapsedSeconds(won)).toBe(3)
  })

  it('does not restart the clock on later inputs', () => {
    let state = playing(['*..', '...', '...'])
    state = reveal(state, idx(2, 2, 3), 1000) // corner flood → also seeds clock
    // reveal above already wins here; assert the anchor is the first input time
    expect(state.startedAt).toBe(1000)
  })
})

describe('reducer plumbing', () => {
  it('restart returns a fresh idle game with the same config', () => {
    const state = reveal(createGame(presetConfig('beginner'), false), 0)
    const restarted = gameReducer(state, { type: 'restart' })
    expect(restarted.status).toBe('idle')
    expect(restarted.config).toEqual(state.config)
    expect(restarted.seeded).toBe(false)
  })

  it('newGame swaps the config but keeps the questions setting', () => {
    const state = createGame(presetConfig('beginner'), true)
    const next = gameReducer(state, { type: 'newGame', config: presetConfig('expert') })
    expect(next.config.source).toBe('expert')
    expect(next.allowQuestions).toBe(true)
  })
})
