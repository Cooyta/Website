// src/contexts/UserContext.tsx

import { createContext, useContext, useEffect, useState, useCallback, ReactNode, useRef } from "react";
import { supabase, isSupabaseConfigured } from "@/integrations/supabase/client";
import { useAuth } from "./AuthContext";

interface UserProfile {
  id: string;
  email?: string;
  full_name?: string;
  username?: string;
  display_name?: string;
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
  business_description?: string;
  created_at?: string;
  updated_at?: string;
}

interface UserContextType {
  profile: UserProfile | null;
  loading: boolean;
  error: string | null;
  refreshProfile: () => Promise<void>;
  currentUser: unknown; // Alias for user from auth
  isFollowing: (userId: string) => boolean;
  toggleFollow: (userId: string) => Promise<void>;
  needsOnboarding: boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

const MAX_PROFILE_RETRIES = 2;
const RETRY_DELAY_MS = 1000;
const MAX_PROFILE_WAIT_MS = 10000; // Reduced to 10s for better UX

export function UserProvider({ children }: { children: ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [following, setFollowing] = useState<Set<string>>(new Set());
  const loadStartTimeRef = useRef<number | null>(null);
  const mountedRef = useRef(true);

  // Cleanup on unmount
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const loadProfile = useCallback(async (retry = 0): Promise<void> => {
    if (!user || !mountedRef.current) {
      console.log('[UserContext] No user or unmounted, clearing profile');
      setProfile(null);
      setLoading(false);
      loadStartTimeRef.current = null;
      return;
    }

    if (!isSupabaseConfigured) {
      console.error('[UserContext] Supabase not configured');
      setError("Backend not configured");
      setLoading(false);
      return;
    }

    // Track start time for ultimate timeout
    if (!loadStartTimeRef.current) {
      loadStartTimeRef.current = Date.now();
    }
    const startTime = loadStartTimeRef.current;

    // Ultimate timeout - prevent infinite retries
    if (Date.now() - startTime > MAX_PROFILE_WAIT_MS) {
      console.error('[UserContext] Profile load exceeded maximum wait time, giving up');
      setError('Profile load timed out. Please refresh the page.');
      setLoading(false);
      loadStartTimeRef.current = null;
      return;
    }

    console.log('[UserContext] Loading profile for user:', user.id, `(attempt ${retry + 1})`);
    if (retry === 0) {
      setLoading(true);
    }
    setError(null);

    try {
      // ALWAYS query by auth user ID - never by email or other fields
      const { data, error: fetchError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (!mountedRef.current) return;

      if (fetchError) {
        // Profile might not exist yet (race condition after signup)
        if (fetchError.code === 'PGRST116' && retry < MAX_PROFILE_RETRIES) {
          const delay = RETRY_DELAY_MS * Math.pow(2, retry); // exponential backoff
          console.log(`[UserContext] Profile not found for ${user.id}, retry ${retry + 1}/${MAX_PROFILE_RETRIES} (waiting ${delay}ms)`);
          
          // Try to ensure profile exists via RPC on first retry
          if (retry === 0) {
            try {
              console.log('[UserContext] Calling ensure_profile_exists RPC');
              const { data: ensureResult, error: ensureError } = await supabase.rpc('ensure_profile_exists');
              if (ensureError) {
                console.warn('[UserContext] ensure_profile_exists failed:', ensureError.message);
              } else if (ensureResult && typeof ensureResult === 'object' && 'success' in ensureResult && ensureResult.success && 'profile' in ensureResult && ensureResult.profile && mountedRef.current) {
                console.log('[UserContext] Profile created/found via RPC');
                setProfile(ensureResult.profile as unknown as UserProfile);
                setLoading(false);
                loadStartTimeRef.current = null;
                return;
              }
            } catch (rpcErr) {
              console.warn('[UserContext] RPC call failed:', rpcErr);
            }
          }
          
          // Wait and retry
          await new Promise(resolve => setTimeout(resolve, delay));
          if (mountedRef.current) {
            return loadProfile(retry + 1);
          }
        }
        console.error("[UserContext] Profile fetch error:", fetchError.message);
        setError('Profile not found. Please retry or contact support.');
      } else if (mountedRef.current) {
        console.log('[UserContext] Profile loaded successfully:', data.username, 'onboarding_complete:', data.onboarding_complete);
        setProfile(data as UserProfile);
        loadStartTimeRef.current = null;
      }
    } catch (err) {
      if (!mountedRef.current) return;
      console.error("[UserContext] Unexpected error:", err);
      setError(err instanceof Error ? err.message : "Failed to load profile");
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }, [user]);

  const loadFollowing = useCallback(async () => {
    if (!user || !isSupabaseConfigured) return;

    try {
      const { data, error: fetchError } = await supabase
        .from("follows")
        .select("following_id")
        .eq("follower_id", user.id);

      if (!fetchError && data) {
        setFollowing(new Set(data.map(f => f.following_id)));
      }
    } catch (err) {
      console.error("[UserContext] Failed to load following:", err);
    }
  }, [user]);

  const isFollowing = (userId: string) => following.has(userId);

  const toggleFollow = async (userId: string) => {
    if (!user) return;

    const currentlyFollowing = following.has(userId);

    if (currentlyFollowing) {
      // Unfollow
      const { error } = await supabase
        .from("follows")
        .delete()
        .eq("follower_id", user.id)
        .eq("following_id", userId);

      if (!error) {
        setFollowing(prev => {
          const newSet = new Set(prev);
          newSet.delete(userId);
          return newSet;
        });
      }
    } else {
      // Follow
      const { error } = await supabase
        .from("follows")
        .insert({ follower_id: user.id, following_id: userId });

      if (!error) {
        setFollowing(prev => new Set(prev).add(userId));
      }
    }
  };

  // Compute whether user needs onboarding
  const needsOnboarding = !!(
    profile && (
      !profile.onboarding_complete ||
      !profile.username ||
      profile.username.startsWith('user_') ||
      !profile.display_name
    )
  );

  // Load profile and following when auth state changes
  useEffect(() => {
    if (!authLoading) {
      loadProfile();
      loadFollowing();
    }
    // Only trigger on user/authLoading changes, not on function recreations
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, authLoading]);

  return (
    <UserContext.Provider
      value={{
        profile,
        loading,
        error,
        refreshProfile: loadProfile,
        currentUser: user,
        isFollowing,
        toggleFollow,
        needsOnboarding,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser(): UserContextType {
  const ctx = useContext(UserContext);
  if (!ctx) {
    throw new Error("useUser must be used inside UserProvider");
  }
  return ctx;
}
