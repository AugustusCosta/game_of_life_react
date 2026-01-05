import type { BoardState } from '../types/board'
import { Cell } from './Cell'

interface BoardGridProps {
  state: BoardState
  onCellClick?: (row: number, col: number) => void
  disabled?: boolean
}

export const BoardGrid = ({
  state,
  onCellClick,
  disabled = false,
}: BoardGridProps) => {
  const rows = state.length
  const cols = state[0]?.length ?? 0

  if (!rows || !cols) {
    return (
      <div className="rounded border border-dashed border-slate-300 bg-white/80 p-6 text-center text-sm text-slate-500">
        Define rows and columns to start building the board.
      </div>
    )
  }

  return (
    <div className="max-w-full overflow-auto">
      <div
        className="inline-grid gap-1 rounded-lg border border-slate-200 bg-white p-3 shadow-sm"
        style={{
          gridTemplateColumns: `repeat(${cols}, minmax(1rem, 1fr))`,
        }}
      >
        {state.map((row, rowIdx) =>
          row.map((value, colIdx) => (
            <Cell
              key={`${rowIdx}-${colIdx}`}
              value={value}
              onClick={
                onCellClick ? () => onCellClick(rowIdx, colIdx) : undefined
              }
              disabled={disabled || !onCellClick}
            />
          )),
        )}
      </div>
    </div>
  )
}
