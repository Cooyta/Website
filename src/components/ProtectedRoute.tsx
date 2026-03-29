import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useUser } from '@/contexts/UserContext';
import { LoadingWithTimeout } from '@/components/LoadingWithTimeout';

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
  const { user, loading: authLoading, error: authError } = useAuth();
  const { profile, loading: profileLoading, error: profileError, needsOnboarding } = useUser();
  const location = useLocation();

  // Combine loading states
  const isLoading = authLoading || profileLoading;
  const combinedError = authError || profileError;

  // Show loading with timeout while auth or profile is loading
  if (isLoading) {
    return (
      <LoadingWithTimeout
        loading={isLoading}
        error={combinedError}
        timeoutMs={10000}
        onRetry={() => window.location.reload()}
        loadingMessage="Verifying access..."
        size="lg"
      />
    );
  }

  // Handle errors
  if (combinedError) {
    return (
      <LoadingWithTimeout
        loading={false}
        error={combinedError}
        onRetry={() => window.location.reload()}
        loadingMessage="Error loading profile"
        size="lg"
      />
    );
  }

  // Not logged in - redirect to auth
  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  // Check onboarding status (unless skipped)
  if (requireOnboarding && !skipOnboardingCheck && needsOnboarding) {
    if (!location.pathname.startsWith('/onboarding')) {
      return <Navigate to="/onboarding" replace />;
    }
  }

  // User is authenticated - render children
  return <>{children}</>;
};
