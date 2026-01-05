interface LoadingSpinnerProps {
  label?: string
  className?: string
}

export const LoadingSpinner = ({
  label = 'Loading...',
  className = '',
}: LoadingSpinnerProps) => (
  <div className={`flex items-center gap-2 text-sm text-slate-500 ${className}`}>
    <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
    {label}
  </div>
)
