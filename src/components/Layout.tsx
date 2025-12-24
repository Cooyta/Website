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

export const Layout = ({ children }: { children: ReactNode }) => (
  <div className="min-h-screen bg-background flex flex-col">
    {/* Skip to main content link for accessibility */}
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-primary text-primary-foreground px-4 py-2 rounded-md z-50 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
    >
      Skip to main content
    </a>

    {/* Header - Fixed at top */}
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <Header />
    </header>

    {/* Main content area with sidebars */}
    <div className="flex-1 flex min-h-0">
      {/* Left Sidebar - Hidden on mobile, visible on lg+ */}
      <aside className="hidden lg:flex lg:flex-col w-64 xl:w-72 shrink-0 border-r sticky top-16 h-[calc(100vh-4rem)] overflow-hidden">
        <LeftSidebar />
      </aside>

      {/* Main Content - Full width on mobile, fills available space on desktop */}
      <main
        id="main-content"
        className="flex-1 min-w-0 overflow-y-auto"
        role="main"
        aria-label="Main content"
      >
        <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-4 sm:py-6">
          <Suspense fallback={<LoadingSpinner />}>
            {children}
          </Suspense>
        </div>
      </main>

      {/* Right Sidebar - Hidden on mobile/tablet, visible on xl+ */}
      <aside className="hidden xl:flex xl:flex-col w-80 shrink-0 border-l sticky top-16 h-[calc(100vh-4rem)] overflow-hidden">
        <RightSidebar />
      </aside>
    </div>

    {/* Mobile Navigation - Fixed at bottom, visible only on mobile */}
    <MobileNavigation />

    {/* Floating Chat Popup */}
    <FloatingChat />
    
    <Toaster />
    <Sonner />
  </div>
)
