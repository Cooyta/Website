import { useState, useCallback, useEffect } from 'react'

/**
 * Hook to manage loading state with timeout
 */
export function useLoadingWithTimeout(options: {
  timeoutMs?: number
  onTimeout?: () => void
} = {}) {
  const { timeoutMs = 15000, onTimeout } = options
  const [loading, setLoading] = useState(false)
  const [timedOut, setTimedOut] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const startLoading = useCallback(() => {
    setLoading(true)
    setTimedOut(false)
    setError(null)
  }, [])

  const stopLoading = useCallback(() => {
    setLoading(false)
  }, [])

  const setLoadingError = useCallback((err: string | Error) => {
    setError(typeof err === 'string' ? err : err.message)
    setLoading(false)
  }, [])

  // Handle timeout
  useEffect(() => {
    if (!loading) return

    const timeout = setTimeout(() => {
      setTimedOut(true)
      onTimeout?.()
    }, timeoutMs)

    return () => clearTimeout(timeout)
  }, [loading, timeoutMs, onTimeout])

  return {
    loading,
    timedOut,
    error,
    startLoading,
    stopLoading,
    setError: setLoadingError,
    isStuck: loading && timedOut
  }
}
