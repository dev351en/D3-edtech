/**
 * Web Vitals tracking for Core Web Vitals (LCP, CLS, INP, FCP, TTFB)
 * Reports to console in development, can be extended to send to analytics endpoint.
 */

export interface WebVitalMetric {
  name: 'LCP' | 'CLS' | 'INP' | 'FCP' | 'TTFB';
  value: number;
  rating: 'good' | 'needs-improvement' | 'poor';
  delta: number;
  id: string;
  navigationType: string;
}

const thresholds: Record<WebVitalMetric['name'], { good: number; poor: number }> = {
  LCP: { good: 2500, poor: 4000 },
  CLS: { good: 0.1, poor: 0.25 },
  INP: { good: 200, poor: 500 },
  FCP: { good: 1800, poor: 3000 },
  TTFB: { good: 800, poor: 1800 },
};

function getRating(name: WebVitalMetric['name'], value: number): WebVitalMetric['rating'] {
  const t = thresholds[name];
  if (value <= t.good) return 'good';
  if (value >= t.poor) return 'poor';
  return 'needs-improvement';
}

function sendToAnalytics(metric: WebVitalMetric) {
  // In development, log to console
  if (import.meta.env.DEV) {
    const style = metric.rating === 'good' ? 'color: green' : metric.rating === 'needs-improvement' ? 'color: orange' : 'color: red';
    console.log(
      `%c[Web Vitals] ${metric.name}: ${metric.value.toFixed(2)}ms (${metric.rating})`,
      style,
      metric
    );
  }

  // In production, send to analytics endpoint
  // Example: fetch('/api/analytics/vitals', { method: 'POST', body: JSON.stringify(metric) })
}

export function initWebVitals() {
  if (typeof window === 'undefined') return;

  // Check if PerformanceObserver is supported
  if (!('PerformanceObserver' in window)) return;

  // LCP - Largest Contentful Paint
  try {
    const lcpObserver = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      const lastEntry = entries[entries.length - 1] as PerformanceEntry & { size?: number; startTime: number };
      if (lastEntry) {
        const metric: WebVitalMetric = {
          name: 'LCP',
          value: lastEntry.startTime,
          rating: getRating('LCP', lastEntry.startTime),
          delta: lastEntry.startTime,
          id: crypto.randomUUID(),
          navigationType: performance.navigation.type.toString(),
        };
        sendToAnalytics(metric);
      }
    });
    lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true });
  } catch {
    // LCP not supported
  }

  // CLS - Cumulative Layout Shift
  try {
    let clsValue = 0;
    let clsEntries: PerformanceEntry[] = [];
    const clsObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (!(entry as any).hadRecentInput) {
          clsValue += (entry as any).value;
          clsEntries.push(entry);
        }
      }
    });
    clsObserver.observe({ type: 'layout-shift', buffered: true });

    // Report CLS when page is hidden or unloaded
    const reportCLS = () => {
      if (clsEntries.length > 0) {
        const metric: WebVitalMetric = {
          name: 'CLS',
          value: clsValue,
          rating: getRating('CLS', clsValue),
          delta: clsValue,
          id: crypto.randomUUID(),
          navigationType: performance.navigation.type.toString(),
        };
        sendToAnalytics(metric);
      }
    };
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') reportCLS();
    });
    window.addEventListener('beforeunload', reportCLS);
  } catch {
    // CLS not supported
  }

  // INP - Interaction to Next Paint
  try {
    let inpValue = 0;
    const inpObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.entryType === 'event') {
          const eventEntry = entry as PerformanceEventTiming;
          const inp = eventEntry.processingStart - eventEntry.startTime;
          if (inp > inpValue) inpValue = inp;
        }
      }
    });
    // durationThreshold is not in standard types but supported by browsers
    inpObserver.observe({ type: 'event', buffered: true, durationThreshold: 16 } as PerformanceObserverInit);

    const reportINP = () => {
      if (inpValue > 0) {
        const metric: WebVitalMetric = {
          name: 'INP',
          value: inpValue,
          rating: getRating('INP', inpValue),
          delta: inpValue,
          id: crypto.randomUUID(),
          navigationType: performance.navigation.type.toString(),
        };
        sendToAnalytics(metric);
      }
    };
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') reportINP();
    });
    window.addEventListener('beforeunload', reportINP);
  } catch {
    // INP not supported
  }

  // FCP - First Contentful Paint
  try {
    const fcpObserver = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      const fcpEntry = entries.find((e) => e.name === 'first-contentful-paint');
      if (fcpEntry) {
        const metric: WebVitalMetric = {
          name: 'FCP',
          value: fcpEntry.startTime,
          rating: getRating('FCP', fcpEntry.startTime),
          delta: fcpEntry.startTime,
          id: crypto.randomUUID(),
          navigationType: performance.navigation.type.toString(),
        };
        sendToAnalytics(metric);
      }
    });
    fcpObserver.observe({ type: 'paint', buffered: true });
  } catch {
    // FCP not supported
  }

  // TTFB - Time to First Byte
  try {
    const navEntry = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    if (navEntry) {
      const ttfb = navEntry.responseStart - navEntry.requestStart;
      const metric: WebVitalMetric = {
        name: 'TTFB',
        value: ttfb,
        rating: getRating('TTFB', ttfb),
        delta: ttfb,
        id: crypto.randomUUID(),
        navigationType: navEntry.type,
      };
      sendToAnalytics(metric);
    }
  } catch {
    // TTFB not available
  }
}

/**
 * Hook to initialize Web Vitals tracking in a React component
 */
export function useWebVitals() {
  if (typeof window !== 'undefined') {
    // Initialize on mount
    initWebVitals();
  }
}