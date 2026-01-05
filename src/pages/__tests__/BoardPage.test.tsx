import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RouterProvider, createMemoryRouter } from 'react-router-dom'
import { vi } from 'vitest'
import { BoardPage } from '../BoardPage'
import type { BoardState } from '../../types/board'
import { useNextState } from '../../hooks/useNextState'
import { useAdvanceBoard } from '../../hooks/useAdvanceBoard'
import { useFinalBoard } from '../../hooks/useFinalBoard'
import { useBoardLoader } from '../../hooks/useBoardLoader'
import type { ApiError } from '../../types/api'

vi.mock('../../hooks/useNextState', () => ({
  useNextState: vi.fn(),
}))
vi.mock('../../hooks/useAdvanceBoard', () => ({
  useAdvanceBoard: vi.fn(),
}))
vi.mock('../../hooks/useFinalBoard', () => ({
  useFinalBoard: vi.fn(),
}))
vi.mock('../../hooks/useBoardLoader', () => ({
  useBoardLoader: vi.fn(),
}))

const renderBoardPage = () => {
  const router = createMemoryRouter(
    [{ path: '/boards/:id', element: <BoardPage /> }],
    { initialEntries: ['/boards/board-123'] },
  )
  render(<RouterProvider router={router} />)
}

const loaderMock = useBoardLoader as unknown as vi.Mock
const nextMockHook = useNextState as unknown as vi.Mock
const advanceMockHook = useAdvanceBoard as unknown as vi.Mock
const finalMockHook = useFinalBoard as unknown as vi.Mock

const defaultEntry = { generation: 0, state: [[0]] as BoardState }

const setupLoader = (overrides: Partial<ReturnType<typeof useBoardLoader>> = {}) => {
  const refetch = overrides.refetch ?? vi.fn().mockResolvedValue(defaultEntry)
  loaderMock.mockReturnValue({
    initialEntry: defaultEntry,
    loading: false,
    error: null,
    refetch,
    ...overrides,
  })
  return { refetch }
}

describe('BoardPage', () => {
  beforeEach(() => {
    sessionStorage.clear()
    setupLoader()
    advanceMockHook.mockReturnValue({ mutate: vi.fn(), isPending: false })
    finalMockHook.mockReturnValue({ mutate: vi.fn(), isPending: false })
  })

  it('loads stored history and advances to next generation', async () => {
    sessionStorage.setItem(
      'gol-board-history',
      JSON.stringify({
        'board-123': {
          entries: [{ generation: 0, state: [[0]] as BoardState }],
          currentIndex: 0,
        },
      }),
    )
    const user = userEvent.setup()
    const nextMock = vi.fn(
      (
        _variables: void,
        options?: { onSuccess?: (data: any) => void },
      ) => {
        options?.onSuccess?.({ generation: 1, state: [[1]] })
      },
    )
    nextMockHook.mockReturnValue({
      mutate: nextMock,
      isPending: false,
    })

    renderBoardPage()

    expect(screen.getByTestId('generation-value')).toHaveTextContent('0')
    const backButton = screen.getByRole('button', { name: /back/i })
    expect(backButton).toBeDisabled()

    await user.click(screen.getByRole('button', { name: /^next$/i }))

    expect(nextMock).toHaveBeenCalledTimes(1)
    await waitFor(() => {
      expect(screen.getByTestId('generation-value')).toHaveTextContent('1')
    })
    expect(backButton).not.toBeDisabled()
  })

  it('displays API errors', async () => {
    const user = userEvent.setup()
    const nextMock = vi.fn(
      (
        _variables: void,
        options?: { onError?: (error: ApiError) => void },
      ) => {
        options?.onError?.({
          code: 'boom',
          message: 'Something failed',
          details: {},
        })
      },
    )
    nextMockHook.mockReturnValue({
      mutate: nextMock,
      isPending: false,
    })

    renderBoardPage()

    await user.click(screen.getByRole('button', { name: /^next$/i }))

    expect(
      screen.getByText(/something failed/i),
    ).toBeInTheDocument()
    expect(nextMock).toHaveBeenCalledTimes(1)
  })

  it('uses the server loader when no local history exists', async () => {
    const user = userEvent.setup()
    nextMockHook.mockReturnValue({ mutate: vi.fn(), isPending: false })

    setupLoader()

    renderBoardPage()

    await waitFor(() => {
      expect(screen.getByTestId('generation-value')).toHaveTextContent('0')
    })

    await user.click(screen.getByRole('button', { name: /^next$/i }))

    expect(screen.getByTestId('generation-value')).toHaveTextContent('0')
  })

  it('resets to the latest server state when requested', async () => {
    sessionStorage.setItem(
      'gol-board-history',
      JSON.stringify({
        'board-123': {
          entries: [{ generation: 3, state: [[0]] as BoardState }],
          currentIndex: 0,
        },
      }),
    )

    const refetch = vi.fn().mockResolvedValue({
      generation: 42,
      state: [[1]] as BoardState,
    })

    setupLoader({ refetch })

    nextMockHook.mockReturnValue({ mutate: vi.fn(), isPending: false })

    renderBoardPage()

    const resetButton = await screen.findByRole('button', {
      name: /reset to server state/i,
    })

    await userEvent.click(resetButton)

    expect(refetch).toHaveBeenCalledTimes(1)
    await waitFor(() => {
      expect(screen.getByTestId('generation-value')).toHaveTextContent('42')
    })
  })
})
