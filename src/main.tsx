// src/main.tsx

import "./index.css";

import { StrictMode, Suspense } from "react";
import { setupGlobalErrorHandling } from "@/lib/errorHandling";
import { LoadingFallback } from "@/components/ErrorBoundary";

// Initialize global error handling immediately
setupGlobalErrorHandling();

// Register service worker for PWA
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then(registration => {
        console.log('[SW] Service Worker registered:', registration.scope);
        
        // Check for updates
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          if (newWorker) {
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                // New content available, prompt user to refresh
                console.log('[SW] New content available, refresh to update');
              }
            });
          }
        });
      })
      .catch(error => {
        console.log('[SW] Service Worker registration failed:', error);
      });
  });
}

import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import { router } from "./App";

// Consolidated providers
import { Providers } from "@/components/Providers";
import { ErrorBoundary } from "@/components/ErrorBoundary";

// Import Sentry for error tracking and performance monitoring
import "@/lib/sentry";

// Import performance monitoring and user journey tracking
import { performanceMonitor } from "@/lib/performance";

const root = createRoot(document.getElementById("root")!);

root.render(
  <StrictMode>
    <ErrorBoundary>
      <Providers>
        <Suspense fallback={<LoadingFallback />}>
          <RouterProvider router={router} />
        </Suspense>
      </Providers>
    </ErrorBoundary>
  </StrictMode>
);

// Initialize performance monitoring after render
performanceMonitor.initWebVitals();
