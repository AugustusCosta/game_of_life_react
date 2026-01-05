import type { BoardState } from '../types/board'
import { createBoard } from './boardUtils'

export const generateRandomBoard = (
  rows: number,
  cols: number,
  density = 0.3,
): BoardState => {
  const board = createBoard(rows, cols, 0)
  return board.map((row) =>
    row.map(() => (Math.random() < density ? 1 : 0)),
  )
}
