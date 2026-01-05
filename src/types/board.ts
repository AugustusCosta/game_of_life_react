export type CellValue = 0 | 1

export type BoardState = CellValue[][]

export interface BoardResponse {
  id: string
  generation: number
  state: BoardState
}

export interface FinalBoardResponse extends BoardResponse {
  result: 'stable' | 'cycle'
  cycle_length?: number
}

export interface BoardHistoryEntry {
  generation: number
  state: BoardState
  result?: FinalBoardResponse['result']
  cycle_length?: number
}
