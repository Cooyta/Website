import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

interface PostLike {
  id: string;
  user_id: string;
  post_id: string;
  created_at: string;
}

interface UsePostLikesReturn {
  likedPosts: Set<string>;
  likePost: (postId: string) => Promise<void>;
  unlikePost: (postId: string) => Promise<void>;
  isLiked: (postId: string) => boolean;
  loading: boolean;
}

export function usePostLikes(): UsePostLikesReturn {
  const { user } = useAuth();
  const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);

  // Load user's liked posts
  useEffect(() => {
    if (!user) {
      setLikedPosts(new Set());
      return;
    }

    const loadLikedPosts = async () => {
      try {
        const { data, error } = await supabase
          .from('post_likes')
          .select('post_id')
          .eq('user_id', user.id);

        if (error) throw error;

        const likedIds = new Set<string>((data?.map(like => like.post_id as string) || []) as string[]);
        setLikedPosts(likedIds);
      } catch (error) {
        console.error('Error loading liked posts:', error);
      }
    };

    loadLikedPosts();
  }, [user]);

  const likePost = useCallback(async (postId: string) => {
    if (!user) {
      toast.error('Please sign in to like posts');
      return;
    }

    if (likedPosts.has(postId)) {
      return; // Already liked
    }

    setLoading(true);
    try {
      const { error } = await supabase
        .from('post_likes')
        .insert({
          user_id: user.id,
          post_id: postId,
        });

      if (error) throw error;

      setLikedPosts(prev => new Set(Array.from(prev).concat(postId)));
      toast.success('Post liked');
    } catch (error) {
      console.error('Error liking post:', error);
      toast.error('Failed to like post');
    } finally {
      setLoading(false);
    }
  }, [user, likedPosts]);

  const unlikePost = useCallback(async (postId: string) => {
    if (!user) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from('post_likes')
        .delete()
        .eq('user_id', user.id)
        .eq('post_id', postId);

      if (error) throw error;

      setLikedPosts(prev => {
        const newSet = new Set(prev);
        newSet.delete(postId);
        return newSet;
      });
      toast.success('Post unliked');
    } catch (error) {
      console.error('Error unliking post:', error);
      toast.error('Failed to unlike post');
    } finally {
      setLoading(false);
    }
  }, [user]);

  const isLiked = useCallback((postId: string) => {
    return likedPosts.has(postId);
  }, [likedPosts]);

  return {
    likedPosts,
    likePost,
    unlikePost,
    isLiked,
    loading,
  };
}