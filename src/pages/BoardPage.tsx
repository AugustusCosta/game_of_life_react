import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { BoardGrid } from '../components/BoardGrid'
import { BoardControls } from '../components/BoardControls'
import { BoardHistory } from '../components/BoardHistory'
import { ErrorAlert } from '../components/ErrorAlert'
import { useAdvanceBoard } from '../hooks/useAdvanceBoard'
import { useFinalBoard } from '../hooks/useFinalBoard'
import { useNextState } from '../hooks/useNextState'
import type { BoardHistoryEntry } from '../types/board'
import { useAutoplay } from '../hooks/useAutoplay'
import {
  clearBoardSession,
  loadBoardSession,
  persistBoardSession,
} from '../utils/historyStorage'
import { useBoardLoader } from '../hooks/useBoardLoader'

const MAX_STEPS = 10_000
const MAX_ITERATIONS = 50_000
const MIN_INTERVAL = 100
const MAX_INTERVAL = 5_000

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(Math.round(value), min), max)

export const BoardPage = () => {
  const { id: boardId } = useParams<{ id: string }>()
  const [history, setHistory] = useState<BoardHistoryEntry[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [resultStatus, setResultStatus] =
    useState<Pick<BoardHistoryEntry, 'result' | 'cycle_length'>>()
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [steps, setSteps] = useState(5)
  const [maxIterations, setMaxIterations] = useState(500)
  const [isPlaying, setIsPlaying] = useState(false)
  const [autoplayInterval, setAutoplayInterval] = useState(500)
  const {
    initialEntry,
    loading: initialLoading,
    error: initialError,
    refetch: refetchBoard,
  } = useBoardLoader(boardId)

  const nextMutation = useNextState(boardId ?? '')
  const advanceMutation = useAdvanceBoard(boardId ?? '')
  const finalMutation = useFinalBoard(boardId ?? '')

  const currentEntry = history[currentIndex] ?? history[history.length - 1]
  const generation = currentEntry?.generation ?? 0
  const boardState = currentEntry?.state ?? []

  const hasData = history.length > 0

  const autoplay = useAutoplay({
    enabled: isPlaying && hasData && !nextMutation.isPending,
    interval: autoplayInterval,
    onTick: () => {
      if (!nextMutation.isPending) {
        handleNext()
      }
    },
  })

  useEffect(() => {
    if (!boardId) return
    const stored = loadBoardSession(boardId)
    if (stored && stored.entries.length > 0) {
      setHistory(stored.entries)
      setCurrentIndex(
        Math.min(stored.currentIndex, stored.entries.length - 1),
      )
    }
  }, [boardId])

  useEffect(() => {
    if (!boardId || history.length > 0 || !initialEntry) return
    setHistory([initialEntry])
    setCurrentIndex(0)
  }, [boardId, history.length, initialEntry])

  useEffect(() => {
    if (!boardId || history.length === 0) return
    persistBoardSession(boardId, { entries: history, currentIndex })
  }, [boardId, history, currentIndex])

  const handleError = (message: string) => {
    setErrorMessage(message)
    setIsPlaying(false)
    autoplay.stop()
  }

  const pushEntry = (entry: BoardHistoryEntry) => {
    setHistory((previous) => {
      const truncated = previous.slice(0, currentIndex + 1)
      const nextHistory = [...truncated, entry]
      setCurrentIndex(nextHistory.length - 1)
      return nextHistory
    })
  }

  const handleNext = () => {
    if (!boardId || nextMutation.isPending) return
    nextMutation.mutate(undefined, {
      onSuccess: (data) => {
        setResultStatus(undefined)
        pushEntry({ generation: data.generation, state: data.state })
        setErrorMessage(null)
      },
      onError: (error) => handleError(error.message),
    })
  }

  const handleAdvance = (value: number) => {
    if (value <= 0) {
      handleError('Steps must be greater than zero.')
      return
    }
    if (!boardId || advanceMutation.isPending) return
    const normalized = clamp(value, 1, MAX_STEPS)
    setSteps(normalized)
    setIsPlaying(false)
    autoplay.stop()
    advanceMutation.mutate(normalized, {
      onSuccess: (data) => {
        setResultStatus(undefined)
        pushEntry({ generation: data.generation, state: data.state })
        setErrorMessage(null)
      },
      onError: (error) => handleError(error.message),
    })
  }

  const handleFinal = (value: number) => {
    if (value <= 0) {
      handleError('max_iterations must be greater than zero.')
      return
    }
    if (!boardId || finalMutation.isPending) return
    const normalized = clamp(value, 1, MAX_ITERATIONS)
    setMaxIterations(normalized)
    setIsPlaying(false)
    autoplay.stop()
    finalMutation.mutate(normalized, {
      onSuccess: (data) => {
        pushEntry({
          generation: data.generation,
          state: data.state,
          result: data.result,
          cycle_length: data.cycle_length,
        })
        setResultStatus({
          result: data.result,
          cycle_length: data.cycle_length,
        })
        setErrorMessage(null)
      },
      onError: (error) => handleError(error.message),
    })
  }

  const handleBack = () => {
    setCurrentIndex((index) => Math.max(index - 1, 0))
  }

  const handleForward = () => {
    setCurrentIndex((index) =>
      Math.min(index + 1, Math.max(history.length - 1, 0)),
    )
  }

  const handleReset = useCallback(async () => {
    if (!boardId) return
    setIsPlaying(false)
    autoplay.stop()
    clearBoardSession(boardId)
    setHistory([])
    setCurrentIndex(0)
    setResultStatus(undefined)
    setErrorMessage(null)

    try {
      const entry = await refetchBoard()
      if (entry) {
        setHistory([entry])
        setCurrentIndex(0)
      }
    } catch (error) {
      if (error instanceof Error) {
        setErrorMessage(error.message)
      }
    }
  }, [autoplay, boardId, refetchBoard])

  const handleClearSession = useCallback(() => {
    if (!boardId) return
    setIsPlaying(false)
    autoplay.stop()
    setResultStatus(undefined)
    setErrorMessage(null)
    clearBoardSession(boardId)
    setHistory([])
    setCurrentIndex(0)
  }, [autoplay, boardId])


  const loading = useMemo(
    () => ({
      next: nextMutation.isPending,
      advance: advanceMutation.isPending,
      final: finalMutation.isPending,
    }),
    [nextMutation.isPending, advanceMutation.isPending, finalMutation.isPending],
  )

  if (!boardId) {
    return <ErrorAlert message="Board ID not provided." />
  }

  if (!hasData) {
    if (initialLoading) {
      return (
        <div className="rounded-lg border border-slate-200 bg-white p-6 text-center">
          <p className="text-sm text-slate-600">Loading latest board state…</p>
        </div>
      )
    }

    if (initialError) {
      return (
        <div className="flex flex-col gap-4">
          <ErrorAlert message={initialError} onRetry={refetchBoard} />
          <Link to="/" className="btn btn-primary w-fit">
            Go back home
          </Link>
        </div>
      )
    }

    return (
      <div className="flex flex-col gap-4">
        <ErrorAlert
          message="No data available for this board. Create a new board to start."
          onRetry={handleClearSession}
        />
        <Link to="/" className="btn btn-primary w-fit">
          Go back home
        </Link>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Board overview</h1>
        <p className="text-sm text-slate-600">Board ID: {boardId}</p>
      </div>

      {errorMessage && <ErrorAlert message={errorMessage} />}

      <div className="flex flex-wrap items-center gap-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <div>
          <p className="text-sm text-slate-500">Generation</p>
          <p
            data-testid="generation-value"
            className="text-xl font-semibold text-slate-900"
          >
            {generation}
          </p>
        </div>
        {resultStatus?.result === 'stable' && (
          <span className="badge badge-stable">Stable</span>
        )}
        {resultStatus?.result === 'cycle' && (
          <span className="badge badge-cycle">
            Cycle (length {resultStatus.cycle_length ?? 'unknown'})
          </span>
        )}
      </div>

      <BoardGrid state={boardState} />

      <BoardControls
        onNext={handleNext}
        onAdvance={handleAdvance}
        onFinal={handleFinal}
        onTogglePlay={() => setIsPlaying((value) => !value)}
        isPlaying={isPlaying}
        loading={loading}
        advanceSteps={steps}
        setAdvanceSteps={(value) =>
          setSteps(clamp(Number.isNaN(value) ? 1 : value, 1, MAX_STEPS))
        }
        maxIterations={maxIterations}
        setMaxIterations={(value) =>
          setMaxIterations(
            clamp(Number.isNaN(value) ? 1 : value, 1, MAX_ITERATIONS),
          )
        }
        autoplayInterval={autoplayInterval}
        setAutoplayInterval={(value) =>
          setAutoplayInterval(
            clamp(
              Number.isNaN(value) ? MIN_INTERVAL : value,
              MIN_INTERVAL,
              MAX_INTERVAL,
            ),
          )
        }
        stepsLimit={MAX_STEPS}
        iterationsLimit={MAX_ITERATIONS}
      />

      <BoardHistory
        history={history}
        currentIndex={currentIndex}
        onBack={handleBack}
        onForward={handleForward}
        onReset={handleReset}
      />
    </div>
  )
}
