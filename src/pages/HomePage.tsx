import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BoardGrid } from '../components/BoardGrid'
import { ErrorAlert } from '../components/ErrorAlert'
import { useCreateBoard } from '../hooks/useCreateBoard'
import type { BoardState } from '../types/board'
import {
  cloneBoard,
  createBoard,
  toggleCell,
  updateBoardSize,
  validateDimensions,
} from '../utils/boardUtils'
import { generateRandomBoard } from '../utils/randomBoard'
import { BLINKER, BLOCK } from '../utils/examples'
import { persistBoardSession } from '../utils/historyStorage'

const DEFAULT_ROWS = 10
const DEFAULT_COLS = 10

export const HomePage = () => {
  const navigate = useNavigate()
  const [rows, setRows] = useState(DEFAULT_ROWS)
  const [cols, setCols] = useState(DEFAULT_COLS)
  const [state, setState] = useState<BoardState>(
    createBoard(DEFAULT_ROWS, DEFAULT_COLS, 0),
  )
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const mutation = useCreateBoard()

  const validationMessage = useMemo(
    () => validateDimensions(rows, cols),
    [rows, cols],
  )

  const handleDimensionChange = (dimension: 'rows' | 'cols', value: number) => {
    if (Number.isNaN(value)) return
    if (dimension === 'rows') {
      setRows(value)
      setState((previous) => updateBoardSize(previous, value, cols))
    } else {
      setCols(value)
      setState((previous) => updateBoardSize(previous, rows, value))
    }
  }

  const handleToggleCell = (row: number, col: number) => {
    setState((previous) => toggleCell(previous, row, col))
  }

  const handleClear = () => {
    setState(createBoard(rows, cols, 0))
  }

  const handleRandom = () => {
    setState(generateRandomBoard(rows, cols))
  }

  const handleExample = (example: BoardState) => {
    setRows(example.length)
    setCols(example[0]?.length ?? example.length)
    setState(cloneBoard(example))
  }

  const handleCreateBoard = () => {
    if (validationMessage) {
      setErrorMessage(validationMessage)
      return
    }
    setErrorMessage(null)
    mutation.mutate(state, {
      onSuccess: (data) => {
        persistBoardSession(data.id, {
          entries: [{ generation: data.generation, state: data.state }],
          currentIndex: 0,
        })
        navigate(`/boards/${data.id}`)
      },
      onError: (error) => {
        setErrorMessage(error.message)
      },
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Create a new board
        </h1>
        <p className="text-sm text-slate-600">
          Configure the initial grid and send it to the Rails API.
        </p>
      </div>

      {errorMessage && <ErrorAlert message={errorMessage} />}

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-4 grid grid-cols-2 gap-4">
            <label className="text-sm text-slate-600">
              Rows
              <input
                type="number"
                min={1}
                value={rows}
                className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-sm"
                onChange={(event) =>
                  handleDimensionChange('rows', Number(event.target.value))
                }
              />
            </label>
            <label className="text-sm text-slate-600">
              Columns
              <input
                type="number"
                min={1}
                value={cols}
                className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-sm"
                onChange={(event) =>
                  handleDimensionChange('cols', Number(event.target.value))
                }
              />
            </label>
          </div>

          {validationMessage && (
            <p className="mb-2 text-sm text-danger">{validationMessage}</p>
          )}

          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-secondary" onClick={handleClear}>
              Clear
            </button>
            <button type="button" className="btn btn-secondary" onClick={handleRandom}>
              Random
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => handleExample(BLINKER)}
            >
              Load Blinker
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => handleExample(BLOCK)}
            >
              Load Block
            </button>
          </div>

          <div className="mt-6">
            <button
              type="button"
              className="btn btn-primary w-full"
              onClick={handleCreateBoard}
              disabled={!!validationMessage || mutation.isPending}
            >
              {mutation.isPending ? 'Creating...' : 'Create Board'}
            </button>
          </div>
        </div>

        <div className="flex flex-col items-center gap-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-800">Preview</h2>
          <BoardGrid state={state} onCellClick={handleToggleCell} />
        </div>
      </div>
    </div>
  )
}
