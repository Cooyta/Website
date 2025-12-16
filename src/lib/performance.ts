// Performance monitoring utility
import * as Sentry from "@sentry/react";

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
      tags: context,
    });
  },

  trackUserAction: (action: string, properties?: Record<string, unknown>) => {
    // Sentry.metrics.increment(`user_action.${action}`, 1, {
    //   tags: properties,
    // });
  },
};