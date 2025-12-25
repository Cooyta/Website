// src/components/Layout.tsx
// Mobile-first responsive layout with proper viewport handling

import { ReactNode } from 'react'
import { Suspense } from 'react'
import { LoadingSpinner } from './LoadingSpinner'
import { RightSidebar } from './RightSidebar'
import { Header } from './Header'
import { LeftSidebar } from './LeftSidebar'
import { MobileNavigation } from './MobileNavigation'
import { FloatingChat } from './FloatingChat'
import { Toaster } from '@/components/ui/toaster'
import { Toaster as Sonner } from '@/components/ui/sonner'
import { useAuth } from '@/contexts/AuthContext'
import { cn } from '@/lib/utils'

interface LayoutProps {
  children: ReactNode
  /** Hide sidebars for full-width pages like auth */
  fullWidth?: boolean
  /** Hide right sidebar even for logged-in users */
  hideRightSidebar?: boolean
}

export const Layout = ({ children, fullWidth = false, hideRightSidebar = false }: LayoutProps) => {
  const { user } = useAuth()
  
  const showRightSidebar = !fullWidth && !hideRightSidebar && user
  const showLeftSidebar = !fullWidth

  return (
    <div className="min-h-screen min-h-[100dvh] bg-background flex flex-col overflow-x-hidden">
      {/* Skip to main content link for accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-primary text-primary-foreground px-4 py-2 rounded-md z-[100] focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
      >
        Skip to main content
      </a>

      {/* Header - Fixed at top */}
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 shrink-0">
        <Header />
      </header>

      {/* Main content area with sidebars */}
      <div className="flex-1 flex min-h-0 w-full max-w-[100vw] overflow-x-hidden">
        {/* Left Sidebar - Hidden on mobile/tablet, visible on lg+ */}
        {showLeftSidebar && (
          <aside 
            className="hidden lg:flex lg:flex-col w-60 shrink-0 border-r sticky top-14 sm:top-16 h-[calc(100vh-3.5rem)] sm:h-[calc(100vh-4rem)] overflow-hidden"
            role="complementary"
            aria-label="Main navigation"
          >
            <LeftSidebar />
          </aside>
        )}

        {/* Main Content Area */}
        <main
          id="main-content"
          data-expand={showLeftSidebar || showRightSidebar}
          className={cn(
            "flex-1 min-w-0 overflow-y-auto overflow-x-hidden",
            // Add bottom padding on mobile for bottom nav
            "pb-20 lg:pb-0"
          )}
          role="main"
          aria-label="Main content"
        >
          {/* 
            Responsive container with proper constraints:
            - Mobile: full width with minimal padding
            - Tablet: centered with reasonable max-width
            - Desktop with sidebar: fills available space
            - Ultra-wide: respects max-width for readability
          */}
          <div className={cn(
            "w-full mx-0",
            // Responsive padding
            "px-3 sm:px-4 md:px-6 lg:px-8",
            // Responsive vertical padding
            "py-3 sm:py-4 md:py-6",
            // Width constraints
            fullWidth 
              ? "max-w-none" 
              : cn(
                  // Mobile/tablet: nearly full width
                  "max-w-full",
                  // Desktop with right sidebar: constrained
                  showRightSidebar ? "xl:max-w-none" : "xl:max-w-6xl",
                  // Ultra-wide: always constrained for readability
                  "2xl:max-w-7xl"
                )
          )}>
            <Suspense fallback={<LoadingSpinner />}>
              {children}
            </Suspense>
          </div>
        </main>

        {/* Right Sidebar - Activity feed for logged-in users on xl+ screens */}
        {showRightSidebar && (
          <aside 
            className="hidden xl:flex xl:flex-col w-72 2xl:w-80 shrink-0 border-l sticky top-14 sm:top-16 h-[calc(100vh-3.5rem)] sm:h-[calc(100vh-4rem)] overflow-hidden"
            role="complementary"
            aria-label="Activity feed"
          >
            <RightSidebar />
          </aside>
        )}
      </div>

      {/* Mobile Navigation - Fixed at bottom on mobile/tablet */}
      <MobileNavigation />

      {/* Floating Chat Popup - Only for logged-in users, hidden on mobile */}
      <FloatingChat />
      
      {/* Toast notifications */}
      <Toaster />
      <Sonner position="top-center" />
    </div>
  )
}
