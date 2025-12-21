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
  <div className="w-screen min-h-screen bg-background grid grid-cols-[25%_50%_25%] grid-rows-[64px_1fr]
    md:grid-cols-[minmax(240px,25%)_minmax(480px,50%)_minmax(240px,25%)]
    lg:grid-cols-[minmax(280px,25%)_minmax(560px,50%)_minmax(280px,25%)]
    xl:grid-cols-[minmax(320px,25%)_minmax(640px,50%)_minmax(320px,25%)]
    2xl:grid-cols-[minmax(360px,25%)_minmax(720px,50%)_minmax(360px,25%)]">
    {/* Header spans full width */}
    <header className="col-span-3 row-span-1">
      <Header />
    </header>

    {/* Left Sidebar - 25% width */}
    <aside className="col-span-1 row-span-1 row-start-2">
      <LeftSidebar />
    </aside>

    {/* Main Content - 50% width */}
    <main className="col-span-1 row-span-1 row-start-2 p-6 overflow-auto">
      <div className="max-w-4xl mx-auto">
        <Suspense fallback={<LoadingSpinner />}>
          {children}
        </Suspense>
      </div>
    </main>

    {/* Right Sidebar - 25% width */}
    <aside className="col-span-1 row-span-1 row-start-2">
      <RightSidebar />
    </aside>

    <MobileNavigation />
    <Toaster />
    <Sonner />
  </div>
);