// src/hooks/useOptimizedQueries.ts
// Optimized data fetching hooks using React Query for caching and deduplication

import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from '@tanstack/react-query'
import { supabase } from '@/integrations/supabase/client'
import { useAuth } from '@/contexts/AuthContext'

// Query key factory for consistent key management
export const queryKeys = {
  // Products
  products: {
    all: ['products'] as const,
    lists: () => [...queryKeys.products.all, 'list'] as const,
    list: (filters: Record<string, unknown>) => [...queryKeys.products.lists(), filters] as const,
    details: () => [...queryKeys.products.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.products.details(), id] as const,
    byCategory: (categoryPath: string) => [...queryKeys.products.all, 'category', categoryPath] as const,
    bySeller: (sellerId: string) => [...queryKeys.products.all, 'seller', sellerId] as const,
    trending: () => [...queryKeys.products.all, 'trending'] as const,
    search: (query: string) => [...queryKeys.products.all, 'search', query] as const,
  },
  
  // Posts
  posts: {
    all: ['posts'] as const,
    lists: () => [...queryKeys.posts.all, 'list'] as const,
    list: (filters: Record<string, unknown>) => [...queryKeys.posts.lists(), filters] as const,
    detail: (id: string) => [...queryKeys.posts.all, id] as const,
    byUser: (userId: string) => [...queryKeys.posts.all, 'user', userId] as const,
    feed: (userId: string) => [...queryKeys.posts.all, 'feed', userId] as const,
  },
  
  // Profiles
  profiles: {
    all: ['profiles'] as const,
    detail: (id: string) => [...queryKeys.profiles.all, id] as const,
    byUsername: (username: string) => [...queryKeys.profiles.all, 'username', username] as const,
  },
  
  // Categories
  categories: {
    all: ['categories'] as const,
    tree: () => [...queryKeys.categories.all, 'tree'] as const,
    byLevel: (level: number) => [...queryKeys.categories.all, 'level', level] as const,
    byParent: (parentId: string | null) => [...queryKeys.categories.all, 'parent', parentId] as const,
  },
  
  // Stats
  stats: {
    platform: ['stats', 'platform'] as const,
    seller: (sellerId: string) => ['stats', 'seller', sellerId] as const,
  },
  
  // Notifications
  notifications: {
    all: ['notifications'] as const,
    unread: (userId: string) => [...queryKeys.notifications.all, 'unread', userId] as const,
  },
}

// ============================================================================
// PRODUCTS HOOKS
// ============================================================================

interface ProductFilters {
  categoryPath?: string
  sellerId?: string
  status?: string
  limit?: number
  offset?: number
  sortBy?: 'newest' | 'price_asc' | 'price_desc' | 'popular'
}

export function useProducts(filters: ProductFilters = {}) {
  const {
    categoryPath,
    sellerId,
    status = 'active',
    limit = 20,
    offset = 0,
    sortBy = 'newest',
  } = filters

  return useQuery({
    queryKey: queryKeys.products.list({ categoryPath, sellerId, status, limit, offset, sortBy }),
    queryFn: async () => {
      let query = supabase
        .from('products')
        .select(`
          id, title, price, images, status, category_path, created_at,
          seller_id,
          profiles!products_seller_id_fkey(id, username, display_name, avatar_url, seller_rating)
        `)
        .eq('status', status)
        .range(offset, offset + limit - 1)

      if (categoryPath) {
        query = query.ilike('category_path', `${categoryPath}%`)
      }

      if (sellerId) {
        query = query.eq('seller_id', sellerId)
      }

      // Apply sorting
      switch (sortBy) {
        case 'price_asc':
          query = query.order('price', { ascending: true })
          break
        case 'price_desc':
          query = query.order('price', { ascending: false })
          break
        case 'popular':
          query = query.order('trending_score', { ascending: false, nullsFirst: false })
          break
        default:
          query = query.order('created_at', { ascending: false })
      }

      const { data, error } = await query

      if (error) throw error
      return data
    },
    staleTime: 2 * 60 * 1000, // 2 minutes for product listings
  })
}

export function useProductDetail(productId: string) {
  return useQuery({
    queryKey: queryKeys.products.detail(productId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('products')
        .select(`
          *,
          profiles!products_seller_id_fkey(
            id, username, display_name, avatar_url, 
            seller_rating, seller_verified, seller_level
          ),
          auctions(*)
        `)
        .eq('id', productId)
        .single()

      if (error) throw error
      return data
    },
    enabled: !!productId,
    staleTime: 5 * 60 * 1000, // 5 minutes for individual product
  })
}

