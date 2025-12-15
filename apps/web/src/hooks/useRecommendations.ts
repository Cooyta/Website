import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface RecommendationItem {
  id: string;
  type: 'post' | 'product' | 'user';
  title?: string;
  content?: string;
  image?: string;
  score: number;
  reason: string;
}

export interface RecommendationResult {
  items: RecommendationItem[];
  loading: boolean;
  error: string | null;
}

// Hook for personalized "For You" feed
export function useForYouFeed(limit = 20) {
  const { user } = useAuth();
  const [result, setResult] = useState<RecommendationResult>({
    items: [],
    loading: true,
    error: null
  });

  useEffect(() => {
    if (!user) {
      setResult({ items: [], loading: false, error: null });
      return;
    }

    const fetchForYouFeed = async () => {
      try {
        setResult(prev => ({ ...prev, loading: true }));

        // Get user's followed users
        const { data: follows } = await supabase
          .from('follows')
          .select('following_id')
          .eq('follower_id', user.id);

        const followedIds = follows?.map(f => f.following_id) || [];

        // Get posts with scoring
        const query = supabase
          .from('posts')
          .select(`
            id,
            content,
            images,
            created_at,
            author_id,
            profiles!posts_author_id_fkey(username, display_name, avatar_url),
            trending_scores(score)
          `)
          .eq('visibility', 'public')
          .order('created_at', { ascending: false })
          .limit(limit * 2); // Get more to score and filter

        const { data: posts, error } = await query;

        if (error) throw error;

        // Score and rank posts
        const scoredPosts = posts?.map(post => {
          let score = post.trending_scores?.score || 0;

          // Boost posts from followed users
          if (followedIds.includes(post.author_id)) {
            score += 10;
          }

          // Boost recent posts
          const hoursSincePost = (Date.now() - new Date(post.created_at).getTime()) / (1000 * 60 * 60);
          if (hoursSincePost < 24) {
            score += 5;
          }

          return {
            id: post.id,
            type: 'post' as const,
            content: post.content,
            image: post.images?.[0],
            score,
            reason: followedIds.includes(post.author_id) ? 'From people you follow' : 'Trending'
          };
        }) || [];

        // Sort by score and take top results
        const topPosts = scoredPosts
          .sort((a, b) => b.score - a.score)
          .slice(0, limit);

        setResult({
          items: topPosts,
          loading: false,
          error: null
        });

      } catch (error) {
        console.error('Error fetching For You feed:', error);
        setResult({
          items: [],
          loading: false,
          error: error instanceof Error ? error.message : 'Failed to load feed'
        });
      }
    };

    fetchForYouFeed();
  }, [user, limit]);

  return result;
}

// Hook for product recommendations
export function useProductRecommendations(productId?: string, category?: string, limit = 6) {
  const { user } = useAuth();
  const [result, setResult] = useState<RecommendationResult>({
    items: [],
    loading: true,
    error: null
  });

  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        setResult(prev => ({ ...prev, loading: true }));

        const query = supabase
          .from('products')
          .select(`
            id,
            title,
            price,
            images,
            category_path,
            user_id,
            profiles!products_user_id_fkey(username, display_name, avatar_url),
            trending_scores(score)
          `)
          .eq('status', 'active')
          .neq('id', productId || '') // Exclude current product if provided
          .limit(limit * 3); // Get more to score

        // Filter by category if provided
        const filteredQuery = category ? query.contains('category_path', [category]) : query;

        const { data: products, error } = await filteredQuery;

        if (error) throw error;

        // Score products
        const scoredProducts = products?.map(product => {
          let score = product.trending_scores?.score || 0;
          let reason = 'Recommended';

          // Boost products from followed sellers
          if (user) {
            // This would check if user follows the seller
            // For now, just use trending score
          }

          // Boost products in same category
          if (category && product.category_path?.includes(category)) {
            score += 3;
            reason = 'Similar category';
          }

          return {
            id: product.id,
            type: 'product' as const,
            title: product.title,
            image: product.images?.[0],
            score,
            reason
          };
        }) || [];

        // Sort by score and take top results
        const topProducts = scoredProducts
          .sort((a, b) => b.score - a.score)
          .slice(0, limit);

        setResult({
          items: topProducts,
          loading: false,
          error: null
        });

      } catch (error) {
        console.error('Error fetching product recommendations:', error);
        setResult({
          items: [],
          loading: false,
          error: error instanceof Error ? error.message : 'Failed to load recommendations'
        });
      }
    };

    fetchRecommendations();
  }, [productId, category, user, limit]);

  return result;
}

// Hook for trending content
export function useTrendingContent(type: 'posts' | 'products' | 'all' = 'all', limit = 10) {
  const [result, setResult] = useState<RecommendationResult>({
    items: [],
    loading: true,
    error: null
  });

  useEffect(() => {
    const fetchTrending = async () => {
      try {
        setResult(prev => ({ ...prev, loading: true }));

        const { data, error } = await supabase
          .from('trending_scores')
          .select(`
            content_type,
            content_id,
            score,
            posts:posts!trending_scores_content_id_fkey(
              id, content, images, created_at,
              profiles!posts_author_id_fkey(username, display_name, avatar_url)
            ),
            products:products!trending_scores_content_id_fkey(
              id, title, images, price,
              profiles!products_user_id_fkey(username, display_name, avatar_url)
            )
          `)
          .order('score', { ascending: false })
          .limit(limit * 2);

        if (error) throw error;

        const items: RecommendationItem[] = [];

        data?.forEach(item => {
          if (item.content_type === 'post' && item.posts && (type === 'posts' || type === 'all')) {
            items.push({
              id: item.posts.id,
              type: 'post',
              content: item.posts.content,
              image: item.posts.images?.[0],
              score: item.score,
              reason: 'Trending'
            });
          } else if (item.content_type === 'product' && item.products && (type === 'products' || type === 'all')) {
            items.push({
              id: item.products.id,
              type: 'product',
              title: item.products.title,
              image: item.products.images?.[0],
              score: item.score,
              reason: 'Trending'
            });
          }
        });

        // Sort by score and limit
        const topItems = items
          .sort((a, b) => b.score - a.score)
          .slice(0, limit);

        setResult({
          items: topItems,
          loading: false,
          error: null
        });

      } catch (error) {
        console.error('Error fetching trending content:', error);
        setResult({
          items: [],
          loading: false,
          error: error instanceof Error ? error.message : 'Failed to load trending content'
        });
      }
    };

    fetchTrending();
  }, [type, limit]);

  return result;
}

