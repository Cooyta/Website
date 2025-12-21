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
  <div className="min-h-screen bg-background flex flex-col">
    <Header />

    {/* Main layout area with 25%/50%/25% distribution */}
    <div className="flex flex-1 pt-16">
      {/* Left Sidebar - 25% width */}
      <aside className="w-1/4 min-w-0">
        <LeftSidebar />
      </aside>

      {/* Main Content - 50% width */}
      <main className="w-1/2 min-w-0 p-6 overflow-auto">
        <div className="max-w-4xl mx-auto">
          <Suspense fallback={<LoadingSpinner />}>
            {children}
          </Suspense>
        </div>
      </main>

      {/* Right Sidebar - 25% width */}
      <aside className="w-1/4 min-w-0">
        <RightSidebar />
      </aside>
    </div>

    <MobileNavigation />
    <Toaster />
    <Sonner />
  </div>
);