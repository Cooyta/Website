import { useState, useEffect, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '@/integrations/supabase/client';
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
    let isMounted = true;
    
    const fetchRecommendations = async () => {
      try {
        setLoading(true);
        setError(null);

        // Try to use the personalized feed RPC if available
        if (user) {
          try {
            const { data, error: rpcError } = await supabase.rpc('get_personalized_feed', {
              p_user_id: user.id,
              p_limit: limit,
              p_offset: 0
            });

            if (!rpcError && data && data.length > 0 && isMounted) {
              const formattedItems: RecommendationItem[] = data.map((post: {
                post_id: string;
                content: string | null;
                images: string[];
                score: number;
              }) => ({
                id: post.post_id,
                type: 'post' as const,
                content: post.content,
                image: post.images?.[0],
                reason: 'Recommended for you',
                score: post.score
              }));
              setItems(formattedItems);
              setLoading(false);
              return;
            }
          } catch (rpcErr) {
            // RPC doesn't exist - this is expected, fall through to regular query
            console.log('[useForYouFeed] RPC not available, using fallback query');
          }
        }

        // Fallback to regular posts query
        const { data: posts, error: postsError } = await supabase
          .from('posts')
          .select(`
            id,
            content,
            images,
            profiles(username, display_name)
          `)
          .eq('visibility', 'public')
          .order('created_at', { ascending: false })
          .limit(limit);

        if (postsError) throw postsError;

        if (isMounted) {
          const formattedItems: RecommendationItem[] = (posts || []).map((post: {
            id: string;
            content: string | null;
            images: string[];
            profiles: { username: string; display_name: string | null } | null;
          }) => ({
            id: post.id,
            type: 'post' as const,
            content: post.content,
            image: post.images?.[0],
            reason: 'Trending',
            score: 0
          }));

          setItems(formattedItems);
        }
      } catch (err) {
        console.error('[useForYouFeed] Error:', err);
        if (isMounted) {
          setError(err instanceof Error ? err.message : 'Failed to load recommendations');
          setItems([]); // Return empty array instead of hanging
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchRecommendations();
    
    return () => {
      isMounted = false;
    };
  }, [user, limit]);

  return { items, loading, error };
};

export const trackInteraction = async (
  contentId: string,
  contentType: 'product' | 'post' | 'user' | 'category' | 'search',
  interactionType: 'view' | 'like' | 'share' | 'purchase' | 'cart_add' | 'follow' | 'comment' | 'save'
) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Log the interaction for future recommendation improvements
    await supabase.from('user_interactions').insert({
      user_id: user.id,
      content_type: contentType,
      content_id: contentId,
      interaction_type: interactionType,
      weight: interactionType === 'purchase' ? 10 : interactionType === 'like' ? 5 : 1,
      created_at: new Date().toISOString()
    });
  } catch (error) {
    // Silently fail - tracking should not interrupt user experience
    if (import.meta.env.DEV) {
      console.warn('Failed to track interaction:', error);
    }
  }
};

