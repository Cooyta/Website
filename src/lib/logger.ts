// Logger utility for consistent logging across the app
export const logger = {
  error: (message: string, error?: Error | unknown, context?: Record<string, unknown>) => {
    const logData = {
      message,
      error: (error as Error)?.message || error,
      stack: (error as Error)?.stack,
      context,
      timestamp: new Date().toISOString(),
      url: window.location.href,
      userAgent: navigator.userAgent,
    };

    console.error('[ERROR]', logData);

    // In production, send to error reporting service
    if (import.meta.env.PROD) {
      // Example: sendToErrorService(logData);
    }
  },

  warn: (message: string, context?: Record<string, unknown>) => {
    console.warn('[WARN]', { message, context, timestamp: new Date().toISOString() });
  },

  info: (message: string, context?: Record<string, unknown>) => {
    console.log('[INFO]', { message, context, timestamp: new Date().toISOString() });
  },

  debug: (message: string, context?: Record<string, unknown>) => {
    if (import.meta.env.DEV) {
      console.debug('[DEBUG]', { message, context, timestamp: new Date().toISOString() });
    }
  },
};