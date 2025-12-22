// Performance monitoring utility with distributed tracing
import * as Sentry from "@sentry/react";
// User journey tracking and distributed tracing
let userJourney: Array<{event: string, timestamp: number, data?: Record<string, unknown>}> = [];

const trackUserJourney = (event: string, data?: Record<string, unknown>) => {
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

// Core Web Vitals tracking
let webVitalsReported = false;

const reportWebVitals = (metric: { name: string; value: number; id: string }) => {
  if (webVitalsReported) return;
  webVitalsReported = true;

  const { name, value, id } = metric;

  console.log(`[WEB_VITAL] ${name}: ${value.toFixed(2)} (${id})`);

  // Send to monitoring service
  trackUserJourney(`web_vital_${name.toLowerCase()}`, {
    value: Math.round(value),
    id,
    timestamp: Date.now()
  });

  // Check against targets
  switch (name) {
    case 'FCP':
      if (value > 1200) console.warn('⚠️ FCP exceeded target: >1.2s');
      break;
    case 'LCP':
      if (value > 2500) console.warn('⚠️ LCP exceeded target: >2.5s');
      break;
    case 'FID':
      if (value > 100) console.warn('⚠️ FID exceeded target: >100ms');
      break;
    case 'CLS':
      if (value > 0.1) console.warn('⚠️ CLS exceeded target: >0.1');
      break;
  }
};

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

  // Initialize Core Web Vitals tracking
  initWebVitals: () => {
    if (typeof window !== 'undefined') {
      // Dynamic import to avoid bundle bloat in development
      import('web-vitals').then(({ onFCP, onLCP, onCLS }) => {
        try {
          onFCP(reportWebVitals);
          onLCP(reportWebVitals);
          onCLS(reportWebVitals);
        } catch (err) {
          console.warn('Web Vitals tracking failed:', err);
        }
      }).catch(err => {
        console.warn('Web Vitals tracking failed to load:', err);
      });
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