// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import App from './App'

afterEach(cleanup)

describe('<App /> integration', () => {
  it('mounts the console with a full beginner grid and HUD', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: /SEISMIC/i })).toBeTruthy()
    const grid = screen.getByRole('grid')
    expect(within(grid).getAllByRole('gridcell')).toHaveLength(81)
    // Mine counter starts at total mines (010) and status is idle (대기).
    expect(screen.getByRole('img', { name: /남은 지뢰 10개/ })).toBeTruthy()
    expect(screen.getByRole('button', { name: /상태: 대기/ })).toBeTruthy()
  })

  it('reveals a safe area via the keyboard on the first input', () => {
    render(<App />)
    const grid = screen.getByRole('grid')

    // First cell is focusable (roving tabindex); Enter opens it. The first
    // reveal is guaranteed safe, so the game must not be lost afterwards.
    fireEvent.keyDown(grid, { key: 'Enter' })

    const opened = within(grid)
      .getAllByRole('gridcell')
      .filter((c) => !/닫힌 칸/.test(c.getAttribute('aria-label') ?? ''))
    expect(opened.length).toBeGreaterThan(0)
    expect(screen.queryByRole('button', { name: /상태: 패배/ })).toBeNull()
    // Reaching 'playing' proves the reducer + timer anchor fired.
    expect(
      screen.getByRole('button', { name: /상태: (진행|승리)/ }),
    ).toBeTruthy()
  })

  it('toggles a flag with F and updates the remaining-mine counter', () => {
    render(<App />)
    const grid = screen.getByRole('grid')
    fireEvent.keyDown(grid, { key: 'f' })

    expect(screen.getByRole('img', { name: /남은 지뢰 9개/ })).toBeTruthy()
    const flagged = within(grid)
      .getAllByRole('gridcell')
      .filter((c) => /깃발 표시/.test(c.getAttribute('aria-label') ?? ''))
    expect(flagged).toHaveLength(1)
  })

  it('switches difficulty and rebuilds the grid', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('tab', { name: /중급/ }))
    const grid = screen.getByRole('grid')
    expect(within(grid).getAllByRole('gridcell')).toHaveLength(256) // 16×16
    expect(screen.getByRole('img', { name: /남은 지뢰 40개/ })).toBeTruthy()
  })
})
