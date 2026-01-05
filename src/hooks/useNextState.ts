import { useMutation } from '@tanstack/react-query'
import type { ApiError } from '../types/api'
import type { BoardResponse } from '../types/board'
import { nextBoardState } from '../services/boards.api'

export const useNextState = (boardId: string) =>
  useMutation<BoardResponse, ApiError>({
    mutationFn: () => nextBoardState(boardId),
  })
