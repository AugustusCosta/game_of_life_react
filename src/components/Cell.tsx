import type { CellValue } from '../types/board'

interface CellProps {
  value: CellValue
  onClick?: () => void
  disabled?: boolean
}

export const Cell = ({ value, onClick, disabled }: CellProps) => {
  const baseClasses =
    'aspect-square w-full min-w-0 rounded-sm border transition hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary transition-colors duration-200'
  const liveClasses = 'bg-primary border-primary shadow-inner'
  const deadClasses = 'bg-slate-50 border-slate-200'

  return (
    <button
      type="button"
      aria-label={value === 1 ? 'Live cell' : 'Dead cell'}
      aria-pressed={value === 1}
      data-cell-state={value}
      className={`${baseClasses} ${value === 1 ? liveClasses : deadClasses}`}
      onClick={onClick}
      disabled={disabled}
    />
  )
}
