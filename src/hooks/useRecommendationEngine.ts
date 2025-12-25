// src/hooks/useRecommendationEngine.ts
// Hybrid recommendation system - personalized + trending + content-based

import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/integrations/supabase/client'
import { useAuth } from '@/contexts/AuthContext'

// ============================================================================
// TYPES
// ============================================================================

export interface RecommendedProduct {
  id: string
  title: string
  price: number
  images: string[]
  seller_id: string
  seller_name?: string
  rating?: number
  reason: string
  score: number
}

export interface RecommendedUser {
  id: string
  username: string
  display_name: string | null
  avatar_url: string | null
  bio?: string
  reason: string
  score: number
}

export interface RecommendedPost {
  id: string
  content: string
  images: string[]
  user_id: string
  username: string
  avatar_url: string | null
  reason: string
  score: number
}

type RecommendationType = 'product' | 'user' | 'post'

// ============================================================================
// PERSONALIZED RECOMMENDATIONS (logged in users)
// ============================================================================

export function usePersonalizedProductRecommendations(limit = 12) {
  const { user } = useAuth()

  return useQuery({
    queryKey: ['personalized-products', user?.id, limit],
    queryFn: async () => {
      if (!user?.id) return []

      // Get user's interaction history
      const { data: interactions } = await supabase
        .from('user_interactions')
        .select('content_type, content_id, interaction_type, weight')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(100)

      // Get user's purchase history
      const { data: purchases } = await supabase
        .from('orders')
        .select('order_items(product_id)')
        .eq('buyer_id', user.id)
        .limit(20)

      // Extract viewed/liked product IDs and categories
      const viewedProductIds = new Set<string>()
      const likedProductIds = new Set<string>()
      const purchasedProductIds = new Set<string>()
      const viewedCategories = new Set<string>()

      interactions?.forEach(i => {
        if (i.content_type === 'product') {
          viewedProductIds.add(i.content_id)
          if (i.interaction_type === 'like') {
            likedProductIds.add(i.content_id)
          }
        } else if (i.content_type === 'category') {
          viewedCategories.add(i.content_id)
        }
      })

      purchases?.forEach(p => {
        const items = p.order_items as { product_id: string }[] | null
        items?.forEach(item => purchasedProductIds.add(item.product_id))
      })

      // Get category preferences from viewed/purchased products
      const interactedProductIds = [...viewedProductIds, ...purchasedProductIds].slice(0, 20)
      
      let categoryPreferences: string[] = []
      if (interactedProductIds.length > 0) {
        const { data: products } = await supabase
          .from('products')
          .select('category_id')
          .in('id', interactedProductIds)
        
        categoryPreferences = products?.map(p => p.category_id).filter(Boolean) as string[] || []
      }

      // Build recommendations with scoring
      const recommendations: RecommendedProduct[] = []

      // 1. Similar to viewed products (content-based)
      if (viewedProductIds.size > 0) {
        const recentlyViewed = [...viewedProductIds].slice(0, 5)
        const { data: similarProducts } = await supabase
          .from('products')
          .select('id, title, price, images, seller_id, category_id')
          .in('category_id', categoryPreferences.slice(0, 3))
          .not('id', 'in', `(${[...viewedProductIds, ...purchasedProductIds].join(',') || 'null'})`)
          .eq('status', 'active')
          .limit(limit / 2)

        similarProducts?.forEach(p => {
          recommendations.push({
            id: p.id,
            title: p.title,
            price: p.price,
            images: p.images || [],
            seller_id: p.seller_id,
            reason: 'Based on your browsing history',
            score: 80 + Math.random() * 20,
          })
        })
      }

      // 2. Popular in categories you like
      if (categoryPreferences.length > 0) {
        const { data: categoryProducts } = await supabase
          .from('products')
          .select('id, title, price, images, seller_id')
          .in('category_id', categoryPreferences)
          .not('id', 'in', `(${[...viewedProductIds, ...purchasedProductIds, ...recommendations.map(r => r.id)].join(',') || 'null'})`)
          .eq('status', 'active')
          .order('views', { ascending: false })
          .limit(limit / 3)

        categoryProducts?.forEach(p => {
          recommendations.push({
            id: p.id,
            title: p.title,
            price: p.price,
            images: p.images || [],
            seller_id: p.seller_id,
            reason: 'Popular in categories you like',
            score: 60 + Math.random() * 20,
          })
        })
      }

      // 3. Trending products as filler
      if (recommendations.length < limit) {
        const { data: trending } = await supabase
          .from('products')
          .select('id, title, price, images, seller_id')
          .not('id', 'in', `(${[...viewedProductIds, ...recommendations.map(r => r.id)].join(',') || 'null'})`)
          .eq('status', 'active')
          .order('views', { ascending: false })
          .limit(limit - recommendations.length)

        trending?.forEach(p => {
          recommendations.push({
            id: p.id,
            title: p.title,
            price: p.price,
            images: p.images || [],
            seller_id: p.seller_id,
            reason: 'Trending now',
            score: 40 + Math.random() * 20,
          })
        })
      }

      // Sort by score and deduplicate
      const seen = new Set<string>()
      return recommendations
        .filter(r => {
          if (seen.has(r.id)) return false
          seen.add(r.id)
          return true
        })
        .sort((a, b) => b.score - a.score)
        .slice(0, limit)
    },
    enabled: !!user?.id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

// ============================================================================
// NON-PERSONALIZED RECOMMENDATIONS (logged out / anonymous)
// ============================================================================

export function useTrendingProducts(limit = 12) {
  return useQuery({
    queryKey: ['trending-products', limit],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('products')
        .select('id, title, price, images, seller_id, views')
        .eq('status', 'active')
        .order('views', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(limit)

      if (error) throw error

      return (data || []).map(p => ({
        id: p.id,
        title: p.title,
        price: p.price,
        images: p.images || [],
        seller_id: p.seller_id,
        reason: 'Trending now',
        score: 100,
      })) as RecommendedProduct[]
    },
    staleTime: 60 * 1000, // 1 minute
  })
}

export function usePopularCategories(limit = 8) {
  return useQuery({
    queryKey: ['popular-categories', limit],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('categories')
        .select('id, name, slug, icon_url')
        .eq('is_active', true)
        .eq('level', 1)
        .order('sort_order')
        .limit(limit)

      if (error) throw error
      return data || []
    },
    staleTime: 10 * 60 * 1000, // 10 minutes
  })
}

export function useTopRatedSellers(limit = 6) {
  return useQuery({
    queryKey: ['top-sellers', limit],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, username, display_name, avatar_url, seller_rating, bio')
        .eq('role', 'seller')
        .eq('seller_verified', true)
        .order('seller_rating', { ascending: false })
        .limit(limit)

      if (error) throw error

      return (data || []).map(s => ({
        id: s.id,
        username: s.username,
        display_name: s.display_name,
        avatar_url: s.avatar_url,
        bio: s.bio,
        reason: `⭐ ${s.seller_rating?.toFixed(1) || '5.0'} rated seller`,
        score: (s.seller_rating || 5) * 20,
      })) as RecommendedUser[]
    },
    staleTime: 5 * 60 * 1000,
  })
}

// ============================================================================
// FOLLOW SUGGESTIONS
// ============================================================================

export function useFollowSuggestions(limit = 6) {
  const { user } = useAuth()

  return useQuery({
    queryKey: ['follow-suggestions', user?.id, limit],
    queryFn: async () => {
      // Get users the current user already follows
      const following = new Set<string>()
      
      if (user?.id) {
        const { data: followsData } = await supabase
          .from('follows')
          .select('following_id')
          .eq('follower_id', user.id)
        
        followsData?.forEach(f => following.add(f.following_id))
      }

      // Find active users with engagement
      const { data, error } = await supabase
        .from('profiles')
        .select('id, username, display_name, avatar_url, bio')
        .neq('id', user?.id || '')
        .order('created_at', { ascending: false })
        .limit(limit * 2)

      if (error) throw error

      return (data || [])
        .filter(u => !following.has(u.id))
        .slice(0, limit)
        .map(u => ({
          id: u.id,
          username: u.username,
          display_name: u.display_name,
          avatar_url: u.avatar_url,
          bio: u.bio,
          reason: 'Suggested for you',
          score: 50 + Math.random() * 50,
        })) as RecommendedUser[]
    },
    staleTime: 5 * 60 * 1000,
  })
}

// ============================================================================
// RELATED PRODUCTS (for product detail pages)
// ============================================================================

export function useRelatedProducts(productId: string | undefined, categoryId: string | undefined, limit = 6) {
  return useQuery({
    queryKey: ['related-products', productId, categoryId, limit],
    queryFn: async () => {
      if (!categoryId) return []

      const { data, error } = await supabase
        .from('products')
        .select('id, title, price, images, seller_id')
        .eq('category_id', categoryId)
        .eq('status', 'active')
        .neq('id', productId || '')
        .order('views', { ascending: false })
        .limit(limit)

      if (error) throw error

      return (data || []).map(p => ({
        id: p.id,
        title: p.title,
        price: p.price,
        images: p.images || [],
        seller_id: p.seller_id,
        reason: 'Similar products',
        score: 70 + Math.random() * 30,
      })) as RecommendedProduct[]
    },
    enabled: !!categoryId,
    staleTime: 5 * 60 * 1000,
  })
}

// ============================================================================
// "BECAUSE YOU VIEWED" RECOMMENDATIONS
// ============================================================================

export function useBecauseYouViewed(limit = 4) {
  const { user } = useAuth()

  return useQuery({
    queryKey: ['because-you-viewed', user?.id, limit],
    queryFn: async () => {
      if (!user?.id) return []

      // Get recently viewed products
      const { data: interactions } = await supabase
        .from('user_interactions')
        .select('content_id')
        .eq('user_id', user.id)
        .eq('content_type', 'product')
        .eq('interaction_type', 'view')
        .order('created_at', { ascending: false })
        .limit(3)

      if (!interactions || interactions.length === 0) return []

      const viewedIds = interactions.map(i => i.content_id)

      // Get details of viewed products
      const { data: viewedProducts } = await supabase
        .from('products')
        .select('id, title, category_id')
        .in('id', viewedIds)
        .limit(1)

      if (!viewedProducts || viewedProducts.length === 0) return []

      const sourceProduct = viewedProducts[0]
      const categoryId = sourceProduct.category_id

      // Find similar products
      const { data: similar } = await supabase
        .from('products')
        .select('id, title, price, images, seller_id')
        .eq('category_id', categoryId)
        .eq('status', 'active')
        .not('id', 'in', `(${viewedIds.join(',')})`)
        .order('views', { ascending: false })
        .limit(limit)

      return {
        source: sourceProduct.title,
        products: (similar || []).map(p => ({
          id: p.id,
          title: p.title,
          price: p.price,
          images: p.images || [],
          seller_id: p.seller_id,
          reason: `Because you viewed "${sourceProduct.title}"`,
          score: 75,
        })) as RecommendedProduct[],
      }
    },
    enabled: !!user?.id,
    staleTime: 5 * 60 * 1000,
  })
}

// ============================================================================
// COMBINED RECOMMENDATIONS HOOK
// ============================================================================

export function useRecommendations() {
  const { user } = useAuth()
  
  const personalizedProducts = usePersonalizedProductRecommendations()
  const trendingProducts = useTrendingProducts()
  const followSuggestions = useFollowSuggestions()
  const topSellers = useTopRatedSellers()
  const becauseYouViewed = useBecauseYouViewed()

  // Use personalized for logged in, trending for anonymous
  const products = user?.id 
    ? personalizedProducts.data || [] 
    : trendingProducts.data || []

  return {
    products,
    users: followSuggestions.data || [],
    sellers: topSellers.data || [],
    becauseYouViewed: becauseYouViewed.data,
    isLoading: 
      personalizedProducts.isLoading || 
      trendingProducts.isLoading || 
      followSuggestions.isLoading,
    isPersonalized: !!user?.id,
  }
}
