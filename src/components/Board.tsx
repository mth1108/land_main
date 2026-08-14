import { useCallback, useMemo, useRef, useState } from 'react'
import { neighbors } from '../game/board'
import type { Board as BoardData, GameStatus, RevealPulse } from '../game/types'
import { LONG_PRESS_MOVE_TOLERANCE, LONG_PRESS_MS } from '../constants'
import { cellLabel } from '../utils/cellLabel'
import { Cell } from './Cell'

const BOARD_PADDING = 10
const CELL_GAP = 3

export interface BoardProps {
  readonly board: BoardData
  readonly status: GameStatus
  readonly pulse: RevealPulse | null
  readonly cellSize: number
  readonly reducedMotion: boolean
  readonly onReveal: (index: number) => void
  readonly onFlag: (index: number) => void
  readonly onChord: (index: number) => void
}

function indexFromEvent(
  e: React.PointerEvent | React.MouseEvent | React.FocusEvent,
  grid: HTMLElement | null,
): number | null {
  const el = (e.target as HTMLElement).closest('[data-index]') as HTMLElement | null
  if (!el || !grid?.contains(el)) return null
  const n = Number(el.dataset.index)
  return Number.isInteger(n) ? n : null
}

export function Board({
  board,
  status,
  pulse,
  cellSize,
  reducedMotion,
  onReveal,
  onFlag,
  onChord,
}: BoardProps) {
  const { width, height, cells } = board
  const gridRef = useRef<HTMLDivElement>(null)

  const [focusedIndex, setFocusedIndex] = useState(0)
  const [armedIndex, setArmedIndex] = useState<number | null>(null)
  const [pressingIndex, setPressingIndex] = useState<number | null>(null)

  // Pointer bookkeeping (refs — no re-render).
  const leftDownIndexRef = useRef<number | null>(null)
  const rightDownIndexRef = useRef<number | null>(null)
  const chordActiveRef = useRef(false)
  const armedRef = useRef<number | null>(null)
  const longPressTimerRef = useRef<number | null>(null)
  const longPressFiredRef = useRef(false)
  const pressPosRef = useRef<{ x: number; y: number; index: number } | null>(null)

  const locked = status === 'won' || status === 'lost'
  // Clamp during render so a difficulty change can never leave focus out of range.
  const focused = Math.min(focusedIndex, width * height - 1)

  const isArmable = useCallback(
    (index: number): boolean => {
      const c = cells[index]
      return !!c && c.revealed && !c.mine && c.adjacent > 0
    },
    [cells],
  )

  const clearChord = useCallback(() => {
    chordActiveRef.current = false
    armedRef.current = null
    setArmedIndex(null)
  }, [])

  const armChord = useCallback(
    (index: number) => {
      chordActiveRef.current = true
      // Cancel any pending single-button action so a chord never also
      // reveals or flags — this is what prevents right-first misfires.
      leftDownIndexRef.current = null
      rightDownIndexRef.current = null
      if (isArmable(index)) {
        armedRef.current = index
        setArmedIndex(index)
      } else {
        armedRef.current = null
        setArmedIndex(null)
      }
    },
    [isArmable],
  )

  const cancelLongPress = useCallback(() => {
    if (longPressTimerRef.current != null) {
      window.clearTimeout(longPressTimerRef.current)
      longPressTimerRef.current = null
    }
    pressPosRef.current = null
    setPressingIndex(null)
  }, [])

  const beginLongPress = useCallback(
    (index: number, e: React.PointerEvent) => {
      cancelLongPress()
      pressPosRef.current = { x: e.clientX, y: e.clientY, index }
      longPressFiredRef.current = false
      setPressingIndex(index)
      longPressTimerRef.current = window.setTimeout(() => {
        longPressFiredRef.current = true
        setPressingIndex(null)
        pressPosRef.current = null
        onFlag(index)
        navigator.vibrate?.(12)
      }, LONG_PRESS_MS)
    },
    [cancelLongPress, onFlag],
  )

  const onPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (locked) return
      const index = indexFromEvent(e, gridRef.current)
      if (index == null) return

      if (e.pointerType === 'mouse') {
        if (e.button === 1) {
          // middle button → chord
          e.preventDefault()
          armChord(index)
        } else if (e.button === 2) {
          // right: chord if left already held, else arm a flag for release
          if (e.buttons & 1) armChord(index)
          else rightDownIndexRef.current = index
        } else if (e.button === 0) {
          // left: chord if right already held, else arm a reveal for release
          if (e.buttons & 2) armChord(index)
          else leftDownIndexRef.current = index
        }
      } else {
        beginLongPress(index, e)
      }
    },
    [locked, armChord, beginLongPress],
  )

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerType === 'mouse') {
        if (!chordActiveRef.current) return
        const index = indexFromEvent(e, gridRef.current)
        const next = index != null && isArmable(index) ? index : null
        if (next !== armedRef.current) {
          armedRef.current = next
          setArmedIndex(next)
        }
      } else if (pressPosRef.current) {
        const p = pressPosRef.current
        if (Math.hypot(e.clientX - p.x, e.clientY - p.y) > LONG_PRESS_MOVE_TOLERANCE) {
          cancelLongPress()
        }
      }
    },
    [isArmable, cancelLongPress],
  )

  const onPointerUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (locked) return
      const index = indexFromEvent(e, gridRef.current)

      if (e.pointerType === 'mouse') {
        if (chordActiveRef.current) {
          const target = armedRef.current
          if (target != null && index === target) onChord(target)
          leftDownIndexRef.current = null
          rightDownIndexRef.current = null
          clearChord()
          return
        }
        if (e.button === 0 && leftDownIndexRef.current != null) {
          if (index === leftDownIndexRef.current) onReveal(index)
          leftDownIndexRef.current = null
        } else if (e.button === 2 && rightDownIndexRef.current != null) {
          if (index === rightDownIndexRef.current) onFlag(index)
          rightDownIndexRef.current = null
        }
      } else {
        const fired = longPressFiredRef.current
        const start = pressPosRef.current
        cancelLongPress()
        if (!fired && start && start.index === index) onReveal(index)
      }
    },
    [locked, onChord, onReveal, onFlag, clearChord, cancelLongPress],
  )

  const onPointerLeave = useCallback(() => {
    cancelLongPress()
    if (chordActiveRef.current) clearChord()
    leftDownIndexRef.current = null
    rightDownIndexRef.current = null
  }, [cancelLongPress, clearChord])

  const focusCell = useCallback((index: number) => {
    gridRef.current?.querySelector<HTMLElement>(`[data-index="${index}"]`)?.focus()
  }, [])

  const onKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      const x = focused % width
      const y = Math.floor(focused / width)

      const move = (n: number) => {
        e.preventDefault()
        if (n !== focused) {
          setFocusedIndex(n)
          focusCell(n)
        }
      }

      switch (e.key) {
        case 'ArrowRight':
          return move(y * width + Math.min(width - 1, x + 1))
        case 'ArrowLeft':
          return move(y * width + Math.max(0, x - 1))
        case 'ArrowDown':
          return move(Math.min(height - 1, y + 1) * width + x)
        case 'ArrowUp':
          return move(Math.max(0, y - 1) * width + x)
        case 'Home':
          return move(y * width)
        case 'End':
          return move(y * width + (width - 1))
        case 'PageUp':
          return move(x)
        case 'PageDown':
          return move((height - 1) * width + x)
        case 'Enter':
        case ' ': {
          e.preventDefault()
          if (locked) return
          const cell = cells[focused]
          if (cell?.revealed && !cell.mine && cell.adjacent > 0) onChord(focused)
          else onReveal(focused)
          return
        }
        // 'f'/'F' plus 'ㄹ' — the same physical key on a Korean 2-set layout.
        case 'f':
        case 'F':
        case 'ㄹ':
          e.preventDefault()
          if (!locked) onFlag(focused)
          return
        default:
      }
    },
    [focused, width, height, cells, locked, onReveal, onFlag, onChord, focusCell],
  )

  const onFocusCapture = useCallback(
    (e: React.FocusEvent<HTMLDivElement>) => {
      const index = indexFromEvent(e, gridRef.current)
      if (index != null && index !== focused) setFocusedIndex(index)
    },
    [focused],
  )

  const armedSet = useMemo(() => {
    if (armedIndex == null) return null
    const set = new Set<number>()
    for (const n of neighbors(armedIndex, width, height)) {
      const c = cells[n]
      if (c && !c.revealed && c.mark !== 'flag') set.add(n)
    }
    return set
  }, [armedIndex, width, height, cells])

  const gridStyle = {
    '--cell': `${cellSize}px`,
    '--press-ms': `${LONG_PRESS_MS}ms`,
    gridTemplateColumns: `repeat(${width}, var(--cell))`,
  } as React.CSSProperties

  // Derive the shockwave straight from the pulse — keyed by id so each chain
  // reveal re-triggers, with no state or effect involved.
  const showWave = !!pulse && pulse.size > 1 && !reducedMotion
  const wave =
    showWave && pulse
      ? {
          id: pulse.id,
          left: BOARD_PADDING + (pulse.origin % width) * (cellSize + CELL_GAP) + cellSize / 2,
          top:
            BOARD_PADDING +
            Math.floor(pulse.origin / width) * (cellSize + CELL_GAP) +
            cellSize / 2,
          size: Math.min(560, 90 + pulse.size * 7),
        }
      : null

  return (
    <div
      ref={gridRef}
      role="grid"
      aria-label={`지뢰찾기 보드, 가로 ${width} 세로 ${height}, 지뢰 ${board.mines}개`}
      aria-rowcount={height}
      aria-colcount={width}
      data-status={status}
      className="board-surface"
      style={gridStyle}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerLeave}
      onPointerCancel={onPointerLeave}
      onKeyDown={onKeyDown}
      onFocusCapture={onFocusCapture}
      onContextMenu={(e) => e.preventDefault()}
    >
      {Array.from({ length: height }, (_, y) => (
        <div role="row" aria-rowindex={y + 1} className="cell-row" key={y}>
          {Array.from({ length: width }, (_, x) => {
            const i = y * width + x
            const cell = cells[i]!
            return (
              <Cell
                key={i}
                index={i}
                cell={cell}
                focused={i === focused}
                armed={armedSet?.has(i) ?? false}
                pressing={i === pressingIndex}
                label={cellLabel(cell, x, y)}
              />
            )
          })}
        </div>
      ))}

      {wave && (
        <span
          key={wave.id}
          className="shockwave"
          style={
            {
              left: wave.left,
              top: wave.top,
              '--shock-size': `${wave.size}px`,
            } as React.CSSProperties
          }
        />
      )}
    </div>
  )
}
