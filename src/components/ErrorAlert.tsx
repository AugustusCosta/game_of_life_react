interface ErrorAlertProps {
  message: string
  onRetry?: () => void
}

export const ErrorAlert = ({ message, onRetry }: ErrorAlertProps) => (
  <div className="rounded-md border border-danger/30 bg-danger/5 p-4 text-danger">
    <div className="flex items-center justify-between">
      <p className="text-sm font-medium">{message}</p>
      {onRetry ? (
        <button
          type="button"
          className="btn btn-danger px-3 py-1 text-xs"
          onClick={onRetry}
        >
          Try again
        </button>
      ) : null}
    </div>
  </div>
)
