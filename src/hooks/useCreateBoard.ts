import { useMutation } from '@tanstack/react-query'
import type { ApiError } from '../types/api'
import type { BoardResponse, BoardState } from '../types/board'
import { createBoard } from '../services/boards.api'

export const useCreateBoard = () =>
  useMutation<BoardResponse, ApiError, BoardState>({
    mutationFn: (state) => createBoard(state),
  })
