import type { BoardHistoryEntry } from '../types/board'

const STORAGE_KEY = 'gol-board-history'

interface StoredBoardSession {
  entries: BoardHistoryEntry[]
  currentIndex: number
}

type StoredBoardSessions = Record<string, StoredBoardSession>

const hasSessionStorage = () => typeof window !== 'undefined' && 'sessionStorage' in window

const readStorage = (): StoredBoardSessions => {
  if (!hasSessionStorage()) return {}
  try {
    const payload = sessionStorage.getItem(STORAGE_KEY)
    return payload ? (JSON.parse(payload) as StoredBoardSessions) : {}
  } catch {
    return {}
  }
}

const writeStorage = (data: StoredBoardSessions) => {
  if (!hasSessionStorage()) return
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {
    // ignore storage errors
  }
}

export const loadBoardSession = (
  boardId: string,
): StoredBoardSession | null => {
  if (!hasSessionStorage()) return null
  const store = readStorage()
  return store[boardId] ?? null
}

export const persistBoardSession = (
  boardId: string,
  session: StoredBoardSession,
) => {
  if (!hasSessionStorage()) return
  const store = readStorage()
  store[boardId] = session
  writeStorage(store)
}

export const clearBoardSession = (boardId: string) => {
  const store = readStorage()
  delete store[boardId]
  writeStorage(store)
}
