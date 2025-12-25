// src/hooks/useAnalytics.ts
// React hooks for analytics tracking and dashboard data

import { useEffect, useCallback, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { supabase } from '@/integrations/supabase/client'
import { useAuth } from '@/contexts/AuthContext'
import { analytics, usePageTracking, useScrollTracking } from '@/lib/analytics'

// Re-export core hooks
export { usePageTracking, useScrollTracking }

/**
 * Initialize analytics with user context
 */
export function useAnalyticsInit() {
  const { user } = useAuth()

  useEffect(() => {
    analytics.setUserId(user?.id || null)
  }, [user?.id])

  // Track page views
  usePageTracking()
  
  // Track scroll depth
  useScrollTracking()
}

/**
 * Track product views with deduplication
 */
export function useProductViewTracking(productId: string | undefined, enabled = true) {
  const trackedRef = useRef<Set<string>>(new Set())

  useEffect(() => {
    if (!productId || !enabled) return
    
    // Prevent duplicate tracking in same session
    if (trackedRef.current.has(productId)) return
    trackedRef.current.add(productId)

    analytics.trackProductView({
      product_id: productId,
    })
  }, [productId, enabled])
}

/**
 * Track auction views
 */
export function useAuctionViewTracking(auctionId: string | undefined) {
  const trackedRef = useRef<Set<string>>(new Set())

  useEffect(() => {
    if (!auctionId) return
    if (trackedRef.current.has(auctionId)) return
    trackedRef.current.add(auctionId)

    analytics.trackAuctionView({
      auction_id: auctionId,
    })
  }, [auctionId])
}

/**
 * Track search events
 */
export function useSearchTracking() {
  const trackSearch = useCallback((query: string, resultsCount: number, searchType: 'text' | 'voice' | 'image' = 'text') => {
    analytics.trackSearch({
      query,
      search_type: searchType,
      results_count: resultsCount,
    })
  }, [])

  const trackResultClick = useCallback((query: string, resultId: string, position: number) => {
    analytics.trackSearchResultClick({
      query,
      search_type: 'text',
      results_count: 0,
      clicked_result_id: resultId,
      clicked_result_position: position,
    })
  }, [])

  return { trackSearch, trackResultClick }
}

/**
 * Track cart events
 */
export function useCartTracking() {
  const trackAddToCart = useCallback((productId: string, price?: number, quantity = 1) => {
    analytics.trackAddToCart({
      product_id: productId,
      price,
      quantity,
    })
  }, [])

  const trackRemoveFromCart = useCallback((productId: string) => {
    analytics.trackRemoveFromCart({
      product_id: productId,
    })
  }, [])

  return { trackAddToCart, trackRemoveFromCart }
}

/**
 * Track purchase events
 */
export function usePurchaseTracking() {
  const trackPurchaseInitiated = useCallback((cartTotal: number, itemCount: number, currency = 'USD') => {
    analytics.trackPurchaseInitiated({
      cart_total: cartTotal,
      currency,
      item_count: itemCount,
    })
  }, [])

  const trackPurchaseCompleted = useCallback((orderId: string, total: number, itemCount: number, paymentMethod: string, currency = 'USD') => {
    analytics.trackPurchaseCompleted({
      order_id: orderId,
      total,
      currency,
      item_count: itemCount,
      payment_method: paymentMethod,
    })
  }, [])

  const trackPurchaseFailed = useCallback((errorType?: string, cartTotal?: number) => {
    analytics.trackPurchaseFailed({
      error_type: errorType,
      cart_total: cartTotal,
    })
  }, [])

  return { trackPurchaseInitiated, trackPurchaseCompleted, trackPurchaseFailed }
}

/**
 * Track content engagement
 */
export function useContentTracking() {
  const trackLike = useCallback((contentId: string, contentType: string) => {
    analytics.trackLike({ content_id: contentId, content_type: contentType })
  }, [])

  const trackComment = useCallback((contentId: string, contentType: string) => {
    analytics.trackComment({ content_id: contentId, content_type: contentType })
  }, [])

  const trackShare = useCallback((contentId: string, contentType: string, shareMethod: string) => {
    analytics.trackContentShare({
      content_id: contentId,
      content_type: contentType as 'post' | 'video' | 'story',
      share_method: shareMethod,
    })
  }, [])

  const trackFollow = useCallback((creatorId: string) => {
    analytics.trackFollow({ creator_id: creatorId })
  }, [])

  return { trackLike, trackComment, trackShare, trackFollow }
}

// ============================================================================
// DASHBOARD DATA HOOKS (Admin only)
// ============================================================================

interface AnalyticsSummary {
  event_name: string
  event_count: number
  unique_sessions: number
  avg_per_day: number
}

/**
 * Fetch analytics summary for dashboard
 */
export function useAnalyticsSummary(namespace?: string, days = 7) {
  return useQuery({
    queryKey: ['analytics-summary', namespace, days],
    queryFn: async () => {
      const startDate = new Date()
      startDate.setDate(startDate.getDate() - days)
      
      const { data, error } = await supabase.rpc('get_analytics_summary', {
        p_namespace: namespace || null,
        p_start_date: startDate.toISOString(),
        p_end_date: new Date().toISOString(),
      })

      if (error) throw error
      return data as AnalyticsSummary[]
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

interface TopProduct {
  product_id: string
  product_title: string
  views: number
  cart_adds: number
  purchases: number
  engagement_score: number
}

/**
 * Fetch top products by engagement
 */
export function useTopProducts(limit = 10, period: 'day' | 'week' | 'month' | 'all' = 'week') {
  return useQuery({
    queryKey: ['top-products', limit, period],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_top_products_by_engagement', {
        p_limit: limit,
        p_period: period,
      })

      if (error) throw error
      return data as TopProduct[]
    },
    staleTime: 5 * 60 * 1000,
  })
}

interface FunnelStep {
  step_number: number
  step_name: string
  sessions: number
  conversion_rate: number
}

/**
 * Fetch conversion funnel data
 */
export function useFunnelAnalysis(funnelName: string, days = 30) {
  return useQuery({
    queryKey: ['funnel-analysis', funnelName, days],
    queryFn: async () => {
      const startDate = new Date()
      startDate.setDate(startDate.getDate() - days)
      
      const { data, error } = await supabase.rpc('get_funnel_analysis', {
        p_funnel_name: funnelName,
        p_start_date: startDate.toISOString(),
      })

      if (error) throw error
      return data as FunnelStep[]
    },
    staleTime: 5 * 60 * 1000,
  })
}

/**
 * Fetch popular searches
 */
export function usePopularSearches() {
  return useQuery({
    queryKey: ['popular-searches'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('popular_searches')
        .select('*')
        .limit(20)

      if (error) throw error
      return data
    },
    staleTime: 10 * 60 * 1000, // 10 minutes
  })
}

/**
 * Fetch real-time active users (approximation)
 */
export function useActiveUsers() {
  return useQuery({
    queryKey: ['active-users'],
    queryFn: async () => {
      const fiveMinutesAgo = new Date()
      fiveMinutesAgo.setMinutes(fiveMinutesAgo.getMinutes() - 5)

      const { count, error } = await supabase
        .from('analytics_events')
        .select('session_id', { count: 'exact', head: true })
        .gte('created_at', fiveMinutesAgo.toISOString())

      if (error) throw error
      return count || 0
    },
    refetchInterval: 30000, // Refresh every 30 seconds
  })
}

/**
 * Daily metrics for charts
 */
export function useDailyMetrics(namespace: string, eventName: string, days = 30) {
  return useQuery({
    queryKey: ['daily-metrics', namespace, eventName, days],
    queryFn: async () => {
      const startDate = new Date()
      startDate.setDate(startDate.getDate() - days)

      const { data, error } = await supabase
        .from('analytics_daily_metrics')
        .select('date, count, unique_sessions')
        .eq('namespace', namespace)
        .eq('event_name', eventName)
        .gte('date', startDate.toISOString().split('T')[0])
        .order('date', { ascending: true })

      if (error) throw error
      return data
    },
    staleTime: 5 * 60 * 1000,
  })
}

