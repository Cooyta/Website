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
    {/* Header spans full width */}
    <header className="col-span-3 row-span-1">
      <Header />
    </header>

    {/* Left Sidebar - Fixed 280px width */}
    <aside className="col-span-1 row-span-1 row-start-2 overflow-hidden">
      <LeftSidebar />
    </aside>

    {/* Main Content - Flexible width with proper constraints */}
    <main className="col-span-1 row-span-1 row-start-2 p-6 overflow-auto min-h-0">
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