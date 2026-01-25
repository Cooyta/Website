// src/hooks/usePersonalizedCategories.ts
// Personalized category recommendations based on user behavior

import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { useAuth } from '@/contexts/AuthContext'

interface CategoryRecommendation {
  id: string
  name: string
  slug: string
  icon: string | null
  score: number // Relevance score 0-100
  reason: 'browsing' | 'purchase' | 'search' | 'trending'
}

interface UserBehaviorData {
  browsedCategories: Map<string, number>
  purchasedCategories: Map<string, number>
  searchedCategories: Map<string, number>
}

// Local storage key for anonymous user data
const ANONYMOUS_BEHAVIOR_KEY = 'bor_anon_behavior'

// Get anonymous user behavior from localStorage
const getAnonymousBehavior = (): UserBehaviorData => {
  try {
    const stored = localStorage.getItem(ANONYMOUS_BEHAVIOR_KEY)
    if (stored) {
      const parsed = JSON.parse(stored)
      return {
        browsedCategories: new Map(parsed.browsed || []),
        purchasedCategories: new Map(parsed.purchased || []),
        searchedCategories: new Map(parsed.searched || [])
      }
    }
  } catch {
    // Ignore parse errors
  }
  return {
    browsedCategories: new Map(),
    purchasedCategories: new Map(),
    searchedCategories: new Map()
  }
}

// Save anonymous user behavior to localStorage
const saveAnonymousBehavior = (data: UserBehaviorData) => {
  try {
    localStorage.setItem(ANONYMOUS_BEHAVIOR_KEY, JSON.stringify({
      browsed: Array.from(data.browsedCategories.entries()),
      purchased: Array.from(data.purchasedCategories.entries()),
      searched: Array.from(data.searchedCategories.entries())
    }))
  } catch {
    // Ignore storage errors
  }
}

export function usePersonalizedCategories(limit = 8) {
  const { user } = useAuth()
  const [recommendations, setRecommendations] = useState<CategoryRecommendation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const calculateRecommendations = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      // Get behavior data
      const behaviorData: UserBehaviorData = user?.id 
        ? await fetchUserBehavior(user.id)
        : getAnonymousBehavior()

      // Fetch all active categories
      const { data: categories, error: catError } = await supabase
        .from('categories')
        .select('id, name, slug, icon, level')
        .eq('is_active', true)
        .lte('level', 2) // Only recommend top 2 levels
        .order('sort_order', { ascending: true })

      if (catError) throw catError

      if (!categories || categories.length === 0) {
        setRecommendations([])
        setLoading(false)
        return
      }

      // Calculate scores for each category
      const scoredCategories: CategoryRecommendation[] = categories.map(cat => {
        let score = 0
        let reason: CategoryRecommendation['reason'] = 'trending'

        // Browsing history weight (max 30 points)
        const browseCount = behaviorData.browsedCategories.get(cat.slug) || 0
        if (browseCount > 0) {
          score += Math.min(30, browseCount * 5)
          reason = 'browsing'
        }

        // Purchase history weight (max 50 points)
        const purchaseCount = behaviorData.purchasedCategories.get(cat.slug) || 0
        if (purchaseCount > 0) {
          score += Math.min(50, purchaseCount * 15)
          reason = 'purchase'
        }

        // Search history weight (max 20 points)
        const searchCount = behaviorData.searchedCategories.get(cat.slug) || 0
        if (searchCount > 0) {
          score += Math.min(20, searchCount * 5)
          if (score === 0) reason = 'search'
        }

        return {
          id: cat.id,
          name: cat.name,
          slug: cat.slug,
          icon: cat.icon,
          score,
          reason
        }
      })

      // Sort by score and take top N
      const topRecommendations = scoredCategories
        .sort((a, b) => b.score - a.score)
        .slice(0, limit)

      // If no personalized data, add some trending categories
      if (topRecommendations.every(r => r.score === 0)) {
        // Fetch trending categories based on product count
        const { data: trending } = await supabase
          .from('categories')
          .select('id, name, slug, icon, product_count')
          .eq('is_active', true)
          .eq('level', 1)
          .order('product_count', { ascending: false })
          .limit(limit)

        if (trending) {
          setRecommendations(trending.map((cat, index) => ({
            id: cat.id,
            name: cat.name,
            slug: cat.slug,
            icon: cat.icon,
            score: 100 - index * 10,
            reason: 'trending' as const
          })))
        } else {
          setRecommendations(topRecommendations)
        }
      } else {
        setRecommendations(topRecommendations)
      }
    } catch (err) {
      console.error('Error calculating personalized categories:', err)
      setError('Failed to load recommendations')
    } finally {
      setLoading(false)
    }
  }, [user?.id, limit])

  useEffect(() => {
    calculateRecommendations()
  }, [calculateRecommendations])

  // Track category view
  const trackCategoryView = useCallback((categorySlug: string) => {
    if (user?.id) {
      // Store in database for logged-in users
      trackUserCategoryView(user.id, categorySlug)
    } else {
      // Store in localStorage for anonymous users
      const behavior = getAnonymousBehavior()
      const currentCount = behavior.browsedCategories.get(categorySlug) || 0
      behavior.browsedCategories.set(categorySlug, currentCount + 1)
      saveAnonymousBehavior(behavior)
    }
  }, [user?.id])

  // Track search
  const trackSearch = useCallback((categorySlug: string) => {
    if (user?.id) {
      trackUserSearch(user.id, categorySlug)
    } else {
      const behavior = getAnonymousBehavior()
      const currentCount = behavior.searchedCategories.get(categorySlug) || 0
      behavior.searchedCategories.set(categorySlug, currentCount + 1)
      saveAnonymousBehavior(behavior)
    }
  }, [user?.id])

  return {
    recommendations,
    loading,
    error,
    refresh: calculateRecommendations,
    trackCategoryView,
    trackSearch
  }
}