export function useTrendingProducts(limit = 10) {
  return useQuery({
    queryKey: queryKeys.products.trending(),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('products')
        .select(`
          id, title, price, images, category_path,
          profiles!products_seller_id_fkey(username, display_name)
        `)
        .eq('status', 'active')
        .order('trending_score', { ascending: false, nullsFirst: false })
        .limit(limit)

      if (error) throw error
      return data
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

// Infinite scroll products
export function useInfiniteProducts(filters: Omit<ProductFilters, 'offset'> = {}) {
  const pageSize = filters.limit || 20

  return useInfiniteQuery({
    queryKey: queryKeys.products.list({ ...filters, infinite: true }),
    queryFn: async ({ pageParam = 0 }) => {
      const offset = pageParam * pageSize
      
      let query = supabase
        .from('products')
        .select(`
          id, title, price, images, status, category_path,
          profiles!products_seller_id_fkey(username, display_name, avatar_url)
        `)
        .eq('status', filters.status || 'active')
        .range(offset, offset + pageSize - 1)
        .order('created_at', { ascending: false })

      if (filters.categoryPath) {
        query = query.ilike('category_path', `${filters.categoryPath}%`)
      }

      const { data, error } = await query

      if (error) throw error
      return { data, nextPage: data.length === pageSize ? pageParam + 1 : undefined }
    },
    getNextPageParam: (lastPage) => lastPage.nextPage,
    initialPageParam: 0,
    staleTime: 2 * 60 * 1000,
  })
}

// ============================================================================
// PROFILE HOOKS
// ============================================================================

export function useProfile(userId: string) {
  return useQuery({
    queryKey: queryKeys.profiles.detail(userId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()

      if (error) throw error
      return data
    },
    enabled: !!userId,
    staleTime: 10 * 60 * 1000, // 10 minutes for profile
  })
}

export function useProfileByUsername(username: string) {
  return useQuery({
    queryKey: queryKeys.profiles.byUsername(username),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('username', username)
        .single()

      if (error) throw error
      return data
    },
    enabled: !!username,
    staleTime: 10 * 60 * 1000,
  })
}

// ============================================================================
// CATEGORY HOOKS
// ============================================================================

export function useCategoryTree() {
  return useQuery({
    queryKey: queryKeys.categories.tree(),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .eq('is_active', true)
        .order('level', { ascending: true })
        .order('sort_order', { ascending: true })

      if (error) throw error
      return data
    },
    staleTime: 30 * 60 * 1000, // 30 minutes - categories rarely change
  })
}

export function useRootCategories() {
  return useQuery({
    queryKey: queryKeys.categories.byLevel(1),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .eq('level', 1)
        .eq('is_active', true)
        .order('sort_order', { ascending: true })

      if (error) throw error
      return data
    },
    staleTime: 30 * 60 * 1000,
  })
}

// ============================================================================
// SEARCH HOOKS
// ============================================================================

export function useProductSearch(query: string) {
  return useQuery({
    queryKey: queryKeys.products.search(query),
    queryFn: async () => {
      if (!query.trim()) return []

      const { data, error } = await supabase
        .from('products')
        .select(`
          id, title, price, images,
          profiles!products_seller_id_fkey(username, display_name)
        `)
        .eq('status', 'active')
        .or(`title.ilike.%${query}%,description.ilike.%${query}%`)
        .limit(20)

      if (error) throw error
      return data
    },
    enabled: query.length >= 2, // Only search when 2+ characters
    staleTime: 60 * 1000, // 1 minute for search results
  })
}

// ============================================================================
// NOTIFICATION HOOKS
// ============================================================================

export function useUnreadNotifications() {
  const { user } = useAuth()

  return useQuery({
    queryKey: user ? queryKeys.notifications.unread(user.id) : ['none'],
    queryFn: async () => {
      if (!user) return { count: 0, notifications: [] }

      const { data, count, error } = await supabase
        .from('notifications')
        .select('*', { count: 'exact' })
        .eq('user_id', user.id)
        .is('read_at', null)
        .order('created_at', { ascending: false })
        .limit(10)

      if (error) throw error
      return { count: count || 0, notifications: data || [] }
    },
    enabled: !!user,
    staleTime: 30 * 1000, // 30 seconds for notifications
    refetchInterval: 60 * 1000, // Refetch every minute
  })
}

// ============================================================================
// MUTATION HOOKS
// ============================================================================

export function useOptimisticLike() {
  const queryClient = useQueryClient()
  const { user } = useAuth()

  return useMutation({
    mutationFn: async ({ postId, isLiked }: { postId: string; isLiked: boolean }) => {
      if (!user) throw new Error('Must be logged in')

      if (isLiked) {
        // Unlike
        const { error } = await supabase
          .from('likes')
          .delete()
          .eq('post_id', postId)
          .eq('user_id', user.id)

        if (error) throw error
      } else {
        // Like
        const { error } = await supabase
          .from('likes')
          .insert({ post_id: postId, user_id: user.id })

        if (error) throw error
      }

      return { postId, newState: !isLiked }
    },
    // Optimistic update
    onMutate: async ({ postId, isLiked }) => {
      // Cancel outgoing queries
      await queryClient.cancelQueries({ queryKey: queryKeys.posts.detail(postId) })

      // Snapshot previous value
      const previousPost = queryClient.getQueryData(queryKeys.posts.detail(postId))

      // Optimistically update
      queryClient.setQueryData(queryKeys.posts.detail(postId), (old: { likes_count?: number } | undefined) => {
        if (!old) return old
        return {
          ...old,
          likes_count: isLiked ? (old.likes_count || 0) - 1 : (old.likes_count || 0) + 1,
        }
      })

      return { previousPost }
    },
    onError: (err, variables, context) => {
      // Rollback on error
      if (context?.previousPost) {
        queryClient.setQueryData(
          queryKeys.posts.detail(variables.postId),
          context.previousPost
        )
      }
    },
    onSettled: (data) => {
      // Refetch to ensure consistency
      if (data?.postId) {
        queryClient.invalidateQueries({ queryKey: queryKeys.posts.detail(data.postId) })
      }
    },
  })
}

// ============================================================================
// PREFETCH HELPERS
// ============================================================================

export function usePrefetchProduct() {
  const queryClient = useQueryClient()

  return (productId: string) => {
    queryClient.prefetchQuery({
      queryKey: queryKeys.products.detail(productId),
      queryFn: async () => {
        const { data, error } = await supabase
          .from('products')
          .select(`
            *,
            profiles!products_seller_id_fkey(*)
          `)
          .eq('id', productId)
          .single()

        if (error) throw error
        return data
      },
      staleTime: 5 * 60 * 1000,
    })
  }
}

