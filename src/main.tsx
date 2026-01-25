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

// Providers
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { ResolutionProvider } from "@/contexts/ResolutionContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { UserProvider } from "@/contexts/UserContext";
import { NotificationsProvider } from "@/contexts/NotificationsContext";
import { LikesProvider } from "@/contexts/LikesContext";
import { CurrencyProvider } from "@/contexts/CurrencyContext";
import { CartProvider } from "@/contexts/CartContext";
import { WishlistProvider } from "@/contexts/WishlistContext";
import { ViewedItemsProvider } from "@/contexts/ViewedItemsContext";
import { SidebarProvider } from "@/components/ui/sidebar";
import { SubscriptionProvider } from "@/contexts/SubscriptionContext";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

// Optional SupabaseProvider (recommended if you want wrapper later)
import { supabase } from "@/integrations/supabase/client";
import { ErrorBoundary } from "@/components/ErrorBoundary";

// Import Sentry for error tracking and performance monitoring
import "@/lib/sentry";

// Import performance monitoring and user journey tracking
import { performanceMonitor } from "@/lib/performance";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
      retry: (failureCount, error) => {
        // Don't retry on 4xx errors
        if (error instanceof Error && 'status' in error && typeof error.status === 'number') {
          if (error.status >= 400 && error.status < 500) {
            return false;
          }
        }
        return failureCount < 3;
      },
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
    },
    mutations: {
      retry: 1,
    },
  },
});

const root = createRoot(document.getElementById("root")!);

root.render(
  <StrictMode>
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <ThemeProvider>
            <ResolutionProvider>
               <AuthProvider>
                 <UserProvider>
                   <NotificationsProvider>
                     <LikesProvider>
                       <CurrencyProvider>
                         <CartProvider>
                           <WishlistProvider>
                             <ViewedItemsProvider>
                               <SubscriptionProvider>
                                  <SidebarProvider>
                                    <Suspense fallback={<LoadingFallback />}>
                                      <RouterProvider router={router} />
                                    </Suspense>
                                  </SidebarProvider>
                               </SubscriptionProvider>
                             </ViewedItemsProvider>
                           </WishlistProvider>
                         </CartProvider>
                       </CurrencyProvider>
                     </LikesProvider>
                   </NotificationsProvider>
                 </UserProvider>
               </AuthProvider>
             </ResolutionProvider>
           </ThemeProvider>
         </TooltipProvider>
       </QueryClientProvider>
     </ErrorBoundary>
   </StrictMode>
 );

// Initialize performance monitoring after render
performanceMonitor.initWebVitals();
