import { useCallback, useEffect, useReducer, useRef } from 'react'
import { createGame, elapsedSeconds, gameReducer, remainingMines } from '../game/game'
import type { GameConfig } from '../game/types'
import { SETTINGS_KEY } from '../constants'
import { useBestTimes } from './useBestTimes'

function loadQuestions(): boolean {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY)
    if (!raw) return false
    const parsed: unknown = JSON.parse(raw)
    return Boolean(
      parsed && typeof parsed === 'object' && (parsed as Record<string, unknown>).allowQuestions,
    )
  } catch {
    return false
  }
}

function saveQuestions(value: boolean): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ allowQuestions: value }))
  } catch {
    /* non-critical */
  }
}

export interface Outcome {
  readonly status: 'won' | 'lost'
  readonly seconds: number
  readonly isRecord: boolean
}

const now = () => performance.now()

export function useGame(initialConfig: GameConfig) {
  const [state, dispatch] = useReducer(gameReducer, initialConfig, (cfg) =>
    createGame(cfg, loadQuestions()),
  )
  const { times, flash, record, resetFlash } = useBestTimes()

  // Persist a win exactly once per game. Refs (not state) keep this out of the
  // render/effect setState path; `record` writes to localStorage, an external
  // system, which is the sanctioned use for an effect.
  const gameSeq = useRef(0)
  const recordedSeq = useRef(-1)

  useEffect(() => {
    if (state.status !== 'won') return
    if (recordedSeq.current === gameSeq.current) return
    recordedSeq.current = gameSeq.current
    record(state.config.source, elapsedSeconds(state))
  }, [state, record])

  const reveal = useCallback((index: number) => dispatch({ type: 'reveal', index, at: now() }), [])
  const flag = useCallback((index: number) => dispatch({ type: 'flag', index, at: now() }), [])
  const chord = useCallback((index: number) => dispatch({ type: 'chord', index, at: now() }), [])

  const restart = useCallback(() => {
    gameSeq.current += 1
    resetFlash()
    dispatch({ type: 'restart' })
  }, [resetFlash])

  const newGame = useCallback(
    (config: GameConfig) => {
      gameSeq.current += 1
      resetFlash()
      dispatch({ type: 'newGame', config })
    },
    [resetFlash],
  )

  const setQuestions = useCallback((allow: boolean) => {
    saveQuestions(allow)
    dispatch({ type: 'setQuestions', allow })
  }, [])

  const finished = state.status === 'won' || state.status === 'lost'
  const seconds = elapsedSeconds(state)
  const isRecord =
    state.status === 'won' &&
    flash != null &&
    flash.source === state.config.source &&
    flash.seconds === seconds
  const outcome: Outcome | null = finished
    ? { status: state.status, seconds, isRecord }
    : null

  return {
    state,
    remaining: remainingMines(state),
    startedAt: state.startedAt,
    outcome,
    bestTimes: times,
    actions: { reveal, flag, chord, restart, newGame, setQuestions },
  }
}
