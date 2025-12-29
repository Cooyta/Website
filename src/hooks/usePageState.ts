// src/hooks/usePageState.ts
// State machine for page loading states - ensures pages NEVER get stuck

import { useState, useCallback, useEffect, useRef } from 'react'

/**
 * Valid page states - NO OTHER STATES ALLOWED
 */
export type PageState =
  | 'unauthenticated'     // User not logged in
  | 'onboarding_required' // User logged in but needs onboarding
  | 'loading'             // Data is being fetched
  | 'ready'               // Data loaded, page ready
  | 'error'               // Something went wrong
  | 'timeout'             // Loading took too long

interface PageStateConfig {
  /** Timeout in ms before transitioning to 'timeout' state (default: 15000) */
  timeoutMs?: number
  /** Initial state (default: 'loading') */
  initialState?: PageState
}

interface PageStateResult {
  state: PageState
  error: string | null
  elapsedMs: number
  
  // State transitions
  setLoading: () => void
  setReady: () => void
  setError: (error: string | Error) => void
  setUnauthenticated: () => void
  setOnboardingRequired: () => void
  reset: () => void
  
  // Convenience booleans
  isLoading: boolean
  isReady: boolean
  isError: boolean
  isTimeout: boolean
  isUnauthenticated: boolean
  needsOnboarding: boolean
  
  // Should show content (ready state only)
  shouldRenderContent: boolean
}

/**
 * State machine hook for managing page loading states.
 * 
 * GUARANTEES:
 * - Page is ALWAYS in one of the defined states
 * - Loading state has automatic timeout
 * - Error state is explicitly set, never hidden
 * 
 * Usage:
 * ```tsx
 * const page = usePageState({ timeoutMs: 10000 })
 * 
 * useEffect(() => {
 *   if (!user) {
 *     page.setUnauthenticated()
 *     return
 *   }
 *   
 *   fetchData()
 *     .then(() => page.setReady())
 *     .catch((err) => page.setError(err))
 * }, [user])
 * 
 * if (page.isUnauthenticated) return <Navigate to="/login" />
 * if (page.isLoading || page.isTimeout) return <LoadingWithTimeout ... />
 * if (page.isError) return <ErrorState error={page.error} />
 * 
 * return <PageContent />
 * ```
 */
export function usePageState(config: PageStateConfig = {}): PageStateResult {
  const { timeoutMs = 15000, initialState = 'loading' } = config
  
  const [state, setState] = useState<PageState>(initialState)
  const [error, setErrorMessage] = useState<string | null>(null)
  const [elapsedMs, setElapsedMs] = useState(0)
  
  const startTimeRef = useRef<number | null>(null)
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  
  // Cleanup function
  const clearTimers = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [])
  
  // Start loading timer
  const startLoadingTimer = useCallback(() => {
    clearTimers()
    startTimeRef.current = Date.now()
    setElapsedMs(0)
    
    // Track elapsed time
    intervalRef.current = setInterval(() => {
      if (startTimeRef.current) {
        setElapsedMs(Date.now() - startTimeRef.current)
      }
    }, 1000)
    
    // Set timeout
    timeoutRef.current = setTimeout(() => {
      setState(prev => prev === 'loading' ? 'timeout' : prev)
    }, timeoutMs)
  }, [timeoutMs, clearTimers])
  
  // State transition functions
  const setLoading = useCallback(() => {
    setState('loading')
    setErrorMessage(null)
    startLoadingTimer()
  }, [startLoadingTimer])
  
  const setReady = useCallback(() => {
    clearTimers()
    setState('ready')
    setErrorMessage(null)
  }, [clearTimers])
  
  const setError = useCallback((err: string | Error) => {
    clearTimers()
    setState('error')
    setErrorMessage(typeof err === 'string' ? err : err.message)
  }, [clearTimers])
  
  const setUnauthenticated = useCallback(() => {
    clearTimers()
    setState('unauthenticated')
    setErrorMessage(null)
  }, [clearTimers])
  
  const setOnboardingRequired = useCallback(() => {
    clearTimers()
    setState('onboarding_required')
    setErrorMessage(null)
  }, [clearTimers])
  
  const reset = useCallback(() => {
    clearTimers()
    setState(initialState)
    setErrorMessage(null)
    setElapsedMs(0)
    startTimeRef.current = null
  }, [initialState, clearTimers])
  
  // Start timer on initial loading state
  useEffect(() => {
    if (state === 'loading' && !startTimeRef.current) {
      startLoadingTimer()
    }
    return clearTimers
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  
  // Cleanup on unmount
  useEffect(() => {
    return clearTimers
  }, [clearTimers])
  
  return {
    state,
    error: error,
    elapsedMs,
    
    setLoading,
    setReady,
    setError,
    setUnauthenticated,
    setOnboardingRequired,
    reset,
    
    isLoading: state === 'loading',
    isReady: state === 'ready',
    isError: state === 'error',
    isTimeout: state === 'timeout',
    isUnauthenticated: state === 'unauthenticated',
    needsOnboarding: state === 'onboarding_required',
    
    shouldRenderContent: state === 'ready'
  }
}

/**
 * Helper to derive page state from auth/profile context
 */
export function derivePageState(params: {
  authLoading: boolean
  profileLoading: boolean
  user: unknown | null
  profile: unknown | null
  profileError: string | null
  dataLoading?: boolean
  dataError?: string | null
}): PageState {
  const { authLoading, profileLoading, user, profile, profileError, dataLoading, dataError } = params
  
  // Check auth first
  if (authLoading || profileLoading) return 'loading'
  if (!user) return 'unauthenticated'
  
  // Check profile
  if (profileError) return 'error'
  if (!profile) return 'onboarding_required'
  
  // Check data loading
  if (dataLoading) return 'loading'
  if (dataError) return 'error'
  
  return 'ready'
}
