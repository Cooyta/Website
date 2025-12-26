// src/components/Layout.tsx
// Mobile-first responsive layout - FULL WIDTH content area
// Left sidebar: scrollable, fixed width
// Main content: scrollable, fills remaining space horizontally
// Right sidebar: NOT scrollable, fits to viewport height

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
    <div className="h-screen h-[100dvh] w-screen bg-background flex flex-col overflow-hidden">
      {/* Skip to main content link for accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-primary text-primary-foreground px-4 py-2 rounded-md z-[100] focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
      >
        Skip to main content
      </a>

      {/* Header - Fixed at top, fixed height */}
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 shrink-0 h-14 sm:h-16">
        <Header />
      </header>

      {/* Main content area with sidebars - takes remaining height */}
      <div className="flex-1 flex min-h-0 w-full">
        {/* Left Sidebar - Hidden on mobile/tablet, visible on lg+ */}
        {/* SCROLLABLE - can scroll independently, 20% width */}
        {showLeftSidebar && (
          <aside 
            className="hidden lg:flex lg:flex-col w-[20%] min-w-[200px] max-w-[320px] shrink-0 border-r border-border overflow-y-auto overflow-x-hidden"
            role="complementary"
            aria-label="Main navigation"
          >
            <LeftSidebar />
          </aside>
        )}

        {/* Main Content Area - FILLS ALL AVAILABLE HORIZONTAL SPACE */}
        {/* SCROLLABLE - can scroll independently */}
        <main
          id="main-content"
          className={cn(
            "flex-1 min-w-0 overflow-y-auto overflow-x-hidden",
            // Add bottom padding on mobile for bottom nav
            "pb-20 lg:pb-0"
          )}
          role="main"
          aria-label="Main content"
        >
          {/* Full width content wrapper */}
          <div className="w-full h-full">
            <Suspense fallback={<LoadingSpinner />}>
              {children}
            </Suspense>
          </div>
        </main>

        {/* Right Sidebar - Activity feed for logged-in users on xl+ screens */}
        {/* NOT SCROLLABLE - content must fit within viewport height, 20% width */}
        {showRightSidebar && (
          <aside 
            className="hidden xl:flex xl:flex-col w-[20%] min-w-[200px] max-w-[320px] shrink-0 border-l border-border overflow-hidden"
            role="complementary"
            aria-label="Activity feed"
          >
            <RightSidebar />
          </aside>
        )}
      </div>

      {/* Mobile Navigation - Fixed at bottom on mobile/tablet */}
      <MobileNavigation />

      {/* FloatingChat is now triggered from the right sidebar, not globally overlaid */}
      <FloatingChat />
      
      {/* Toast notifications */}
      <Toaster />
      <Sonner position="top-center" />
    </div>
  )
}
