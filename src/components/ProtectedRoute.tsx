import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useUser } from '@/contexts/UserContext';
import { Loader2 } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireOnboarding?: boolean; // If true, user must complete onboarding
  skipOnboardingCheck?: boolean; // If true, skip onboarding redirect (for onboarding page itself)
}

export const ProtectedRoute = ({ 
  children, 
  requireOnboarding = true,
  skipOnboardingCheck = false 
}: ProtectedRouteProps) => {
  const { user, loading: authLoading } = useAuth();
  const { profile, loading: profileLoading, error: profileError } = useUser();
  const location = useLocation();
  const [isCheckingOnboarding, setIsCheckingOnboarding] = useState(true);

  // Determine if we need to check onboarding
  useEffect(() => {
    if (!authLoading && !profileLoading) {
      // Small delay to ensure profile is synced
      const timer = setTimeout(() => {
        setIsCheckingOnboarding(false);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [authLoading, profileLoading]);

  // Show loading while auth or profile is loading
  if (authLoading || profileLoading || isCheckingOnboarding) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Not logged in - redirect to auth
  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  // If profile is missing or errored, force onboarding (unless on onboarding page)
  if (requireOnboarding && !skipOnboardingCheck && (!profile || profileError)) {
    if (!location.pathname.startsWith('/onboarding')) {
      return <Navigate to="/onboarding" replace />;
    }
  }

  // Check onboarding status (unless skipped)
  if (requireOnboarding && !skipOnboardingCheck && profile) {
    const needsOnboarding = !profile.onboarding_complete || 
      !profile.username || 
      profile.username.startsWith('user_') ||
      !profile.display_name;
    if (needsOnboarding) {
      if (!location.pathname.startsWith('/onboarding')) {
        return <Navigate to="/onboarding" replace />;
      }
    }
  }

  // Only render children if user and profile are valid and onboarding is complete
  if (!user || !profile || !profile.onboarding_complete) {
    // Show a brief loading state rather than null to prevent flash of nothing
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Verifying access...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
