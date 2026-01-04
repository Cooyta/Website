// src/hooks/useSafeQuery.ts
// Reusable hook for safe data fetching with timeout, retry, and error handling
// This pattern prevents infinite loading states

import { useState, useEffect, useCallback, useRef } from 'react'

export interface SafeQueryOptions<T> {
  /** The async function that fetches data */
  queryFn: () => Promise<T>
  /** Timeout in milliseconds (default: 15000) */
  timeoutMs?: number
  /** Number of retry attempts (default: 2) */
  retryCount?: number
  /** Delay between retries in ms (default: 1000) */
  retryDelay?: number
  /** Whether to run the query immediately (default: true) */
  enabled?: boolean
  /** Called when query succeeds */
  onSuccess?: (data: T) => void
  /** Called when query fails after all retries */
  onError?: (error: string) => void
  /** Dependencies that trigger re-fetch */
  deps?: unknown[]
  /** Initial data (shown while loading) */
  initialData?: T
}

export interface SafeQueryResult<T> {
  /** The fetched data */
  data: T | null
  /** Whether the query is currently loading */
  loading: boolean
  /** Error message if query failed */
  error: string | null
  /** Whether the query timed out */
  timedOut: boolean
  /** Number of retries attempted */
  retryAttempts: number
  /** Manually trigger a refetch */
  refetch: () => void
  /** Reset the query state */
  reset: () => void
}

/**
 * Safe query hook with automatic timeout, retry, and error handling.
 * Prevents infinite loading states that plague many React applications.
 * 
 * @example
 * ```tsx
 * const { data, loading, error, refetch } = useSafeQuery({
 *   queryFn: async () => {
 *     const { data, error } = await supabase.from('posts').select('*')
 *     if (error) throw new Error(error.message)
 *     return data
 *   },
 *   timeoutMs: 10000,
 *   retryCount: 2,
 * })
 * ```
 */
