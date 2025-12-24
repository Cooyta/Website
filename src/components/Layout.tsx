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

interface LayoutProps {
  children: ReactNode
  /** Hide sidebars for full-width pages like auth */
  fullWidth?: boolean
}

export const Layout = ({ children, fullWidth = false }: LayoutProps) => {
  const { user } = useAuth()
  
  return (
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
        {!fullWidth && (
          <aside className="hidden lg:flex lg:flex-col w-60 shrink-0 border-r sticky top-16 h-[calc(100vh-4rem)] overflow-hidden">
            <LeftSidebar />
          </aside>
        )}

        {/* Main Content - Responsive width based on viewport and sidebar visibility */}
        <main
          id="main-content"
          className="flex-1 min-w-0 overflow-y-auto"
          role="main"
          aria-label="Main content"
        >
          {/* 
            Responsive container:
            - Mobile: full width with padding
            - Tablet (no right sidebar): centered with max-width
            - Desktop (with right sidebar): fills available space
            - Ultra-wide: respects max-width to prevent line length issues
          */}
          <div className={`
            w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6
            ${fullWidth 
              ? '' 
              : 'max-w-none xl:max-w-[1200px] 2xl:max-w-[1400px]'
            }
          `}>
            <Suspense fallback={<LoadingSpinner />}>
              {children}
            </Suspense>
          </div>
        </main>

        {/* Right Sidebar - Hidden on mobile/tablet, visible on xl+ for logged-in users */}
        {!fullWidth && user && (
          <aside className="hidden xl:flex xl:flex-col w-72 2xl:w-80 shrink-0 border-l sticky top-16 h-[calc(100vh-4rem)] overflow-hidden">
            <RightSidebar />
          </aside>
        )}
      </div>

      {/* Mobile Navigation - Fixed at bottom, visible only on mobile */}
      <MobileNavigation />

      {/* Floating Chat Popup - Only for logged-in users */}
      <FloatingChat />
      
      <Toaster />
      <Sonner />
    </div>
  )
}
