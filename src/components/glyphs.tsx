// Custom in-house glyphs so the mine/flag read as sonar-console instrumentation
// rather than generic icons. All inherit `currentColor` and size to 1em.

export function MineGlyph() {
  return (
    <svg
      className="glyph"
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      aria-hidden="true"
      focusable="false"
    >
      <line x1="12" y1="2.5" x2="12" y2="21.5" />
      <line x1="2.5" y1="12" x2="21.5" y2="12" />
      <line x1="5.2" y1="5.2" x2="18.8" y2="18.8" />
      <line x1="18.8" y1="5.2" x2="5.2" y2="18.8" />
      <circle cx="12" cy="12" r="5.4" fill="currentColor" stroke="none" />
      <circle cx="10" cy="10" r="1.3" fill="#ffffff" stroke="none" opacity="0.85" />
    </svg>
  )
}

export function FlagGlyph() {
  return (
    <svg
      className="glyph"
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M7 21h6" />
      <line x1="9.5" y1="21" x2="9.5" y2="4" />
      <path d="M9.5 4.5 19 8l-9.5 3.5z" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function QuestionGlyph() {
  return (
    <span className="glyph" aria-hidden="true" style={{ fontWeight: 700 }}>
      ?
    </span>
  )
}

/** A mine with a slash — a flag that turned out to be wrong. */
export function WrongFlagGlyph() {
  return (
    <svg
      className="glyph"
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="12" cy="12" r="5" fill="currentColor" stroke="none" opacity="0.6" />
      <line x1="3.5" y1="20.5" x2="20.5" y2="3.5" stroke="currentColor" strokeWidth="2.4" />
    </svg>
  )
}
