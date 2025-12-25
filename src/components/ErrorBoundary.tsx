// src/components/ErrorBoundary.tsx
// Global error boundary with fallback UI and recovery options

import React, { Component, ErrorInfo, ReactNode } from 'react'

interface Props {
  children: ReactNode
  fallback?: ReactNode
}

interface State {
  hasError: boolean
  error: Error | null
  errorInfo: ErrorInfo | null
  errorId: string | null
}

// Simple inline styles to avoid CSS loading issues
const styles = {
  container: {
    display: 'flex',
    minHeight: '100vh',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '1rem',
    backgroundColor: '#0a0a0a',
    color: '#fafafa',
    fontFamily: 'system-ui, -apple-system, sans-serif',
  },
  card: {
    width: '100%',
    maxWidth: '28rem',
    backgroundColor: '#171717',
    borderRadius: '0.75rem',
    border: '1px solid #262626',
    padding: '1.5rem',
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    marginBottom: '1rem',
  },
  icon: {
    width: '2rem',
    height: '2rem',
    color: '#ef4444',
  },
  title: {
    fontSize: '1.25rem',
    fontWeight: 600,
    margin: 0,
  },
  description: {
    fontSize: '0.875rem',
    color: '#a3a3a3',
    marginBottom: '1.5rem',
    lineHeight: 1.5,
  },
  errorBox: {
    backgroundColor: '#1c1c1c',
    padding: '0.75rem',
    borderRadius: '0.5rem',
    marginBottom: '1.5rem',
    border: '1px solid #ef444433',
  },
  errorText: {
    fontFamily: 'monospace',
    fontSize: '0.75rem',
    color: '#f87171',
    margin: 0,
    wordBreak: 'break-word' as const,
  },
  errorId: {
    fontSize: '0.625rem',
    color: '#525252',
    marginTop: '0.5rem',
  },
  buttonContainer: {
    display: 'flex',
    gap: '0.75rem',
  },
  button: {
    flex: 1,
    padding: '0.625rem 1rem',
    borderRadius: '0.5rem',
    fontSize: '0.875rem',
    fontWeight: 500,
    cursor: 'pointer',
    border: 'none',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem',
    transition: 'all 0.2s',
  },
  primaryButton: {
    backgroundColor: '#3b82f6',
    color: '#fff',
  },
  outlineButton: {
    backgroundColor: 'transparent',
    color: '#a3a3a3',
    border: '1px solid #404040',
  },
} as const

// Generate unique error ID for tracking
function generateErrorId(): string {
  return `ERR-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`
}

// SVG Icons as components (no external dependencies)
const AlertIcon = () => (
  <svg style={styles.icon} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
  </svg>
)

const RefreshIcon = () => (
  <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
  </svg>
)

const HomeIcon = () => (
  <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
  </svg>
)

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      errorId: null,
    }
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { 
      hasError: true, 
      error,
      errorId: generateErrorId(),
    }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({ error, errorInfo })

    // Log error for debugging (safe logging that doesn't expose to users)
    const errorLog = {
      errorId: this.state.errorId,
      message: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
      timestamp: new Date().toISOString(),
      url: window.location.href,
      userAgent: navigator.userAgent,
    }

    // In production, send to error tracking service
    if (import.meta.env.PROD) {
      // Could send to Sentry, LogRocket, etc.
      console.error('[ErrorBoundary]', errorLog)
    } else {
      console.error('[ErrorBoundary] Development error:', errorLog)
    }
  }

  handleReload = () => {
    window.location.reload()
  }

  handleGoHome = () => {
    window.location.href = '/'
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      errorId: null,
    })
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback
      }

      const isDev = import.meta.env.DEV

      return (
        <div style={styles.container}>
          <div style={styles.card}>
            <div style={styles.header}>
              <AlertIcon />
              <h1 style={styles.title}>Something went wrong</h1>
            </div>
            
            <p style={styles.description}>
              We're sorry, but something unexpected happened. Please try refreshing the page or go back to the homepage.
            </p>

            {isDev && this.state.error && (
              <div style={styles.errorBox}>
                <pre style={styles.errorText}>
                  {this.state.error.message}
                </pre>
                {this.state.errorId && (
                  <p style={styles.errorId}>Error ID: {this.state.errorId}</p>
                )}
              </div>
            )}

            {!isDev && this.state.errorId && (
              <div style={styles.errorBox}>
                <p style={{ ...styles.errorText, color: '#a3a3a3' }}>
                  If this problem persists, please contact support with this code:
                </p>
                <p style={{ ...styles.errorText, marginTop: '0.5rem' }}>
                  {this.state.errorId}
                </p>
              </div>
            )}

            <div style={styles.buttonContainer}>
              <button 
                onClick={this.handleReload}
                style={{ ...styles.button, ...styles.primaryButton }}
                onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#2563eb'}
                onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#3b82f6'}
              >
                <RefreshIcon />
                Reload Page
              </button>
              <button 
                onClick={this.handleGoHome}
                style={{ ...styles.button, ...styles.outlineButton }}
                onMouseOver={(e) => {
                  e.currentTarget.style.backgroundColor = '#262626'
                  e.currentTarget.style.color = '#fff'
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent'
                  e.currentTarget.style.color = '#a3a3a3'
                }}
              >
                <HomeIcon />
                Go Home
              </button>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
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

// Suspense fallback component with timeout detection
export const LoadingFallback = () => {
  const [showTimeout, setShowTimeout] = React.useState(false)
  const [elapsed, setElapsed] = React.useState(0)

  React.useEffect(() => {
    const startTime = Date.now()
    
    // Update elapsed time every second
    const interval = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTime) / 1000))
    }, 1000)

    // Show timeout message after 8 seconds
    const timeout = setTimeout(() => {
      setShowTimeout(true)
    }, 8000)

    return () => {
      clearInterval(interval)
      clearTimeout(timeout)
    }
  }, [])

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      backgroundColor: '#0a0a0a',
      color: '#fafafa',
      padding: '1rem',
    }}>
      <div style={{
        width: '3rem',
        height: '3rem',
        border: '3px solid #262626',
        borderTopColor: '#3b82f6',
        borderRadius: '50%',
        animation: 'spin 1s linear infinite',
      }} />
      <p style={{ marginTop: '1rem', color: '#a3a3a3', fontSize: '0.875rem' }}>
        Loading...
      </p>
      
      {showTimeout && (
        <div style={{
          marginTop: '1.5rem',
          padding: '1rem',
          backgroundColor: '#1c1c1c',
          borderRadius: '0.5rem',
          border: '1px solid #404040',
          maxWidth: '20rem',
          textAlign: 'center',
        }}>
          <p style={{ 
            color: '#fbbf24', 
            fontSize: '0.875rem',
            marginBottom: '0.5rem',
            fontWeight: 500,
          }}>
            Loading is taking longer than expected
          </p>
          <p style={{ 
            color: '#a3a3a3', 
            fontSize: '0.75rem',
            marginBottom: '1rem',
          }}>
            There might be a connection issue. Please try refreshing the page.
          </p>
          <button
            onClick={() => window.location.reload()}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#3b82f6',
              color: '#fff',
              border: 'none',
              borderRadius: '0.375rem',
              fontSize: '0.875rem',
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            Reload Page
          </button>
          {elapsed > 0 && (
            <p style={{ 
              color: '#525252', 
              fontSize: '0.625rem',
              marginTop: '0.75rem',
            }}>
              Elapsed: {elapsed}s
            </p>
          )}
        </div>
      )}
      
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}

export default ErrorBoundary
