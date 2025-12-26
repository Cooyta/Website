import { useState, useEffect, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '@/integrations/supabase/client';

export interface UserProfile {
  id: string;
  email?: string;
  display_name?: string;
  username?: string;
  avatar_url?: string;
  bio?: string;
  location?: string;
  website?: string;
  user_type?: string;
  role?: string;
  profile_type?: 'standard' | 'professional';
  onboarding_complete?: boolean;
  onboarding_step?: number;
  business_name?: string;
  seller_verified?: boolean;
  seller_rating?: number;
  created_at?: string;
}

export const useUserProfile = (userId: string) => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = useCallback(async () => {
    if (!userId || !isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const { data, error: fetchError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (fetchError) {
        console.error('[useUserProfile] Fetch error:', fetchError);
        setError(fetchError.message);
      } else {
        setProfile(data as UserProfile);
      }
    } catch (err) {
      console.error('[useUserProfile] Unexpected error:', err);
      setError(err instanceof Error ? err.message : 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  return {
    profile,
    loading,
    error,
    refetch: fetchProfile,
  };
};