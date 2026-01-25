// src/hooks/usePerformance.ts
// Performance optimization hooks

import { 
  useState, 
  useEffect, 
  useRef, 
  useCallback, 
  useMemo,
  DependencyList
} from 'react'

/**
 * Debounced value hook
 * Delays updating the value until after the specified delay
 */
export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value)

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    return () => {
      clearTimeout(timer)
    }
  }, [value, delay])

  return debouncedValue
}

/**
 * Debounced callback hook
 * Returns a debounced version of the callback
 */
export function useDebouncedCallback<T extends (...args: unknown[]) => unknown>(
  callback: T,
  delay: number,
  deps: DependencyList = []
): T {
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)
  const callbackRef = useRef(callback)

  // Update callback ref when it changes
  useEffect(() => {
    callbackRef.current = callback
  }, [callback])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  return useCallback(
    ((...args: Parameters<T>) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
      timeoutRef.current = setTimeout(() => {
        callbackRef.current(...args)
      }, delay)
    }) as T,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [delay, ...deps]
  )
}

/**
 * Throttled callback hook
 * Limits callback execution to once per specified interval
 */
export function useThrottledCallback<T extends (...args: unknown[]) => unknown>(
  callback: T,
  interval: number,
  deps: DependencyList = []
): T {
  const lastRunRef = useRef<number>(0)
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)
  const callbackRef = useRef(callback)

  useEffect(() => {
    callbackRef.current = callback
  }, [callback])

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  return useCallback(
    ((...args: Parameters<T>) => {
      const now = Date.now()
      const timeSinceLastRun = now - lastRunRef.current

      if (timeSinceLastRun >= interval) {
        lastRunRef.current = now
        callbackRef.current(...args)
      } else {
        // Schedule for end of interval
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current)
        }
        timeoutRef.current = setTimeout(() => {
          lastRunRef.current = Date.now()
          callbackRef.current(...args)
        }, interval - timeSinceLastRun)
      }
    }) as T,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [interval, ...deps]
  )
}

/**
 * Request deduplication hook
 * Prevents duplicate concurrent requests for the same key
 */
const pendingRequests = new Map<string, Promise<unknown>>()

export function useDeduplicatedRequest<T>(
  key: string,
  fetcher: () => Promise<T>,
  deps: DependencyList = []
): {
  data: T | null
  loading: boolean
  error: Error | null
  refetch: () => void
} {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      // Check if request is already pending
      let promise = pendingRequests.get(key)
      
      if (!promise) {
        // Create new request
        promise = fetcher()
        pendingRequests.set(key, promise)
        
        // Remove from pending after completion
        promise.finally(() => {
          pendingRequests.delete(key)
        })
      }

      const result = await promise
      setData(result)
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)))
    } finally {
      setLoading(false)
    }
  }, [key, fetcher])

  useEffect(() => {
    fetchData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchData, ...deps])

  return {
    data,
    loading,
    error,
    refetch: fetchData,
  }
}

/**
 * Intersection observer hook for lazy loading
 */
export function useIntersectionObserver(
  options: IntersectionObserverInit = {}
): [React.RefObject<HTMLDivElement>, boolean] {
  const elementRef = useRef<HTMLDivElement>(null)
  const [isIntersecting, setIsIntersecting] = useState(false)

  useEffect(() => {
    const element = elementRef.current
    if (!element) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsIntersecting(entry.isIntersecting)
      },
      {
        rootMargin: '50px',
        threshold: 0.1,
        ...options,
      }
    )

    observer.observe(element)

    return () => observer.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options.rootMargin, options.threshold])

  return [elementRef, isIntersecting]
}

/**
 * Previous value hook for comparison
 */
export function usePrevious<T>(value: T): T | undefined {
  const ref = useRef<T>()
  
  useEffect(() => {
    ref.current = value
  }, [value])
  
  return ref.current
}

/**
 * Stable callback hook - callback identity doesn't change
 */
export function useStableCallback<T extends (...args: unknown[]) => unknown>(callback: T): T {
  const callbackRef = useRef(callback)
  
  useEffect(() => {
    callbackRef.current = callback
  }, [callback])

  return useCallback(
    ((...args: Parameters<T>) => callbackRef.current(...args)) as T,
    []
  )
}

/**
 * Memoized async function hook
 * Caches results based on arguments
 */
export function useMemoizedAsync<T extends (...args: unknown[]) => Promise<unknown>>(
  fn: T,
  cacheTime: number = 60000 // 1 minute default
): T {
  const cacheRef = useRef<Map<string, { data: unknown; timestamp: number }>>(new Map())

  return useCallback(
    (async (...args: Parameters<T>) => {
      const key = JSON.stringify(args)
      const cached = cacheRef.current.get(key)
      const now = Date.now()

      if (cached && now - cached.timestamp < cacheTime) {
        return cached.data
      }

      const result = await fn(...args)
      cacheRef.current.set(key, { data: result, timestamp: now })
      
      // Clean up old entries periodically
      if (cacheRef.current.size > 100) {
        const entries = Array.from(cacheRef.current.entries())
        entries
          .filter(([_, v]) => now - v.timestamp > cacheTime)
          .forEach(([k]) => cacheRef.current.delete(k))
      }

      return result
    }) as T,
    [fn, cacheTime]
  )
}

/**
 * Media query hook for responsive rendering
 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia(query).matches
    }
    return false
  })

  useEffect(() => {
    const mediaQuery = window.matchMedia(query)
    
    const handler = (event: MediaQueryListEvent) => {
      setMatches(event.matches)
    }

    mediaQuery.addEventListener('change', handler)
    
    // Set initial value
    setMatches(mediaQuery.matches)

    return () => mediaQuery.removeEventListener('change', handler)
  }, [query])

  return matches
}

/**
 * Idle callback hook for non-critical updates
 */
export function useIdleCallback(
  callback: () => void,
  deps: DependencyList = []
): void {
  useEffect(() => {
    if ('requestIdleCallback' in window) {
      const id = requestIdleCallback(callback, { timeout: 2000 })
      return () => cancelIdleCallback(id)
    } else {
      // Fallback for Safari
      const id = setTimeout(callback, 1)
      return () => clearTimeout(id)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

/**
 * Render count hook for debugging
 */
export function useRenderCount(componentName: string): number {
  const renderCount = useRef(0)
  renderCount.current += 1

  if (process.env.NODE_ENV === 'development') {
    console.debug(`[Render] ${componentName}: ${renderCount.current}`)
  }

  return renderCount.current
}