// Helper function to fetch user behavior from database
async function fetchUserBehavior(userId: string): Promise<UserBehaviorData> {
  const data: UserBehaviorData = {
    browsedCategories: new Map(),
    purchasedCategories: new Map(),
    searchedCategories: new Map()
  }

  try {
    // Get recent product views (browsing)
    const { data: views } = await supabase
      .from('analytics_events')
      .select('metadata')
      .eq('user_id', userId)
      .eq('event_type', 'page_view')
      .gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()) // Last 30 days
      .limit(100)

    if (views) {
      views.forEach(view => {
        const category = view.metadata?.category_slug
        if (category) {
          const count = data.browsedCategories.get(category) || 0
          data.browsedCategories.set(category, count + 1)
        }
      })
    }

    // Get purchase history
    const { data: orders } = await supabase
      .from('orders')
      .select(`
        order_items(
          products(category_path)
        )
      `)
      .eq('buyer_id', userId)
      .gte('created_at', new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString()) // Last 90 days
      .limit(50)

    if (orders) {
      orders.forEach(order => {
        const items = order.order_items as Array<{ products?: { category_path?: string } }>
        items?.forEach(item => {
          const categoryPath = item.products?.category_path
          if (categoryPath) {
            const topCategory = categoryPath.split('.')[0]
            const count = data.purchasedCategories.get(topCategory) || 0
            data.purchasedCategories.set(topCategory, count + 1)
          }
        })
      })
    }

    // Get search history
    const { data: searches } = await supabase
      .from('analytics_events')
      .select('metadata')
      .eq('user_id', userId)
      .eq('event_type', 'search')
      .gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())
      .limit(50)

    if (searches) {
      searches.forEach(search => {
        const category = search.metadata?.category_slug
        if (category) {
          const count = data.searchedCategories.get(category) || 0
          data.searchedCategories.set(category, count + 1)
        }
      })
    }
  } catch (err) {
    console.error('Error fetching user behavior:', err)
  }

  return data
}

// Helper to track category view in database
async function trackUserCategoryView(userId: string, categorySlug: string) {
  try {
    await supabase.from('analytics_events').insert({
      user_id: userId,
      event_type: 'page_view',
      metadata: { category_slug: categorySlug }
    })
  } catch {
    // Silently fail - don't break UX for analytics
  }
}

// Helper to track search in database
async function trackUserSearch(userId: string, categorySlug: string) {
  try {
    await supabase.from('analytics_events').insert({
      user_id: userId,
      event_type: 'search',
      metadata: { category_slug: categorySlug }
    })
  } catch {
    // Silently fail
  }
}