export const useTrendingContent = (contentType: 'posts' | 'products' | 'users', limit: number = 10) => {
  const [items, setItems] = useState<RecommendationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    
    const fetchTrending = async () => {
      try {
        setLoading(true);
        setError(null);

        if (!isSupabaseConfigured) {
          setError('Backend not configured');
          setLoading(false);
          return;
        }

        // Try to use the trending scores RPC - but don't fail if it doesn't exist
        const rpcContentType = contentType === 'posts' ? 'post' : contentType === 'products' ? 'product' : 'user';
        
        let usedRpc = false;
        try {
          const { data: trendingData, error: trendingError } = await supabase.rpc('get_trending_content', {
            p_content_type: rpcContentType,
            p_limit: limit
          });

          if (!trendingError && trendingData && trendingData.length > 0) {
            // Fetch full data for trending items
            if (contentType === 'posts') {
              const ids = trendingData.map((t: { content_id: string }) => t.content_id);
              const { data: posts } = await supabase
                .from('posts')
                .select(`
                  id,
                  content,
                  images,
                  profiles(username, display_name)
                `)
                .in('id', ids);

              if (posts && isMounted) {
                const scoreMap = new Map(trendingData.map((t: { content_id: string; score: number }) => [t.content_id, t.score]));
                setItems(posts.map((post: {
                  id: string;
                  content: string | null;
                  images: string[];
                  profiles: { username: string; display_name: string | null } | null;
                }) => ({
                  id: post.id,
                  type: 'post' as const,
                  content: post.content,
                  image: post.images?.[0],
                  title: `By ${post.profiles?.display_name || post.profiles?.username || 'Unknown'}`,
                  score: scoreMap.get(post.id) || 0
                })));
                usedRpc = true;
              }
            } else if (contentType === 'products') {
              const ids = trendingData.map((t: { content_id: string }) => t.content_id);
              const { data: products } = await supabase
                .from('products')
                .select(`
                  id,
                  title,
                  images,
                  price,
                  profiles:seller_id(username, display_name)
                `)
                .in('id', ids);

              if (products && isMounted) {
                setItems(products.map((product: {
                  id: string;
                  title: string;
                  images: string[];
                  price: number;
                  profiles: { username: string; display_name: string | null } | null;
                }) => ({
                  id: product.id,
                  type: 'product' as const,
                  title: product.title,
                  image: product.images?.[0],
                  reason: `$${product.price}`
                })));
                usedRpc = true;
              }
            }
          }
        } catch (rpcErr) {
          // RPC doesn't exist or failed - this is expected, fall through to direct query
          console.log('[useTrendingContent] RPC not available, using fallback query');
        }

        // Fallback to direct queries if RPC didn't work
        if (!usedRpc && isMounted) {
          if (contentType === 'posts') {
            const { data, error: queryError } = await supabase
              .from('posts')
              .select(`
                id,
                content,
                images,
                profiles(username, display_name)
              `)
              .eq('visibility', 'public')
              .order('created_at', { ascending: false })
              .limit(limit);

            if (queryError) throw queryError;

            if (isMounted) {
              setItems((data || []).map((post: {
                id: string;
                content: string | null;
                images: string[];
                profiles: { username: string; display_name: string | null } | null;
              }) => ({
                id: post.id,
                type: 'post' as const,
                content: post.content,
                image: post.images?.[0],
                title: `By ${post.profiles?.display_name || post.profiles?.username || 'Unknown'}`,
                score: 0
              })));
            }
          } else if (contentType === 'products') {
            const { data, error: queryError } = await supabase
              .from('products')
              .select(`
                id,
                title,
                images,
                price,
                profiles:seller_id(username, display_name)
              `)
              .eq('status', 'active')
              .order('created_at', { ascending: false })
              .limit(limit);

            if (queryError) throw queryError;

            if (isMounted) {
              setItems((data || []).map((product: {
                id: string;
                title: string;
                images: string[];
                price: number;
                profiles: { username: string; display_name: string | null } | null;
              }) => ({
                id: product.id,
                type: 'product' as const,
                title: product.title,
                image: product.images?.[0],
                reason: `$${product.price}`
              })));
            }
          } else if (contentType === 'users') {
            const { data, error: queryError } = await supabase
              .from('profiles')
              .select('id, username, display_name, avatar_url, seller_tier')
              .not('seller_tier', 'is', null)
              .limit(limit);

            if (queryError) throw queryError;

            if (isMounted) {
              setItems((data || []).map((user: {
                id: string;
                username: string;
                display_name: string | null;
                avatar_url: string | null;
                seller_tier: string;
              }) => ({
                id: user.id,
                type: 'user' as const,
                title: user.display_name || user.username,
                image: user.avatar_url,
                reason: user.seller_tier === 'premium' ? 'Premium Seller' : 'Star Seller'
              })));
            }
          }
        }
      } catch (err) {
        console.error('[useTrendingContent] Error:', err);
        if (isMounted) {
          setError('Failed to load trending content');
          setItems([]); // Return empty array instead of hanging
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchTrending();
    
    return () => {
      isMounted = false;
    };
  }, [contentType, limit]);

  return { items, loading, error };
};