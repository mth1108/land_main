import { CELL_SIZE } from '../constants'
import type { GameConfig } from '../game/types'

/** Tile edge length: denser fields shrink so wide boards stay on-screen. */
export function cellSizeFor(config: GameConfig): number {
  const longest = Math.max(config.width, config.height)
  if (longest >= 24) return CELL_SIZE.large
  if (longest >= 14) return CELL_SIZE.medium
  return CELL_SIZE.small
}
