import { MousePointerClick, Flag, Zap, Keyboard } from 'lucide-react'
import type { ReactNode } from 'react'

interface Row {
  readonly icon: ReactNode
  readonly action: string
  readonly desktop: string
  readonly mobile: string
}

const ROWS: readonly Row[] = [
  {
    icon: <MousePointerClick size={13} strokeWidth={2.2} />,
    action: '열기',
    desktop: '좌클릭',
    mobile: '탭',
  },
  {
    icon: <Flag size={13} strokeWidth={2.2} />,
    action: '깃발',
    desktop: '우클릭',
    mobile: '길게 누르기',
  },
  {
    icon: <Zap size={13} strokeWidth={2.2} />,
    action: '코딩',
    desktop: '숫자 위 좌우 동시',
    mobile: '—',
  },
  {
    icon: <Keyboard size={13} strokeWidth={2.2} />,
    action: '키보드',
    desktop: '방향키 · Enter · F',
    mobile: '—',
  },
]

export function Legend() {
  return (
    <section
      aria-label="조작 안내"
      className="rounded-2xl border border-panel-edge bg-deep/50 p-3"
    >
      <ul className="flex flex-col gap-1.5">
        {ROWS.map((row) => (
          <li key={row.action} className="flex items-center gap-2 text-ink-dim">
            <span className="grid size-6 shrink-0 place-items-center rounded-md bg-panel/70 text-scan">
              {row.icon}
            </span>
            <span className="w-10 shrink-0 font-display text-[0.6rem] font-bold uppercase tracking-widest text-ink">
              {row.action}
            </span>
            <span className="font-mono text-[0.65rem] leading-tight text-ink-dim">
              {row.desktop}
              {row.mobile !== '—' && (
                <span className="text-ink-faint"> · 모바일 {row.mobile}</span>
              )}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
