import { memo } from 'react'
import clsx from 'clsx'
import type { Cell as CellData } from '../game/types'
import { NUMBER_CLASS } from '../theme/numberStyles'
import { FlagGlyph, MineGlyph, QuestionGlyph, WrongFlagGlyph } from './glyphs'

export interface CellProps {
  readonly cell: CellData
  readonly index: number
  readonly focused: boolean
  /** Highlighted as an about-to-open neighbour during a chord press. */
  readonly armed: boolean
  /** Long-press in progress (mobile flagging). */
  readonly pressing: boolean
  readonly label: string
}

function renderContent(cell: CellData) {
  if (cell.loss === 'wrong-flag') return <WrongFlagGlyph />
  if (cell.loss === 'mine' || cell.loss === 'detonated') return <MineGlyph />
  if (cell.revealed) {
    if (cell.mine) return <MineGlyph />
    if (cell.adjacent > 0) {
      return <span className={NUMBER_CLASS[cell.adjacent]}>{cell.adjacent}</span>
    }
    return null
  }
  if (cell.mark === 'flag') return <FlagGlyph />
  if (cell.mark === 'question') return <QuestionGlyph />
  return null
}

function CellView({ cell, index, focused, armed, pressing, label }: CellProps) {
  const revealedAsOpen =
    cell.revealed || cell.loss === 'mine' || cell.loss === 'detonated'

  const className = clsx('cell', {
    'cell--detonated': cell.loss === 'detonated',
    'cell--mine': cell.mine && (cell.loss === 'mine' || (cell.revealed && cell.loss !== 'detonated')),
    'cell--wrong-flag': cell.loss === 'wrong-flag',
    'cell--open': revealedAsOpen && cell.loss !== 'detonated' && cell.loss !== 'wrong-flag',
    'cell--zero': cell.revealed && !cell.mine && cell.adjacent === 0,
    'cell--closed': !revealedAsOpen && cell.loss !== 'wrong-flag',
    'cell--flag': !cell.revealed && cell.mark === 'flag' && cell.loss !== 'wrong-flag',
    'cell--question': !cell.revealed && cell.mark === 'question',
    'cell--armed': armed,
    'cell--pressing': pressing,
  })

  const style =
    cell.blastOrder !== undefined
      ? ({ '--blast-order': cell.blastOrder } as React.CSSProperties)
      : undefined

  return (
    <div
      role="gridcell"
      data-index={index}
      aria-label={label}
      tabIndex={focused ? 0 : -1}
      className={className}
      style={style}
    >
      {renderContent(cell)}
    </div>
  )
}

/** Memoised so opening one cell never re-renders the other 479. */
export const Cell = memo(CellView)
