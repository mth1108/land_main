import { useMemo, useState } from 'react'
import { presetConfig } from './game/difficulty'
import type { GameConfig, PresetId } from './game/types'
import { useGame } from './hooks/useGame'
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion'
import { cellSizeFor } from './utils/cellSize'
import { MineGlyph } from './components/glyphs'
import { Board } from './components/Board'
import { Hud } from './components/Hud'
import { Toolbar } from './components/Toolbar'
import { CustomDialog } from './components/CustomDialog'
import { BestTimes } from './components/BestTimes'
import { Legend } from './components/Legend'

function App() {
  const { state, remaining, startedAt, outcome, bestTimes, actions } = useGame(
    presetConfig('beginner'),
  )
  const reducedMotion = usePrefersReducedMotion()
  const [customOpen, setCustomOpen] = useState(false)

  const cellSize = useMemo(() => cellSizeFor(state.config), [state.config])
  const frozenSeconds = outcome ? outcome.seconds : null

  const announce = !outcome
    ? ''
    : outcome.status === 'won'
      ? `승리했습니다. 기록 ${outcome.seconds}초${outcome.isRecord ? ', 새로운 최고 기록입니다' : ''}`
      : '패배했습니다. 지뢰를 밟았습니다.'

  const selectPreset = (id: PresetId) => {
    setCustomOpen(false)
    actions.newGame(presetConfig(id))
  }

  const submitCustom = (config: GameConfig) => {
    setCustomOpen(false)
    actions.newGame(config)
  }

  return (
    <div className="relative min-h-dvh w-full overflow-x-auto px-3 py-6 sm:px-6 sm:py-10">
      <div className="console-fixed" aria-hidden="true" />
      <main className="mx-auto flex w-fit max-w-full flex-col gap-4">
        <header className="flex items-end justify-between gap-4 px-1">
          <div>
            <h1 className="font-display text-4xl font-extrabold leading-none tracking-tight sm:text-5xl">
              <span className="text-scan">SEIS</span>
              <span className="text-ink">MIC</span>
            </h1>
            <p className="mt-2 font-mono text-[0.68rem] font-light uppercase tracking-[0.34em] text-ink-dim">
              제뢰 콘솔 · 지뢰찾기
            </p>
          </div>
          <div className="hidden shrink-0 text-3xl text-coral/80 sm:block" aria-hidden="true">
            <MineGlyph />
          </div>
        </header>

        <div className="panel flex w-full flex-col gap-4 p-4 sm:p-5">
          <Toolbar
            source={state.config.source}
            allowQuestions={state.allowQuestions}
            onSelectPreset={selectPreset}
            onOpenCustom={() => setCustomOpen(true)}
            onRestart={actions.restart}
            onToggleQuestions={() => actions.setQuestions(!state.allowQuestions)}
          />

          <Hud
            remaining={remaining}
            status={state.status}
            startedAt={startedAt}
            frozenSeconds={frozenSeconds}
            onRestart={actions.restart}
          />

          <div className="mx-auto w-fit">
            <Board
              board={state.board}
              status={state.status}
              pulse={state.pulse}
              cellSize={cellSize}
              reducedMotion={reducedMotion}
              onReveal={actions.reveal}
              onFlag={actions.flag}
              onChord={actions.chord}
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <BestTimes
            bestTimes={bestTimes}
            source={state.config.source}
            highlight={outcome?.status === 'won' && outcome.isRecord}
          />
          <Legend />
        </div>
      </main>

      {customOpen && (
        <CustomDialog
          initial={{
            width: state.config.width,
            height: state.config.height,
            mines: state.config.mines,
          }}
          onSubmit={submitCustom}
          onClose={() => setCustomOpen(false)}
        />
      )}

      <div className="sr-only" role="status" aria-live="assertive">
        {announce}
      </div>
    </div>
  )
}

export default App
