import { ReactNode } from 'react';
import { Suspense } from 'react';
import { LoadingSpinner } from './LoadingSpinner';
import { RightSidebar } from './RightSidebar';
import { Header } from './Header';
import { LeftSidebar } from './LeftSidebar';
import { MobileNavigation } from './MobileNavigation';
import { Toaster } from '@/components/ui/toaster';
import { Toaster as Sonner } from '@/components/ui/sonner';

export const Layout = ({ children }: { children: ReactNode }) => (
  <div className="w-screen h-screen bg-background grid grid-cols-[280px_1fr_320px] grid-rows-[64px_1fr] overflow-hidden">
    {/* Skip to main content link for accessibility */}
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-primary text-primary-foreground px-4 py-2 rounded-md z-50 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
    >
      Skip to main content
    </a>

    {/* Header spans full width */}
    <header className="col-span-3 row-span-1">
      <Header />
    </header>

    {/* Left Sidebar - Fixed 280px width */}
    <aside className="col-span-1 row-span-1 row-start-2 overflow-hidden">
      <LeftSidebar />
    </aside>

    {/* Main Content - Flexible width with proper constraints */}
    <main
      id="main-content"
      className="col-span-1 row-span-1 row-start-2 p-6 overflow-auto min-h-0"
      role="main"
      aria-label="Main content"
    >
      <div className="max-w-4xl mx-auto min-h-full">
        <Suspense fallback={<LoadingSpinner />}>
          {children}
        </Suspense>
      </div>
    </main>

    {/* Right Sidebar - Fixed 320px width */}
    <aside className="col-span-1 row-span-1 row-start-2 overflow-hidden">
      <RightSidebar />
    </aside>

    <MobileNavigation />
    <Toaster />
    <Sonner />
  </div>
);