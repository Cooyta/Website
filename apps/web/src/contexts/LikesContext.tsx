import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';

interface ActivityItem {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  action: string;
  targetId: string;
  targetType: 'post' | 'product' | 'comment';
  targetTitle: string;
  timestamp: Date;
  likes?: number;
  comments?: number;
}

interface LikesContextType {
  likedItems: Set<string>;
  toggleLike: (itemId: string, itemType: 'post' | 'product', itemTitle: string) => void;
  isLiked: (itemId: string) => boolean;
  userActivity: ActivityItem[];
  addActivity: (activity: Omit<ActivityItem, 'id' | 'timestamp'>) => void;
  addComment: (itemId: string, itemType: 'post' | 'product', itemTitle: string, comment: string) => void;
  addReview: (itemId: string, itemType: 'post' | 'product', itemTitle: string, rating: number, review: string) => void;
}

const LikesContext = createContext<LikesContextType | undefined>(undefined);

export const LikesProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [likedItems, setLikedItems] = useState<Set<string>>(new Set());
  const [userActivity, setUserActivity] = useState<ActivityItem[]>([]);

  // Load liked items from database
  useEffect(() => {
    const loadLikes = async () => {
      if (user) {
        try {
          const { data, error } = await supabase
            .from('likes')
            .select('product_id, post_id')
            .eq('account_id', user.id);

          if (error) {
            console.error('Error loading likes:', error);
          } else {
            const likedIds = new Set<string>();
            data?.forEach(like => {
              if (like.product_id) likedIds.add(like.product_id.toString());
              if (like.post_id) likedIds.add(like.post_id.toString());
            });
            setLikedItems(likedIds);
          }
        } catch (err) {
          console.error('Error loading likes:', err);
        }
      }
    };

    loadLikes();
  }, [user]);

  const toggleLike = async (itemId: string, itemType: 'post' | 'product', itemTitle: string) => {
    if (!user) return;

    const wasLiked = likedItems.has(itemId);

    try {
      if (wasLiked) {
        // Remove like from database
        const { error } = await supabase
          .from('likes')
          .delete()
          .eq('account_id', user.id)
          .or(`product_id.eq.${itemId},post_id.eq.${itemId}`);

        if (error) {
          console.error('Error removing like:', error);
          return;
        }

        // Update local state
        const newLikedItems = new Set(likedItems);
        newLikedItems.delete(itemId);
        setLikedItems(newLikedItems);
      } else {
        // Add like to database
        const likeData = {
          account_id: user.id,
          [itemType === 'product' ? 'product_id' : 'post_id']: itemId
        };

        const { error } = await supabase
          .from('likes')
          .insert(likeData);

        if (error) {
          console.error('Error adding like:', error);
          return;
        }

        // Update local state
        const newLikedItems = new Set(likedItems);
        newLikedItems.add(itemId);
        setLikedItems(newLikedItems);

        // Add activity
        addActivity({
          userId: user?.id || '',
          userName: user?.user_metadata?.display_name || user?.email || 'User',
          userAvatar: user?.user_metadata?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.email}`,
          action: `liked a ${itemType}`,
          targetId: itemId,
          targetType: itemType,
          targetTitle: itemTitle
        });
      }
    } catch (err) {
      console.error('Error toggling like:', err);
    }
  };

  const isLiked = (itemId: string): boolean => {
    return likedItems.has(itemId);
  };

  const addActivity = (activity: Omit<ActivityItem, 'id' | 'timestamp'>) => {
    const newActivity: ActivityItem = {
      ...activity,
      id: Date.now().toString(),
      timestamp: new Date()
    };

    setUserActivity(prev => [newActivity, ...prev].slice(0, 50)); // Keep last 50 activities
  };

  const addComment = (itemId: string, itemType: 'post' | 'product', itemTitle: string, comment: string) => {
    if (!user) return;

    addActivity({
      userId: user.id,
      userName: user.user_metadata?.display_name || user.email || 'User',
      userAvatar: user.user_metadata?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`,
      action: `commented on a ${itemType}`,
      targetId: itemId,
      targetType: itemType,
      targetTitle: itemTitle
    });
  };

  const addReview = (itemId: string, itemType: 'post' | 'product', itemTitle: string, rating: number, review: string) => {
    if (!user) return;

    addActivity({
      userId: user.id,
      userName: user.user_metadata?.display_name || user.email || 'User',
      userAvatar: user.user_metadata?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`,
      action: `reviewed a ${itemType}`,
      targetId: itemId,
      targetType: itemType,
      targetTitle: itemTitle
    });
  };

  return (
    <LikesContext.Provider value={{
      likedItems,
      toggleLike,
      isLiked,
      userActivity,
      addActivity,
      addComment,
      addReview
    }}>
      {children}
    </LikesContext.Provider>
  );
};

export const useLikes = () => {
  const context = useContext(LikesContext);
  if (!context) {
    throw new Error('useLikes must be used within LikesProvider');
  }
  return context;
};