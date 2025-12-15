// Performance monitoring utility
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
      console.log(`[PERF] ${name}: ${measure.duration.toFixed(2)}ms`);
    }
  },

  measureRender: (componentName: string, startTime: number) => {
    const duration = performance.now() - startTime;
    console.log(`[RENDER] ${componentName}: ${duration.toFixed(2)}ms`);
  },
};