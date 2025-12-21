// Performance monitoring utility with distributed tracing
import * as Sentry from "@sentry/react";
// User journey tracking and distributed tracing
let userJourney: Array<{event: string, timestamp: number, data?: any}> = [];

const trackUserJourney = (event: string, data?: any) => {
  userJourney.push({
    event,
    timestamp: Date.now(),
    data
  });

  // Keep only last 100 events to avoid memory issues
  if (userJourney.length > 100) {
    userJourney = userJourney.slice(-100);
  }

  // Send to monitoring in production
  if (import.meta.env.PROD) {
    console.log(`[Journey] ${event}:`, data);
  }
};

// Track page views and route changes
if (typeof window !== 'undefined') {
  let currentPath = window.location.pathname;

  const trackPageView = () => {
    trackUserJourney('page_view', {
      path: window.location.pathname,
      referrer: document.referrer,
      userAgent: navigator.userAgent
    });
  };

  // Initial page load
  trackPageView();

  // Listen for navigation changes
  const originalPushState = window.history.pushState;
  window.history.pushState = function(state, title, url) {
    originalPushState.call(this, state, title, url);
    if (url && typeof url === 'string' && url !== currentPath) {
      currentPath = url;
      trackPageView();
    }
  };
}

export const performanceMonitor = {
  start: (name: string) => {
    if (typeof window !== 'undefined' && window.performance) {
      window.performance.mark(`${name}-start`);
    }
  },

  end: (name: string) => {
    if (typeof window !== 'undefined' && window.performance) {
      window.performance.mark(`${name}-end`);
      window.performance.measure(name, `${name}-start`, `${name}-end`);
      const measure = window.performance.getEntriesByName(name)[0];
      const duration = measure.duration;

      console.log(`[PERF] ${name}: ${duration.toFixed(2)}ms`);

      // Send to Sentry if duration is significant (>100ms)
      // if (duration > 100) {
      //   Sentry.metrics.increment(`performance.${name}`, duration, {
      //     unit: 'millisecond',
      //   });
      // }
    }
  },

  measureRender: (componentName: string, startTime: number) => {
    const duration = performance.now() - startTime;
    console.log(`[RENDER] ${componentName}: ${duration.toFixed(2)}ms`);

    // Track slow renders
    // if (duration > 16.67) { // Slower than 60fps
    //   Sentry.metrics.increment(`render.slow.${componentName}`, duration, {
    //     unit: 'millisecond',
    //   });
    // }
  },

  trackError: (error: Error, context?: Record<string, unknown>) => {
    console.error('[ERROR]', error);
    Sentry.captureException(error, {
      extra: context,
    });
  },

  trackUserAction: (action: string, properties?: Record<string, unknown>) => {
    trackUserJourney(`user_action_${action}`, properties);
    // Additional tracking can be added here
  },

  getUserJourney: () => {
    return [...userJourney];
  },

  clearUserJourney: () => {
    userJourney = [];
  },
};