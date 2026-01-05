import type { BoardHistoryEntry } from '../types/board'

interface BoardHistoryProps {
  history: BoardHistoryEntry[]
  currentIndex: number
  onBack: () => void
  onForward: () => void
  onReset: () => void
}

export const BoardHistory = ({
  history,
  currentIndex,
  onBack,
  onForward,
  onReset,
}: BoardHistoryProps) => (
  <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
    <div className="flex items-center justify-between">
      <p className="text-sm text-slate-600">
        History size: {history.length} | Position: {currentIndex + 1}
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          className="btn btn-secondary px-3 py-1 text-xs"
          onClick={onBack}
          disabled={currentIndex <= 0}
        >
          Back
        </button>
        <button
          type="button"
          className="btn btn-secondary px-3 py-1 text-xs"
          onClick={onForward}
          disabled={currentIndex >= history.length - 1}
        >
          Forward
        </button>
        <button
          type="button"
          className="btn btn-secondary px-3 py-1 text-xs"
          onClick={onReset}
          disabled={history.length === 0}
        >
          Reset to server state
        </button>
      </div>
    </div>
  </div>
)
