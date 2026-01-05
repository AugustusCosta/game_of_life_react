import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RouterProvider, createMemoryRouter } from 'react-router-dom'
import { vi } from 'vitest'
import { HomePage } from '../HomePage'
import { useCreateBoard } from '../../hooks/useCreateBoard'
import type { BoardState } from '../../types/board'

vi.mock('../../hooks/useCreateBoard', () => ({
  useCreateBoard: vi.fn(),
}))

const renderWithRouter = () => {
  const router = createMemoryRouter(
    [
      { path: '/', element: <HomePage /> },
      { path: '/boards/:id', element: <div>Board</div> },
    ],
    { initialEntries: ['/'] },
  )

  render(<RouterProvider router={router} />)
  return router
}

describe('HomePage', () => {
  beforeEach(() => {
    sessionStorage.clear()
  })

  it('toggles cells and submits the board state', async () => {
    const user = userEvent.setup()
    const mutate = vi.fn(
      (state: BoardState, options?: { onSuccess?: (data: any) => void }) => {
        options?.onSuccess?.({ id: 'board-123', generation: 0, state })
      },
    )
    ;(useCreateBoard as unknown as vi.Mock).mockReturnValue({
      mutate,
      isPending: false,
    })

    const router = renderWithRouter()
    const cells = screen.getAllByRole('button', { name: /dead cell/i })
    expect(cells[0]).toHaveAttribute('aria-pressed', 'false')

    await user.click(cells[0])
    expect(cells[0]).toHaveAttribute('aria-pressed', 'true')

    await user.click(screen.getByRole('button', { name: /create board/i }))

    expect(mutate).toHaveBeenCalledTimes(1)
    const sentState = mutate.mock.calls[0][0] as BoardState
    expect(sentState[0][0]).toBe(1)

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/boards/board-123')
    })
  })

  it('validates dimensions before submitting', async () => {
    const user = userEvent.setup()
    const mutate = vi.fn()
    ;(useCreateBoard as unknown as vi.Mock).mockReturnValue({
      mutate,
      isPending: false,
    })

    renderWithRouter()

    const rowsInput = screen.getByLabelText(/rows/i)
    fireEvent.change(rowsInput, { target: { value: '0' } })

    await user.click(screen.getByRole('button', { name: /create board/i }))

    expect(
      screen.getByText(/rows and columns must be greater than zero/i),
    ).toBeInTheDocument()
    expect(mutate).not.toHaveBeenCalled()
  })
})
