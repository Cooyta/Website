import { ReactNode } from 'react';
import { Suspense } from 'react';
import { LoadingSpinner } from './LoadingSpinner';
import { RightSidebar } from './RightSidebar';
import { Header } from './Header';
import { LeftSidebar } from './LeftSidebar';
import { MobileNavigation } from './MobileNavigation';
import { Toaster } from '@/components/ui/toaster';
import { Toaster as Sonner } from '@/components/ui/sonner';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';

export const Layout = ({ children }: { children: ReactNode }) => (
  <div className="min-h-screen bg-background">
    <Header />
    <div className="flex">
      <LeftSidebar />
      <main className="flex-1">
        <Suspense fallback={<LoadingSpinner />}>
          {children}
        </Suspense>
      </main>
      <RightSidebar />
    </div>
    <MobileNavigation />
    <Toaster />
    <Sonner />

    {/* VERCEL METRICS */}
    <Analytics />
    <SpeedInsights />
  </div>
);