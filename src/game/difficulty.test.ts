import { describe, expect, it } from 'vitest'
import {
  LIMITS,
  PRESETS,
  maxMinesFor,
  presetConfig,
  validateCustom,
} from './difficulty'

describe('presets', () => {
  it('matches the classic three difficulties', () => {
    expect(PRESETS.beginner).toMatchObject({ width: 9, height: 9, mines: 10 })
    expect(PRESETS.intermediate).toMatchObject({ width: 16, height: 16, mines: 40 })
    expect(PRESETS.expert).toMatchObject({ width: 30, height: 16, mines: 99 })
  })

  it('presetConfig tags its source', () => {
    expect(presetConfig('expert')).toEqual({
      width: 30,
      height: 16,
      mines: 99,
      source: 'expert',
    })
  })
})

describe('maxMinesFor', () => {
  it('reserves the 3×3 first-click pocket', () => {
    expect(maxMinesFor(9, 9)).toBe(81 - LIMITS.safePocket)
    expect(maxMinesFor(30, 16)).toBe(480 - LIMITS.safePocket)
  })
})

describe('validateCustom', () => {
  it('accepts an in-range board and normalises the config', () => {
    const res = validateCustom({ width: 12, height: 10, mines: 20 })
    expect(res.ok).toBe(true)
    expect(res.config).toEqual({ width: 12, height: 10, mines: 20, source: 'custom' })
    expect(res.errors).toEqual({})
  })

  it('rejects out-of-range dimensions', () => {
    const tooSmall = validateCustom({ width: 2, height: 2, mines: 1 })
    expect(tooSmall.ok).toBe(false)
    expect(tooSmall.errors.width).toBeDefined()
    expect(tooSmall.errors.height).toBeDefined()
    expect(tooSmall.config).toBeNull()

    const tooBig = validateCustom({ width: 999, height: 999, mines: 1 })
    expect(tooBig.errors.width).toBeDefined()
    expect(tooBig.errors.height).toBeDefined()
  })

  it('rejects non-integer input', () => {
    const res = validateCustom({ width: 9.5, height: 9, mines: 10 })
    expect(res.ok).toBe(false)
    expect(res.errors.width).toBeDefined()
  })

  it('rejects too few or too many mines', () => {
    expect(validateCustom({ width: 9, height: 9, mines: 0 }).errors.mines).toBeDefined()
    expect(validateCustom({ width: 9, height: 9, mines: 73 }).errors.mines).toBeDefined()
    // Exactly at the cap is allowed.
    expect(validateCustom({ width: 9, height: 9, mines: 72 }).ok).toBe(true)
  })

  it('flags the mine field when dimensions are invalid', () => {
    const res = validateCustom({ width: 1, height: 9, mines: 0 })
    expect(res.errors.mines).toBeDefined()
    expect(res.errors.width).toBeDefined()
  })
})