export function useSafeQuery<T>({
  queryFn,
  timeoutMs = 15000,
  retryCount = 2,
  retryDelay = 1000,
  enabled = true,
  onSuccess,
  onError,
  deps = [],
  initialData = null as T
}: SafeQueryOptions<T>): SafeQueryResult<T> {
  const [data, setData] = useState<T | null>(initialData)
  const [loading, setLoading] = useState(enabled)
  const [error, setError] = useState<string | null>(null)
  const [timedOut, setTimedOut] = useState(false)
  const [retryAttempts, setRetryAttempts] = useState(0)
  
  // Use refs to track mounted state and prevent memory leaks
  const mountedRef = useRef(true)
  const abortControllerRef = useRef<AbortController | null>(null)
  const timeoutIdRef = useRef<NodeJS.Timeout | null>(null)

  const reset = useCallback(() => {
    setData(initialData)
    setLoading(false)
    setError(null)
    setTimedOut(false)
    setRetryAttempts(0)
  }, [initialData])

  const executeQuery = useCallback(async (attempt = 0) => {
    // Don't start if not enabled
    if (!enabled) {
      setLoading(false)
      return
    }

    // Cancel any previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }
    if (timeoutIdRef.current) {
      clearTimeout(timeoutIdRef.current)
    }

    // Create new abort controller
    abortControllerRef.current = new AbortController()

    // Reset state for new query
    if (attempt === 0) {
      setLoading(true)
      setError(null)
      setTimedOut(false)
    }
    setRetryAttempts(attempt)

    // Set timeout
    timeoutIdRef.current = setTimeout(() => {
      if (mountedRef.current) {
        console.warn('[useSafeQuery] Query timed out after', timeoutMs, 'ms')
        setTimedOut(true)
        setLoading(false)
        setError('Request timed out. Please try again.')
        onError?.('Request timed out')
        
        // Abort the request
        abortControllerRef.current?.abort()
      }
    }, timeoutMs)

    try {
      const result = await queryFn()

      // Clear timeout on success
      if (timeoutIdRef.current) {
        clearTimeout(timeoutIdRef.current)
        timeoutIdRef.current = null
      }

      // Only update state if still mounted and not aborted
      if (mountedRef.current && !abortControllerRef.current?.signal.aborted) {
        setData(result)
        setError(null)
        setTimedOut(false)
        setLoading(false)
        onSuccess?.(result)
      }
    } catch (err) {
      // Clear timeout
      if (timeoutIdRef.current) {
        clearTimeout(timeoutIdRef.current)
        timeoutIdRef.current = null
      }

      // Ignore abort errors (we caused them)
      if (err instanceof DOMException && err.name === 'AbortError') {
        return
      }

      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred'

      // Only update state if still mounted
      if (mountedRef.current) {
        // Retry if we have attempts left
        if (attempt < retryCount) {
          console.log(`[useSafeQuery] Retrying (${attempt + 1}/${retryCount})...`)
          setTimeout(() => {
            if (mountedRef.current) {
              executeQuery(attempt + 1)
            }
          }, retryDelay * (attempt + 1)) // Exponential backoff
        } else {
          // All retries exhausted
          console.error('[useSafeQuery] Query failed after', retryCount, 'retries:', errorMessage)
          setError(errorMessage)
          setLoading(false)
          onError?.(errorMessage)
        }
      }
    }
  }, [queryFn, timeoutMs, retryCount, retryDelay, enabled, onSuccess, onError])

  // Initial fetch and re-fetch on dependency change
  useEffect(() => {
    mountedRef.current = true
    executeQuery()

    return () => {
      mountedRef.current = false
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
      if (timeoutIdRef.current) {
        clearTimeout(timeoutIdRef.current)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, ...deps])

  const refetch = useCallback(() => {
    executeQuery(0)
  }, [executeQuery])

  return {
    data,
    loading,
    error,
    timedOut,
    retryAttempts,
    refetch,
    reset
  }
}

/**
 * Hook for paginated queries with safe loading
 */
export interface PaginatedQueryOptions<T> extends Omit<SafeQueryOptions<T[]>, 'queryFn'> {
  queryFn: (page: number, pageSize: number) => Promise<{ data: T[]; hasMore: boolean }>
  pageSize?: number
}

export interface PaginatedQueryResult<T> extends Omit<SafeQueryResult<T[]>, 'data'> {
  data: T[]
  hasMore: boolean
  loadMore: () => void
  page: number
}

export function useSafePaginatedQuery<T>({
  queryFn,
  pageSize = 20,
  timeoutMs = 15000,
  retryCount = 2,
  retryDelay = 1000,
  enabled = true,
  onSuccess,
  onError,
  deps = []
}: PaginatedQueryOptions<T>): PaginatedQueryResult<T> {
  const [data, setData] = useState<T[]>([])
  const [loading, setLoading] = useState(enabled)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [timedOut, setTimedOut] = useState(false)
  const [hasMore, setHasMore] = useState(true)
  const [page, setPage] = useState(0)
  const [retryAttempts, setRetryAttempts] = useState(0)

  const mountedRef = useRef(true)
  const timeoutIdRef = useRef<NodeJS.Timeout | null>(null)

  const fetchPage = useCallback(async (pageNum: number, isLoadMore = false) => {
    if (!enabled) {
      setLoading(false)
      return
    }

    if (isLoadMore) {
      setLoadingMore(true)
    } else {
      setLoading(true)
      setData([])
      setPage(0)
    }
    setError(null)
    setTimedOut(false)

    // Set timeout
    timeoutIdRef.current = setTimeout(() => {
      if (mountedRef.current) {
        setTimedOut(true)
        setLoading(false)
        setLoadingMore(false)
        setError('Request timed out')
      }
    }, timeoutMs)

    try {
      const result = await queryFn(pageNum, pageSize)

      if (timeoutIdRef.current) {
        clearTimeout(timeoutIdRef.current)
      }

      if (mountedRef.current) {
        if (isLoadMore) {
          setData(prev => [...prev, ...result.data])
        } else {
          setData(result.data)
        }
        setHasMore(result.hasMore)
        setPage(pageNum)
        setLoading(false)
        setLoadingMore(false)
        onSuccess?.(result.data)
      }
    } catch (err) {
      if (timeoutIdRef.current) {
        clearTimeout(timeoutIdRef.current)
      }

      const errorMessage = err instanceof Error ? err.message : 'Failed to load data'

      if (mountedRef.current) {
        setError(errorMessage)
        setLoading(false)
        setLoadingMore(false)
        onError?.(errorMessage)
      }
    }
  }, [queryFn, pageSize, timeoutMs, enabled, onSuccess, onError])

  useEffect(() => {
    mountedRef.current = true
    fetchPage(0, false)

    return () => {
      mountedRef.current = false
      if (timeoutIdRef.current) {
        clearTimeout(timeoutIdRef.current)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, ...deps])

  const loadMore = useCallback(() => {
    if (!loadingMore && hasMore) {
      fetchPage(page + 1, true)
    }
  }, [fetchPage, page, loadingMore, hasMore])

  const refetch = useCallback(() => {
    fetchPage(0, false)
  }, [fetchPage])

  const reset = useCallback(() => {
    setData([])
    setPage(0)
    setHasMore(true)
    setLoading(false)
    setLoadingMore(false)
    setError(null)
    setTimedOut(false)
  }, [])

  return {
    data,
    loading: loading || loadingMore,
    error,
    timedOut,
    hasMore,
    page,
    retryAttempts,
    loadMore,
    refetch,
    reset
  }
}
