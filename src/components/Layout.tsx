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
  <div className="min-h-screen bg-background relative">
    <Header />

    {/* Left Sidebar - positioned absolutely */}
    <div className="fixed left-0 top-16 bottom-0 z-10">
      <LeftSidebar />
    </div>

    {/* Right Sidebar - positioned absolutely */}
    <div className="fixed right-0 top-16 bottom-0 z-10">
      <RightSidebar />
    </div>

    {/* Main Content - with left and right margins for sidebar space */}
    <main className="ml-64 mr-[500px] pt-16 min-h-screen p-6 overflow-auto">
      <div className="max-w-7xl mx-auto flex justify-center">
        <div className="w-full max-w-4xl">
          <Suspense fallback={<LoadingSpinner />}>
            {children}
          </Suspense>
        </div>
      </div>
    </main>

    <MobileNavigation />
    <Toaster />
    <Sonner />
  </div>
);