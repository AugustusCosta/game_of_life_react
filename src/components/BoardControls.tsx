import { LoadingSpinner } from './LoadingSpinner'

interface BoardControlsProps {
  onNext: () => void
  onAdvance: (steps: number) => void
  onFinal: (maxIterations: number) => void
  onTogglePlay: () => void
  isPlaying: boolean
  loading: {
    next: boolean
    advance: boolean
    final: boolean
  }
  advanceSteps: number
  setAdvanceSteps: (value: number) => void
  maxIterations: number
  setMaxIterations: (value: number) => void
  autoplayInterval: number
  setAutoplayInterval: (value: number) => void
  stepsLimit: number
  iterationsLimit: number
}

export const BoardControls = ({
  onNext,
  onAdvance,
  onFinal,
  onTogglePlay,
  isPlaying,
  loading,
  advanceSteps,
  setAdvanceSteps,
  maxIterations,
  setMaxIterations,
  autoplayInterval,
  setAutoplayInterval,
  stepsLimit,
  iterationsLimit,
}: BoardControlsProps) => {
  const manualDisabled = isPlaying

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          className="btn btn-primary"
          onClick={onNext}
          disabled={manualDisabled || loading.next}
        >
          {loading.next ? 'Loading...' : 'Next'}
        </button>

        <div className="flex items-center gap-2">
          <label className="text-sm text-slate-600" htmlFor="steps-input">
            Steps
          </label>
          <input
            id="steps-input"
            type="number"
            min={1}
            max={stepsLimit}
            value={advanceSteps}
            onChange={(event) => setAdvanceSteps(Number(event.target.value))}
            className="w-24 rounded border border-slate-300 px-2 py-1 text-sm"
            disabled={manualDisabled}
          />
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onAdvance(advanceSteps)}
            disabled={manualDisabled || loading.advance}
          >
            {loading.advance ? 'Advancing...' : 'Advance'}
          </button>
          <p className="text-xs text-slate-400">
            1 - {stepsLimit} steps per advance.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-sm text-slate-600" htmlFor="iterations-input">
            Max iterations
          </label>
          <input
            id="iterations-input"
            type="number"
            min={1}
            max={iterationsLimit}
            value={maxIterations}
            onChange={(event) => setMaxIterations(Number(event.target.value))}
            className="w-28 rounded border border-slate-300 px-2 py-1 text-sm"
            disabled={manualDisabled}
          />
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onFinal(maxIterations)}
            disabled={manualDisabled || loading.final}
          >
            {loading.final ? 'Calculating...' : 'Final'}
          </button>
          <p className="text-xs text-slate-400">
            1 - {iterationsLimit} iterations.
          </p>
        </div>

        <div className="flex flex-1 items-center justify-end gap-3">
          <div className="flex items-center gap-2">
            <label className="text-sm text-slate-600" htmlFor="interval-input">
              Interval (ms)
            </label>
            <input
              id="interval-input"
              type="number"
              min={100}
              step={100}
              value={autoplayInterval}
              onChange={(event) =>
                setAutoplayInterval(Number(event.target.value))
              }
              className="w-24 rounded border border-slate-300 px-2 py-1 text-sm"
              disabled={isPlaying}
            />
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={onTogglePlay}
          >
            {isPlaying ? 'Pause' : 'Play'}
          </button>
        </div>
      </div>

      {isPlaying && (
        <div className="mt-3">
          <LoadingSpinner label="Running autoplay..." />
        </div>
      )}
    </div>
  )
}
