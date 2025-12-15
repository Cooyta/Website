import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './AuthContext';

export type VerificationBadge = 'verified' | 'industry' | 'artisan' | 'top-seller' | 'eco-friendly';

export interface ProfileCustomization {
  theme: string;
  font: string;
  widgetLayout: string[];
}

export interface User {
  id: string;
  name: string;
  username: string;
  avatar: string;
  bio: string;
  followers: number;
  following: number;
  badges?: VerificationBadge[];
  customization?: ProfileCustomization;
  location?: string;
}

interface UserContextType {
  currentUser: User | null;
  isFollowing: (userId: string) => boolean;
  toggleFollow: (userId: string) => Promise<void>;
  loading: boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const { user: authUser } = useAuth();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [followingIds, setFollowingIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  const fetchUserProfile = useCallback(async () => {
    if (!authUser) return;

    try {
      // Try to fetch from Supabase first
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('id, username, display_name, avatar_url, bio, created_at')
        .eq('id', authUser.id)
        .single();

      if (!error && profile) {
        setCurrentUser({
          id: profile.id,
          name: profile.display_name || profile.username,
          username: profile.username,
          avatar: profile.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile.username}`,
          bio: profile.bio || '',
          followers: 0,
          following: 0,
          badges: [],
          location: '',
          customization: {
            theme: 'default',
            font: 'default',
            widgetLayout: [],
          },
        });
      } else {
        // Fallback: create profile from auth user data (for mock mode)
        console.log('Using fallback profile from auth data');
        setCurrentUser({
          id: authUser.id,
          name: authUser.user_metadata?.display_name || authUser.email || 'User',
          username: authUser.user_metadata?.username || authUser.email?.split('@')[0] || 'user',
          avatar: authUser.user_metadata?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${authUser.email}`,
          bio: authUser.user_metadata?.bio || '',
          followers: Math.floor(Math.random() * 1000),
          following: Math.floor(Math.random() * 500),
          location: authUser.user_metadata?.location || 'Unknown',
          badges: authUser.user_metadata?.verified ? ['verified'] : [],
        });
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
      // Final fallback
      setCurrentUser({
        id: authUser.id,
        name: authUser.user_metadata?.display_name || authUser.email || 'User',
        username: authUser.user_metadata?.username || authUser.email?.split('@')[0] || 'user',
        avatar: authUser.user_metadata?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${authUser.email}`,
        bio: authUser.user_metadata?.bio || '',
        followers: 0,
        following: 0,
        location: '',
      });
    } finally {
      setLoading(false);
    }
  }, [authUser]);

  const fetchFollowing = useCallback(async () => {
    if (!authUser) return;

    try {
      const { data, error } = await supabase
        .from('follows')
        .select('following_id')
        .eq('follower_id', authUser.id);

      if (error) throw error;

      setFollowingIds(new Set(data?.map((f) => f.following_id) || []));
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error('Error fetching following:', error);
      }
    }
  }, [authUser]);

  useEffect(() => {
    if (authUser) {
      fetchUserProfile();
      fetchFollowing();
    } else {
      setCurrentUser(null);
      setFollowingIds(new Set());
      setLoading(false);
    }
  }, [authUser, fetchUserProfile, fetchFollowing]);

  const isFollowing = (userId: string) => followingIds.has(userId);

  const toggleFollow = async (userId: string) => {
    if (!authUser) return;

    try {
      if (followingIds.has(userId)) {
        // Unfollow
        await supabase
          .from('follows')
          .delete()
          .eq('follower_id', authUser.id)
          .eq('following_id', userId);

        setFollowingIds((prev) => {
          const newSet = new Set(prev);
          newSet.delete(userId);
          return newSet;
        });
      } else {
        // Follow
        await supabase
          .from('follows')
          .insert({ follower_id: authUser.id, following_id: userId });

        setFollowingIds((prev) => new Set(prev).add(userId));
      }
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error('Error toggling follow:', error);
      }
    }
  };

  return (
    <UserContext.Provider value={{ currentUser, isFollowing, toggleFollow, loading }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) throw new Error('useUser must be used within UserProvider');
  return context;
};
