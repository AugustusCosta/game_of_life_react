import { useMutation } from '@tanstack/react-query'
import type { ApiError } from '../types/api'
import type { FinalBoardResponse } from '../types/board'
import { finalBoard } from '../services/boards.api'

export const useFinalBoard = (boardId: string) =>
  useMutation<FinalBoardResponse, ApiError, number>({
    mutationFn: (maxIterations) => finalBoard(boardId, maxIterations),
  })
