import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface RecommendationItem {
  id: string;
  type: 'post' | 'product' | 'user';
  title?: string;
  content?: string;
  image?: string;
  reason?: string;
  score?: number;
}

export const useForYouFeed = (limit: number = 20) => {
  const { user } = useAuth();
  const [items, setItems] = useState<RecommendationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        setLoading(true);
        setError(null);

        // Try to use the personalized feed RPC if available
        if (user) {
          const { data, error: rpcError } = await supabase.rpc('get_personalized_feed', {
            p_user_id: user.id,
            p_feed_type: 'for_you',
            p_limit: limit,
            p_offset: 0
          });

          if (!rpcError && data) {
            const formattedItems: RecommendationItem[] = data.map((post: any) => ({
              id: post.post_id,
              type: 'post' as const,
              content: post.content,
              image: post.images?.[0],
              reason: post.is_following ? 'From someone you follow' : 'Recommended for you',
              score: post.rank_score
            }));
            setItems(formattedItems);
            setLoading(false);
            return;
          }
        }

        // Fallback: fetch trending posts
        const { data: posts, error: postsError } = await supabase
          .from('posts')
          .select(`
            id,
            content,
            images,
            engagement_score,
            profiles(username, display_name)
          `)
          .eq('visibility', 'public')
          .order('engagement_score', { ascending: false, nullsFirst: false })
          .order('created_at', { ascending: false })
          .limit(limit);

        if (postsError) throw postsError;

        const formattedItems: RecommendationItem[] = (posts || []).map((post: any) => ({
          id: post.id,
          type: 'post' as const,
          content: post.content,
          image: post.images?.[0],
          reason: 'Trending',
          score: post.engagement_score || 0
        }));

        setItems(formattedItems);
      } catch (err) {
        console.error('Error fetching recommendations:', err);
        setError(err instanceof Error ? err.message : 'Failed to load recommendations');
      } finally {
        setLoading(false);
      }
    };

    fetchRecommendations();
  }, [user, limit]);

  return { items, loading, error };
};

export const trackInteraction = async (
  itemId: string,
  interactionType: 'view' | 'like' | 'comment' | 'share' | 'click' | 'purchase'
) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Log the interaction for future recommendation improvements
    await supabase.from('user_interactions').insert({
      user_id: user.id,
      item_id: itemId,
      interaction_type: interactionType,
      created_at: new Date().toISOString()
    }).maybeSingle();

    // Update engagement score for posts
    if (['like', 'comment', 'share'].includes(interactionType)) {
      await supabase.rpc('calculate_post_engagement', { p_post_id: itemId });
    }
  } catch (error) {
    // Silently fail - tracking should not interrupt user experience
    console.warn('Failed to track interaction:', error);
  }
};

export const useTrendingContent = (contentType: 'posts' | 'products' | 'users', limit: number = 10) => {
  const [items, setItems] = useState<RecommendationItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTrending = async () => {
      try {
        setLoading(true);

        if (contentType === 'posts') {
          const { data, error } = await supabase
            .from('posts')
            .select(`
              id,
              content,
              images,
              engagement_score,
              profiles(username, display_name)
            `)
            .eq('visibility', 'public')
            .order('engagement_score', { ascending: false, nullsFirst: false })
            .limit(limit);

          if (error) throw error;

          setItems((data || []).map((post: any) => ({
            id: post.id,
            type: 'post' as const,
            content: post.content,
            image: post.images?.[0],
            title: `By ${post.profiles?.display_name || post.profiles?.username || 'Unknown'}`,
            score: post.engagement_score
          })));
        } else if (contentType === 'products') {
          const { data, error } = await supabase
            .from('products')
            .select(`
              id,
              title,
              images,
              price,
              profiles:seller_id(username, display_name)
            `)
            .eq('is_available', true)
            .order('view_count', { ascending: false, nullsFirst: false })
            .limit(limit);

          if (error) throw error;

          setItems((data || []).map((product: any) => ({
            id: product.id,
            type: 'product' as const,
            title: product.title,
            image: product.images?.[0],
            reason: `$${product.price}`
          })));
        } else if (contentType === 'users') {
          const { data, error } = await supabase
            .from('profiles')
            .select('id, username, display_name, avatar_url, is_star_seller')
            .eq('is_star_seller', true)
            .limit(limit);

          if (error) throw error;

          setItems((data || []).map((user: any) => ({
            id: user.id,
            type: 'user' as const,
            title: user.display_name || user.username,
            image: user.avatar_url,
            reason: 'Star Seller'
          })));
        }
      } catch (error) {
        console.error('Error fetching trending content:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTrending();
  }, [contentType, limit]);

  return { items, loading };
};