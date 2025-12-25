// src/contexts/UserContext.tsx

import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from "react";
import { supabase, isSupabaseConfigured } from "@/integrations/supabase/client";
import { useAuth } from "./AuthContext";

interface UserProfile {
  id: string;
  full_name?: string;
  username?: string;
  display_name?: string;
  avatar_url?: string;
  bio?: string;
  location?: string;
  website?: string;
  user_type?: string;
  role?: string;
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
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [following, setFollowing] = useState<Set<string>>(new Set());

  const loadProfile = useCallback(async () => {
    if (!user) {
      setProfile(null);
      setLoading(false);
      return;
    }

    if (!isSupabaseConfigured) {
      setError("Backend not configured");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const { data, error: fetchError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (fetchError) {
        console.error("[UserContext] Profile fetch error:", fetchError.message);
        setError(fetchError.message);
      } else {
        setProfile(data as UserProfile);
      }
    } catch (err) {
      console.error("[UserContext] Unexpected error:", err);
      setError(err instanceof Error ? err.message : "Failed to load profile");
    } finally {
      setLoading(false);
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

  useEffect(() => {
    if (!authLoading) {
      loadProfile();
      loadFollowing();
    }
  }, [user, authLoading, loadProfile, loadFollowing]);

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
