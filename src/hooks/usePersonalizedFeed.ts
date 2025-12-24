import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { useAuth } from '@/contexts/AuthContext'

export interface FeedPost {
  post_id: string
  user_id: string
  content: string | null
  images: string[]
  videos: string[]
  type: string
  visibility: string
  product_id: string | null
  created_at: string
  engagement_score: number
  is_following: boolean
  author_username: string
  author_display_name: string | null
  author_avatar_url: string | null
  likes_count: number
  comments_count: number
  rank_score: number
}

type FeedType = 'for_you' | 'following' | 'trending'

interface UsePersonalizedFeedOptions {
  feedType?: FeedType
  limit?: number
  enabled?: boolean
}

export function usePersonalizedFeed(options: UsePersonalizedFeedOptions = {}) {
  const { feedType = 'for_you', limit = 20, enabled = true } = options
  const { user } = useAuth()
  const [posts, setPosts] = useState<FeedPost[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [hasMore, setHasMore] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [offset, setOffset] = useState(0)

  const fetchPosts = useCallback(
    async (reset = false) => {
      if (!enabled) {
        setLoading(false)
        return
      }

      const currentOffset = reset ? 0 : offset

      try {
        if (reset) {
          setLoading(true)
          setOffset(0)
        } else {
          setLoadingMore(true)
        }
        setError(null)

        // Try to use the personalized feed function if user is logged in
        if (user) {
          const { data, error: rpcError } = await supabase.rpc('get_personalized_feed', {
            p_user_id: user.id,
            p_limit: limit,
            p_offset: currentOffset,
          })

          if (rpcError) {
            // Fall back to basic query if RPC fails
            console.warn('Personalized feed RPC failed, falling back to basic query:', rpcError)
            await fetchBasicPosts(reset, currentOffset)
            return
          }

          // Map RPC results to FeedPost format
          const fetchedPosts: FeedPost[] = (data || []).map((item: {
            post_id: string
            score: number
            user_id: string
            content: string | null
            images: string[]
            type: string
            created_at: string
            username: string
            display_name: string | null
            avatar_url: string | null
            likes_count: number
            comments_count: number
          }) => ({
            post_id: item.post_id,
            user_id: item.user_id,
            content: item.content,
            images: item.images || [],
            videos: [],
            type: item.type || 'post',
            visibility: 'public',
            product_id: null,
            created_at: item.created_at,
            engagement_score: item.score || 0,
            is_following: false,
            author_username: item.username || 'unknown',
            author_display_name: item.display_name || null,
            author_avatar_url: item.avatar_url || null,
            likes_count: Number(item.likes_count) || 0,
            comments_count: Number(item.comments_count) || 0,
            rank_score: item.score || 0,
          }))

          if (reset) {
            setPosts(fetchedPosts)
          } else {
            setPosts((prev) => [...prev, ...fetchedPosts])
          }

          setHasMore(fetchedPosts.length === limit)
          setOffset(currentOffset + fetchedPosts.length)
        } else {
          await fetchBasicPosts(reset, currentOffset)
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load feed'
        setError(message)
        console.error('Error loading feed:', err)
      } finally {
        setLoading(false)
        setLoadingMore(false)
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user, feedType, limit, offset, enabled]
  )

  const fetchBasicPosts = async (reset: boolean, currentOffset: number) => {
    const query = supabase
      .from('posts')
      .select(
        `
        id,
        user_id,
        content,
        images,
        videos,
        type,
        visibility,
        product_id,
        created_at,
        engagement_score,
        profiles:user_id (
          username,
          display_name,
          avatar_url
        )
      `
      )
      .eq('visibility', 'public')
      .order('created_at', { ascending: false })
      .range(currentOffset, currentOffset + limit - 1)

    const { data, error: queryError } = await query

    if (queryError) {
      throw queryError
    }

    const fetchedPosts: FeedPost[] = (data || []).map((post) => ({
      post_id: post.id,
      user_id: post.user_id,
      content: post.content,
      images: post.images || [],
      videos: post.videos || [],
      type: post.type || 'post',
      visibility: post.visibility,
      product_id: post.product_id,
      created_at: post.created_at,
      engagement_score: post.engagement_score || 0,
      is_following: false,
      author_username: post.profiles?.username || 'unknown',
      author_display_name: post.profiles?.display_name || null,
      author_avatar_url: post.profiles?.avatar_url || null,
      likes_count: 0,
      comments_count: 0,
      rank_score: 0,
    }))

    if (reset) {
      setPosts(fetchedPosts)
    } else {
      setPosts((prev) => [...prev, ...fetchedPosts])
    }

    setHasMore(fetchedPosts.length === limit)
    setOffset(currentOffset + fetchedPosts.length)
  }

  const loadMore = useCallback(() => {
    if (!loadingMore && hasMore) {
      fetchPosts(false)
    }
  }, [fetchPosts, loadingMore, hasMore])

  const refresh = useCallback(() => {
    fetchPosts(true)
  }, [fetchPosts])

  // Initial load and reload when feedType changes
  useEffect(() => {
    fetchPosts(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [feedType, user?.id])

  // Subscribe to real-time updates for new posts
  useEffect(() => {
    if (!enabled) return

    const channel = supabase
      .channel('feed-updates')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'posts',
          filter: 'visibility=eq.public',
        },
        (payload) => {
          // Add new post to the top of the feed
          if (payload.new) {
            // Fetch the full post with author info
            supabase
              .from('posts')
              .select(
                `
                id,
                user_id,
                content,
                images,
                videos,
                type,
                visibility,
                product_id,
                created_at,
                engagement_score,
                profiles:user_id (
                  username,
                  display_name,
                  avatar_url
                )
              `
              )
              .eq('id', payload.new.id)
              .single()
              .then(({ data }) => {
                if (data) {
                  const newPost: FeedPost = {
                    post_id: data.id,
                    user_id: data.user_id,
                    content: data.content,
                    images: data.images || [],
                    videos: data.videos || [],
                    type: data.type || 'post',
                    visibility: data.visibility,
                    product_id: data.product_id,
                    created_at: data.created_at,
                    engagement_score: data.engagement_score || 0,
                    is_following: false,
                    author_username: data.profiles?.username || 'unknown',
                    author_display_name: data.profiles?.display_name || null,
                    author_avatar_url: data.profiles?.avatar_url || null,
                    likes_count: 0,
                    comments_count: 0,
                    rank_score: 100, // New posts get high rank
                  }
                  setPosts((prev) => [newPost, ...prev])
                }
              })
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [enabled])

  return {
    posts,
    loading,
    loadingMore,
    hasMore,
    error,
    loadMore,
    refresh,
  }
}
