import type {
  BoardResponse,
  BoardState,
  FinalBoardResponse,
} from '../types/board'
import { http } from './http'

export const createBoard = async (
  state: BoardState,
): Promise<BoardResponse & { rows?: number; cols?: number }> => {
  const { data } = await http.post('/boards', { board: { state } })
  return data
}

export const nextBoardState = async (
  boardId: string,
): Promise<BoardResponse> => {
  const { data } = await http.post(`/boards/${boardId}/next`)
  return data
}

export const advanceBoard = async (
  boardId: string,
  steps: number,
): Promise<BoardResponse> => {
  const { data } = await http.post(`/boards/${boardId}/advance`, { steps })
  return data
}

export const finalBoard = async (
  boardId: string,
  maxIterations: number,
): Promise<FinalBoardResponse> => {
  const { data } = await http.post(`/boards/${boardId}/final`, {
    max_iterations: maxIterations,
  })
  return data
}

export const fetchLatestBoardState = async (
  boardId: string,
): Promise<BoardResponse> => {
  const { data } = await http.post(`/boards/${boardId}/advance`, { steps: 0 })
  return data
}
