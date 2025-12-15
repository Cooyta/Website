import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Tables } from '@/integrations/supabase/types';
import { logger } from '@/lib/logger';

type Post = Tables<'posts'> & {
  profiles?: { username: string; display_name: string; avatar_url: string | null };
  post_likes?: { id: string }[];
  post_comments?: { id: string }[];
};

export function usePosts(userId?: string, limit = 20) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    console.log('usePosts: fetching posts with limit', limit);
    const fetchPosts = async () => {
      try {
        setLoading(true);
        console.log('usePosts: executing query');
        let query = supabase
          .from('posts')
          .select('*')
          .order('created_at', { ascending: false });

        if (userId) {
          query = query.eq('user_id', userId);
        }

        query = query.limit(limit);

        const { data, error } = await query;
        console.log('usePosts: query result', { data: data?.length, error });

        if (error) throw error;

        // Process counts
        const processedPosts = data?.map(post => ({
          ...post,
          user_name: post.profiles?.display_name || 'Unknown User',
          user_username: post.profiles?.username || 'unknown',
          user_avatar: post.profiles?.avatar_url || null,
          likeCount: post.post_likes?.length || 0,
          commentCount: post.post_comments?.length || 0,
        })) || [];

        setPosts(processedPosts);
    } catch (err) {
      logger.error('usePosts: error', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch posts');
    } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, [userId, limit]);

  return {
    posts,
    loading,
    error,
  };
}