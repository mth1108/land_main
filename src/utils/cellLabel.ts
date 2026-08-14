import type { Cell } from '../game/types'

/** Screen-reader description of a single cell (Korean). */
export function cellLabel(cell: Cell, x: number, y: number): string {
  const pos = `${y + 1}행 ${x + 1}열`
  if (cell.loss === 'detonated') return `${pos}, 밟은 지뢰`
  if (cell.loss === 'mine') return `${pos}, 지뢰`
  if (cell.loss === 'wrong-flag') return `${pos}, 잘못 꽂은 깃발`
  if (cell.revealed) {
    if (cell.mine) return `${pos}, 지뢰`
    if (cell.adjacent > 0) return `${pos}, 인접 지뢰 ${cell.adjacent}`
    return `${pos}, 빈 칸`
  }
  if (cell.mark === 'flag') return `${pos}, 깃발 표시`
  if (cell.mark === 'question') return `${pos}, 물음표 표시`
  return `${pos}, 닫힌 칸`
}
