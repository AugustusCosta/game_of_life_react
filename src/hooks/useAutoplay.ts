import { useCallback, useEffect, useRef } from 'react'

interface UseAutoplayOptions {
  enabled: boolean
  interval?: number
  onTick: () => void
}

export const useAutoplay = ({
  enabled,
  interval = 500,
  onTick,
}: UseAutoplayOptions) => {
  const savedCallback = useRef(onTick)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    savedCallback.current = onTick
  }, [onTick])

  const stop = useCallback(() => {
    if (timerRef.current !== null) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!enabled) {
      stop()
      return undefined
    }
    timerRef.current = window.setInterval(() => {
      savedCallback.current()
    }, interval)
    return () => stop()
  }, [enabled, interval, stop])

  return { stop }
}
