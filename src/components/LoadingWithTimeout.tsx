// src/components/LoadingWithTimeout.tsx
// Loading component with automatic timeout and retry functionality

import { useState, useEffect, useCallback } from 'react'
import { Loader2, RefreshCw, AlertCircle, WifiOff } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export type LoadingState = 
  | 'loading'
  | 'timeout'
  | 'error'
  | 'offline'

interface LoadingWithTimeoutProps {
  /** Current loading state */
  loading: boolean
  /** Error message if any */
  error?: string | null
  /** Timeout in milliseconds before showing timeout UI (default: 15000) */
  timeoutMs?: number
  /** Callback when user clicks retry */
  onRetry?: () => void
  /** Custom loading message */
  loadingMessage?: string
  /** Size variant */
  size?: 'sm' | 'md' | 'lg'
  /** Additional class names */
  className?: string
  /** Children to render when not loading */
  children?: React.ReactNode
}

export function LoadingWithTimeout({
  loading,
  error,
  timeoutMs = 15000,
  onRetry,
  loadingMessage = 'Loading...',
  size = 'md',
  className,
  children
}: LoadingWithTimeoutProps) {
  const [state, setState] = useState<LoadingState>('loading')
  const [elapsed, setElapsed] = useState(0)

  // Track online status
  const [isOnline, setIsOnline] = useState(navigator.onLine)

  useEffect(() => {
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)
    
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  // Handle state transitions
  useEffect(() => {
    if (!loading) {
      setState('loading') // Reset for next load
      setElapsed(0)
      return
    }

    if (!isOnline) {
      setState('offline')
      return
    }

    if (error) {
      setState('error')
      return
    }

    setState('loading')

    // Start elapsed timer
    const startTime = Date.now()
    const interval = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTime) / 1000))
    }, 1000)

    // Set timeout
    const timeout = setTimeout(() => {
      if (loading) {
        setState('timeout')
      }
    }, timeoutMs)

    return () => {
      clearInterval(interval)
      clearTimeout(timeout)
    }
  }, [loading, error, timeoutMs, isOnline])

  // Move useCallback BEFORE any early returns to comply with Rules of Hooks
  const handleRetry = useCallback(() => {
    setState('loading')
    setElapsed(0)
    onRetry?.()
  }, [onRetry])

  // If not loading, render children
  if (!loading && !error) {
    return <>{children}</>
  }

  const sizeClasses = {
    sm: 'py-8',
    md: 'py-12',
    lg: 'py-20'
  }

  const iconSizes = {
    sm: 'h-6 w-6',
    md: 'h-8 w-8',
    lg: 'h-12 w-12'
  }

  return (
    <div className={cn(
      'flex flex-col items-center justify-center w-full',
      sizeClasses[size],
      className
    )}>
      {state === 'loading' && (
        <>
          <Loader2 className={cn(iconSizes[size], 'animate-spin text-primary mb-4')} />
          <p className="text-muted-foreground text-sm">{loadingMessage}</p>
          {elapsed > 5 && (
            <p className="text-muted-foreground text-xs mt-2">
              Taking longer than expected... ({elapsed}s)
            </p>
          )}
        </>
      )}

      {state === 'timeout' && (
        <>
          <AlertCircle className={cn(iconSizes[size], 'text-yellow-500 mb-4')} />
          <p className="text-foreground font-medium mb-2">Loading is taking too long</p>
          <p className="text-muted-foreground text-sm mb-4 text-center max-w-sm">
            This might be a connection issue. Please check your internet and try again.
          </p>
          {onRetry && (
            <Button onClick={handleRetry} variant="outline" size="sm">
              <RefreshCw className="h-4 w-4 mr-2" />
              Retry
            </Button>
          )}
        </>
      )}

      {state === 'error' && (
        <>
          <AlertCircle className={cn(iconSizes[size], 'text-destructive mb-4')} />
          <p className="text-foreground font-medium mb-2">Something went wrong</p>
          <p className="text-muted-foreground text-sm mb-4 text-center max-w-sm">
            {error || 'An unexpected error occurred. Please try again.'}
          </p>
          {onRetry && (
            <Button onClick={handleRetry} variant="outline" size="sm">
              <RefreshCw className="h-4 w-4 mr-2" />
              Try Again
            </Button>
          )}
        </>
      )}

      {state === 'offline' && (
        <>
          <WifiOff className={cn(iconSizes[size], 'text-muted-foreground mb-4')} />
          <p className="text-foreground font-medium mb-2">You're offline</p>
          <p className="text-muted-foreground text-sm mb-4 text-center max-w-sm">
            Please check your internet connection and try again.
          </p>
          {onRetry && (
            <Button onClick={handleRetry} variant="outline" size="sm">
              <RefreshCw className="h-4 w-4 mr-2" />
              Retry
            </Button>
          )}
        </>
      )}
    </div>
  )
}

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
