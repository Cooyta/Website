import { ReactNode } from 'react'
import { Suspense } from 'react'
import { LoadingSpinner } from './LoadingSpinner'
import { RightSidebar } from './RightSidebar'
import { Header } from './Header'
import { LeftSidebar } from './LeftSidebar'
import { MobileNavigation } from './MobileNavigation'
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
    <div className="flex-1 flex">
      {/* Left Sidebar - Hidden on mobile, visible on lg+ */}
      <aside className="hidden lg:block w-64 xl:w-72 shrink-0 border-r overflow-y-auto sticky top-16 h-[calc(100vh-4rem)]">
        <LeftSidebar />
      </aside>

      {/* Main Content - Full width on mobile, constrained on desktop */}
      <main
        id="main-content"
        className="flex-1 min-w-0 overflow-y-auto"
        role="main"
        aria-label="Main content"
      >
        <div className="container mx-auto px-4 py-6 max-w-7xl">
          <Suspense fallback={<LoadingSpinner />}>
            {children}
          </Suspense>
        </div>
      </main>

      {/* Right Sidebar - Hidden on mobile/tablet, visible on xl+ */}
      <aside className="hidden xl:block w-80 shrink-0 border-l overflow-y-auto sticky top-16 h-[calc(100vh-4rem)]">
        <RightSidebar />
      </aside>
    </div>

    {/* Mobile Navigation - Fixed at bottom, visible only on mobile */}
    <MobileNavigation />
    
    <Toaster />
    <Sonner />
  </div>
)
