import { useMutation } from '@tanstack/react-query'
import type { ApiError } from '../types/api'
import type { BoardResponse } from '../types/board'
import { advanceBoard } from '../services/boards.api'

export const useAdvanceBoard = (boardId: string) =>
  useMutation<BoardResponse, ApiError, number>({
    mutationFn: (steps) => advanceBoard(boardId, steps),
  })
