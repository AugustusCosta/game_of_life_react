import type { BoardState, CellValue } from '../types/board'

export const MAX_DIMENSION = 200

export const createBoard = (
  rows: number,
  cols: number,
  fill: CellValue = 0,
): BoardState => {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => fill),
  )
}

export const cloneBoard = (board: BoardState): BoardState =>
  board.map((row) => [...row]) as BoardState

export const toggleCell = (
  board: BoardState,
  row: number,
  col: number,
): BoardState => {
  const next = cloneBoard(board)
  next[row][col] = next[row][col] === 1 ? 0 : 1
  return next
}

export const updateBoardSize = (
  board: BoardState,
  rows: number,
  cols: number,
): BoardState => {
  const resized = createBoard(rows, cols)
  for (let r = 0; r < Math.min(rows, board.length); r += 1) {
    for (let c = 0; c < Math.min(cols, board[0]?.length || 0); c += 1) {
      resized[r][c] = board[r][c]
    }
  }
  return resized
}

export const validateDimensions = (rows: number, cols: number): string | null => {
  if (!Number.isInteger(rows) || !Number.isInteger(cols)) {
    return 'Rows and columns must be integers.'
  }
  if (rows <= 0 || cols <= 0) {
    return 'Rows and columns must be greater than zero.'
  }
  if (rows > MAX_DIMENSION || cols > MAX_DIMENSION) {
    return `Maximum size is ${MAX_DIMENSION}x${MAX_DIMENSION}.`
  }
  return null
}

export const serializeBoardState = (board: BoardState): string =>
  JSON.stringify(board)

export const deserializeBoardState = (serialized: string): BoardState => {
  const parsed = JSON.parse(serialized) as BoardState
  return parsed
}