// Hook for seller discovery
export function useSellerDiscovery(limit = 5) {
  const { user } = useAuth();
  const [result, setResult] = useState<RecommendationResult>({
    items: [],
    loading: true,
    error: null
  });

  useEffect(() => {
    const fetchSellerRecommendations = async () => {
      try {
        setResult(prev => ({ ...prev, loading: true }));

        // Get sellers with products and their activity
        const { data: sellers, error } = await supabase
          .from('profiles')
          .select(`
            id,
            username,
            display_name,
            avatar_url,
            bio,
            created_at,
            products!inner(
              id,
              status,
              created_at
            )
          `)
          .not('id', 'eq', user?.id || '')
          .eq('products.status', 'active')
          .limit(limit * 3);

        if (error) throw error;

        // Group by seller and calculate metrics
        const sellerMap = new Map();

        sellers?.forEach(seller => {
          const sellerId = seller.id;
          if (!sellerMap.has(sellerId)) {
            sellerMap.set(sellerId, {
              ...seller,
              productCount: 0,
              recentProducts: 0
            });
          }

          const sellerData = sellerMap.get(sellerId);
          sellerData.productCount += 1;

          // Count products from last 30 days
          const productDate = new Date(seller.products.created_at);
          const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
          if (productDate > thirtyDaysAgo) {
            sellerData.recentProducts += 1;
          }
        });

        // Score sellers
        const scoredSellers = Array.from(sellerMap.values()).map(seller => {
          let score = seller.productCount * 2; // Base score from product count
          score += seller.recentProducts * 3; // Bonus for recent activity

          // Account age bonus (newer sellers get slight boost for discovery)
          const accountAgeDays = (Date.now() - new Date(seller.created_at).getTime()) / (1000 * 60 * 60 * 24);
          if (accountAgeDays < 30) {
            score += 2;
          }

          return {
            id: seller.id,
            type: 'user' as const,
            title: seller.display_name || seller.username,
            image: seller.avatar_url,
            score,
            reason: `${seller.productCount} products${seller.recentProducts > 0 ? `, ${seller.recentProducts} new recently` : ''}`
          };
        });

        // Sort by score and take top results
        const topSellers = scoredSellers
          .sort((a, b) => b.score - a.score)
          .slice(0, limit);

        setResult({
          items: topSellers,
          loading: false,
          error: null
        });

      } catch (error) {
        console.error('Error fetching seller recommendations:', error);
        setResult({
          items: [],
          loading: false,
          error: error instanceof Error ? error.message : 'Failed to load seller recommendations'
        });
      }
    };

    fetchSellerRecommendations();
  }, [user, limit]);

  return result;
}

// Utility function to track user interactions
export async function trackInteraction(
  contentType: 'post' | 'product' | 'user',
  contentId: string,
  interactionType: 'view' | 'like' | 'comment' | 'share' | 'purchase' | 'cart_add' | 'follow',
  weight = 1
) {
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return;

  try {
    await supabase
      .from('user_interactions')
      .insert({
        user_id: user.id,
        content_type: contentType,
        content_id: contentId,
        interaction_type: interactionType,
        weight
      });
  } catch (error) {
    console.warn('Failed to track interaction:', error);
  }
}

// Utility function to track recommendation performance
export async function trackRecommendationClick(
  recommendationType: 'for_you' | 'product_similar' | 'product_category' | 'trending' | 'seller_discovery',
  contentType: 'post' | 'product' | 'user',
  contentId: string,
  position: number,
  sessionId?: string
) {
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return;

  try {
    await supabase
      .from('recommendation_analytics')
      .insert({
        user_id: user.id,
        recommendation_type: recommendationType,
        content_type: contentType,
        content_id: contentId,
        position,
        was_clicked: true,
        session_id: sessionId
      });
  } catch (error) {
    console.warn('Failed to track recommendation click:', error);
  }
}

// Utility function to track recommendation interactions
export async function trackRecommendationInteraction(
  recommendationType: 'for_you' | 'product_similar' | 'product_category' | 'trending' | 'seller_discovery',
  contentType: 'post' | 'product' | 'user',
  contentId: string,
  interactionType: 'view' | 'like' | 'comment' | 'share' | 'purchase' | 'cart_add' | 'follow',
  position: number,
  sessionId?: string
) {
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return;

  try {
    await supabase
      .from('recommendation_analytics')
      .insert({
        user_id: user.id,
        recommendation_type: recommendationType,
        content_type: contentType,
        content_id: contentId,
        position,
        was_clicked: true,
        was_interacted: true,
        interaction_type: interactionType,
        session_id: sessionId
      });
  } catch (error) {
    console.warn('Failed to track recommendation interaction:', error);
  }
}