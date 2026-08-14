// Long-press threshold for mobile flagging. Kept here (not inline) so the
// timing that governs "hold to flag" is a single, tunable source of truth —
// the same value feeds the JS timer and the CSS progress-ring duration.
export const LONG_PRESS_MS = 380

// Pointer travel (px) beyond which a press is treated as a scroll/drag, not a
// tap or long-press — prevents accidental flags while panning on mobile.
export const LONG_PRESS_MOVE_TOLERANCE = 10

// Cell edge length per difficulty tier (px). Denser boards use smaller tiles so
// expert still fits common desktop widths without horizontal scrolling.
export const CELL_SIZE = {
  small: 34, // beginner
  medium: 30, // intermediate
  large: 26, // expert / large custom
} as const

// localStorage key for per-difficulty best times.
export const BEST_TIMES_KEY = 'seismic.bestTimes.v1'

// localStorage key for the question-mark setting.
export const SETTINGS_KEY = 'seismic.settings.v1'
