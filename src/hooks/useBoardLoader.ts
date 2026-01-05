import { useCallback, useEffect, useState } from 'react'
import { fetchLatestBoardState } from '../services/boards.api'
import type { BoardHistoryEntry } from '../types/board'
import { normalizeApiError } from '../services/http'

export const useBoardLoader = (boardId?: string) => {
  const [initialEntry, setInitialEntry] = useState<BoardHistoryEntry | null>(
    null,
  )
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchState = useCallback(async () => {
    if (!boardId) return null

    setLoading(true)
    setError(null)
    setInitialEntry(null)

    try {
      const data = await fetchLatestBoardState(boardId)
      const entry = { generation: data.generation, state: data.state }
      setInitialEntry(entry)
      return entry
    } catch (err) {
      const normalized = normalizeApiError(err)
      setError(normalized.message)
      throw normalized
    } finally {
      setLoading(false)
    }
  }, [boardId])

  useEffect(() => {
    fetchState()
  }, [fetchState])

  return { initialEntry, loading, error, refetch: fetchState }
}
