import { useEffect, useState, useCallback } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { LoadingWithTimeout } from '@/components/LoadingWithTimeout';

interface AdminProtectedRouteProps {
  children: React.ReactNode;
}

export const AdminProtectedRoute = ({ children }: AdminProtectedRouteProps) => {
  const { user } = useAuth();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const checkAdminStatus = useCallback(async () => {
    if (!user) {
      setIsAdmin(false);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const { data, error: supabaseError } = await supabase
        .from('profiles')
        .select('username')
        .eq('id', user.id)
        .single();

      if (supabaseError) {
        console.error('Error checking admin status:', supabaseError);
        setIsAdmin(false);
        setError(supabaseError.message);
      } else {
        setIsAdmin(!!data);
      }
    } catch (err) {
      console.error('Error checking admin status:', err);
      setIsAdmin(false);
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    checkAdminStatus();
  }, [checkAdminStatus]);

  if (loading) {
    return (
      <LoadingWithTimeout
        loading={loading}
        error={error}
        timeoutMs={15000}
        onRetry={checkAdminStatus}
        loadingMessage="Verifying admin access..."
      />
    );
  }

  if (!isAdmin) {
    return <Navigate to="/admin-auth" replace />;
  }

  return <>{children}</>;
};
