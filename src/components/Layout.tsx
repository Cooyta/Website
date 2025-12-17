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
  <div className="min-h-screen bg-background">
    <Header />
    <div className="flex">
      <LeftSidebar />
      <main className="flex-1 p-6 overflow-auto max-w-7xl mx-auto">
        <Suspense fallback={<LoadingSpinner />}>
          {children}
        </Suspense>
      </main>
      <RightSidebar />
    </div>
    <MobileNavigation />
    <Toaster />
    <Sonner />
  </div>
);