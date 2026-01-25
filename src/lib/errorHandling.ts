// src/lib/errorHandling.ts
// Centralized error handling utility

export class ErrorHandler {
  /**
   * Handle errors consistently across the application
   * @param error - The error to handle
   * @param context - Optional context about where the error occurred
   */
  static handle(error: unknown, context?: string): void {
    const errorMessage = error instanceof Error ? error.message : String(error)
    const errorStack = error instanceof Error ? error.stack : undefined
    
    // Log to console in development
    if (import.meta.env.DEV) {
      console.error(`[ErrorHandler]${context ? ` [${context}]` : ''}:`, errorMessage)
      if (errorStack) {
        console.error('Stack:', errorStack)
      }
    }
    
    // In production, errors would be sent to Sentry (already configured in lib/sentry.ts)
    // The @sentry/react integration captures errors automatically via ErrorBoundary
  }

  /**
   * Log a warning (non-critical issue)
   */
  static warn(message: string, context?: string): void {
    if (import.meta.env.DEV) {
      console.warn(`[Warning]${context ? ` [${context}]` : ''}:`, message)
    }
  }

  /**
   * Format error for user display
   */
  static formatForUser(error: unknown): string {
    if (error instanceof Error) {
      // Don't expose internal error messages to users in production
      if (import.meta.env.PROD) {
        return 'An unexpected error occurred. Please try again.'
      }
      return error.message
    }
    return 'An unexpected error occurred.'
  }
}

// Global error handler for uncaught errors
export function setupGlobalErrorHandling() {
  // Handle unhandled promise rejections
  window.addEventListener('unhandledrejection', (event) => {
    console.error('[Unhandled Rejection]', event.reason)
    
    // Prevent the default browser behavior (logging to console twice)
    event.preventDefault()
  })

  // Handle global errors
  window.addEventListener('error', (event) => {
    console.error('[Global Error]', {
      message: event.message,
      filename: event.filename,
      lineno: event.lineno,
      colno: event.colno,
      error: event.error,
    })
  })
}