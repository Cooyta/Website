// src/lib/safeFetch.ts
// Safe fetch wrapper with timeout, retry, and structured error handling

export interface SafeFetchResult<T> {
  data: T | null
  error: string | null
  status: 'success' | 'error' | 'timeout'
}

export interface SafeFetchOptions {
  timeoutMs?: number
  retries?: number
  retryDelayMs?: number
  onRetry?: (attempt: number, error: Error) => void
}

const DEFAULT_TIMEOUT = 10000 // 10 seconds
const DEFAULT_RETRIES = 2
const DEFAULT_RETRY_DELAY = 1000

/**
 * Wraps any async function with timeout, retry, and error handling
 */
export async function safeFetch<T>(
  fn: () => Promise<T>,
  options: SafeFetchOptions = {}
): Promise<SafeFetchResult<T>> {
  const {
    timeoutMs = DEFAULT_TIMEOUT,
    retries = DEFAULT_RETRIES,
    retryDelayMs = DEFAULT_RETRY_DELAY,
    onRetry
  } = options

  let lastError: Error | null = null

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      // Create timeout promise
      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => {
          reject(new Error(`Request timed out after ${timeoutMs}ms`))
        }, timeoutMs)
      })

      // Race between fetch and timeout
      const result = await Promise.race([fn(), timeoutPromise])

      return {
        data: result,
        error: null,
        status: 'success'
      }
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err))
      
      // Check if it's a timeout
      if (lastError.message.includes('timed out')) {
        console.warn(`[safeFetch] Timeout on attempt ${attempt + 1}/${retries + 1}`)
        if (attempt === retries) {
          return {
            data: null,
            error: lastError.message,
            status: 'timeout'
          }
        }
      }

      // Log retry
      if (attempt < retries) {
        console.warn(`[safeFetch] Attempt ${attempt + 1} failed, retrying in ${retryDelayMs}ms:`, lastError.message)
        onRetry?.(attempt + 1, lastError)
        await sleep(retryDelayMs * Math.pow(2, attempt)) // Exponential backoff
      }
    }
  }

  return {
    data: null,
    error: lastError?.message || 'Unknown error',
    status: 'error'
  }
}

/**
 * Helper to add timeout to any promise
 */
export function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  errorMessage = 'Operation timed out'
): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error(errorMessage)), timeoutMs)
    })
  ])
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

/**
 * Parse Supabase errors into user-friendly messages
 */
export function parseSupabaseError(error: unknown): string {
  if (!error) return 'Unknown error'
  
  const message = error instanceof Error 
    ? error.message 
    : typeof error === 'object' && 'message' in error 
      ? String((error as { message: unknown }).message)
      : String(error)
  
  // Map common Supabase errors to user-friendly messages
  if (message.includes('PGRST116')) return 'Data not found'
  if (message.includes('JWTExpired')) return 'Session expired. Please log in again.'
  if (message.includes('network')) return 'Network error. Check your connection.'
  if (message.includes('fetch')) return 'Connection failed. Please try again.'
  if (message.includes('timeout') || message.includes('timed out')) return 'Request timed out. Please try again.'
  if (message.includes('23505')) return 'This record already exists.'
  if (message.includes('permission denied') || message.includes('42501')) return 'You don\'t have permission to do this.'
  
  return message
}
