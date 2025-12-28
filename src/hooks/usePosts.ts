import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import { supabase, isSupabaseConfigured } from '@/integrations/supabase/client';
import { Database } from '@/supabase/types';
import { logger } from '@/lib/logger';

type Post = Database['public']['Tables']['posts']['Row'] & {
  profiles?: { username: string; display_name: string; avatar_url: string | null };
  post_likes?: { id: string }[];
  post_comments?: { id: string }[];
};

interface UserInteraction {
  content_type: string;
  content_id: string;
  interaction_type: string;
  weight: number;
}

interface PostProductTag {
  product_id: string;
}

export function usePosts(userId?: string, limit = 20, currentUserId?: string) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    
    const fetchPosts = async () => {
      try {
        setLoading(true);
        setError(null);

        if (!isSupabaseConfigured) {
          setError('Backend not configured');
          setLoading(false);
          return;
        }

        // Fetch posts with likes, comments, follow status, and product tags
        let query = supabase
          .from('posts')
          .select(`
            *,
            profiles(username, display_name, avatar_url),
            post_likes(id),
            post_comments(id)
          `);

        if (userId) {
          query = query.eq('user_id', userId);
        }

        query = query.order('created_at', { ascending: false }).limit(limit);

        const { data, error: queryError } = await query;

        if (queryError) {
          console.error('[usePosts] Query error:', queryError);
          if (isMounted) {
            setError(queryError.message);
            setPosts([]);
          }
          return;
        }

        if (!isMounted) return;

        // If currentUserId provided, fetch follows for personalization
        const followsMap: { [key: string]: boolean } = {};
        if (currentUserId) {
          try {
            const { data: followsData } = await supabase
              .from('follows')
              .select('following_id')
              .eq('follower_id', currentUserId);

            followsData?.forEach(follow => {
              followsMap[follow.following_id] = true;
            });
          } catch (followErr) {
            console.warn('[usePosts] Failed to fetch follows:', followErr);
          }
        }

        if (!isMounted) return;

        // Get user interaction history for personalization (simplified - skip if fails)
        let userInteractions: UserInteraction[] = [];
        if (currentUserId) {
          try {
            const { data: interactions } = await supabase
              .from('user_interactions')
              .select('content_type, content_id, interaction_type, weight')
              .eq('user_id', currentUserId)
              .order('created_at', { ascending: false })
              .limit(100);

            userInteractions = interactions || [];
          } catch (interactionErr) {
            console.warn('[usePosts] Failed to fetch interactions:', interactionErr);
          }
        }

        if (!isMounted) return;

        // Build user interest profile
        const userInterests = {
          likedUsers: new Set(),
          viewedProducts: new Set(),
          purchasedCategories: new Set(),
          interactedContent: new Set(),
        };

        userInteractions.forEach(interaction => {
          if (interaction.interaction_type === 'like' && interaction.content_type === 'post') {
            // Find posts liked by user to identify preferred creators
            userInterests.interactedContent.add(interaction.content_id);
          }
          if (interaction.interaction_type === 'view' && interaction.content_type === 'product') {
            userInterests.viewedProducts.add(interaction.content_id);
          }
          if (interaction.interaction_type === 'purchase') {
            // This would need category mapping, simplified for now
            userInterests.purchasedCategories.add('general');
          }
        });

        // Process posts with advanced algorithmic scoring
        let processedPosts = data?.map(post => {
          const likeCount = Array.isArray(post.post_likes) ? post.post_likes.length : 0;
          const commentCount = Array.isArray(post.post_comments) ? post.post_comments.length : 0;
          const isFollowed = followsMap[post.user_id] || false;

          // Calculate recency score (newer posts get higher score, max 48 hours worth)
          const hoursAgo = (Date.now() - new Date(post.created_at).getTime()) / (1000 * 60 * 60);
          const recencyScore = Math.max(0, 48 - hoursAgo) * 2;

          // Social engagement score
          const engagementScore = (likeCount * 1.0) + (commentCount * 1.5) + (post.shares_count || 0) * 2.0;

          // Personalization score based on user behavior
          let personalizationScore = 0;
          if (currentUserId) {
            // Follow bonus
            if (isFollowed) personalizationScore += 15;

            // Content interaction bonus
            if (userInterests.interactedContent.has(post.id)) personalizationScore += 10;

            // Creator preference bonus (if user liked other posts from this creator)
            const creatorInteractions = userInteractions.filter(i =>
              i.content_type === 'post' && userInterests.interactedContent.has(i.content_id)
            );
            if (creatorInteractions.length > 0) personalizationScore += 5;

            // Product interest bonus (if post has tagged products user viewed)
            // const taggedProductIds = post.post_product_tags?.map((tag: PostProductTag) => tag.product_id) || [];
            // const viewedTaggedProducts = taggedProductIds.filter((id: string) =>
            //   userInterests.viewedProducts.has(id)
            // );
            // if (viewedTaggedProducts.length > 0) {
            //   personalizationScore += viewedTaggedProducts.length * 3;
            // }
          }

          // Content quality score (based on content length, media presence, etc.)
          let contentQualityScore = 0;
          if (post.content && post.content.length > 50) contentQualityScore += 2;
          if (post.images && post.images.length > 0) contentQualityScore += 3;
          // if (post.post_product_tags && post.post_product_tags.length > 0) contentQualityScore += 4; // Shoppable posts bonus

          // Viral potential score (posts with high engagement get boosted)
          const viralScore = Math.min(engagementScore * 0.1, 10);

          // Final algorithmic score
          const score = recencyScore + engagementScore + personalizationScore + contentQualityScore + viralScore;

          return {
            ...post,
            user_name: post.profiles?.display_name || 'Unknown User',
            user_username: post.profiles?.username || 'unknown',
            user_avatar: post.profiles?.avatar_url || null,
            likeCount,
            commentCount,
            taggedProducts: [], // post.post_product_tags || [],
            score,
            personalizationScore,
            engagementScore,
            recencyScore,
          };
        }) || [];

        // Advanced sorting with personalization and diversity
        if (currentUserId) {
          // Sort by score descending
          processedPosts.sort((a, b) => b.score - a.score);

          // Add diversity: ensure some posts from non-followed users appear
          // Take top 70% personalized, then mix in 30% diverse content
          const personalizedCount = Math.floor(processedPosts.length * 0.7);
          const diversePosts = processedPosts.slice(personalizedCount);

          // Shuffle diverse posts to add serendipity
          for (let i = diversePosts.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [diversePosts[i], diversePosts[j]] = [diversePosts[j], diversePosts[i]];
          }

          // Reconstruct with personalized first, then diverse
          const topPersonalized = processedPosts.slice(0, personalizedCount);
          processedPosts = [...topPersonalized, ...diversePosts.slice(0, Math.floor(processedPosts.length * 0.3))];
        } else {
          // For anonymous users, sort by engagement and recency
          processedPosts.sort((a, b) => {
            const scoreDiff = b.score - a.score;
            if (Math.abs(scoreDiff) > 5) return scoreDiff; // Significant score difference
            // Secondary sort by creation time
            return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
          });
        }

        if (isMounted) {
          setPosts(processedPosts);
        }
    } catch (err) {
      logger.error('usePosts: error', err);
      if (isMounted) {
        setError(err instanceof Error ? err.message : 'Failed to fetch posts');
        setPosts([]); // Set empty array to prevent hanging
      }
    } finally {
      if (isMounted) {
        setLoading(false);
      }
    }
    };

    fetchPosts();
    
    return () => {
      isMounted = false;
    };
  }, [userId, limit, currentUserId]);

  return {
    posts,
    loading,
    error,
  };
}