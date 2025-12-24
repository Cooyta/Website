// src/hooks/usePlatformStats.ts
// Hook to fetch real platform statistics from the database

import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/integrations/supabase/client'

export interface PlatformStats {
  totalProducts: number
  totalSellers: number
  activeAuctions: number
  purchasesLast24h: number
  loading: boolean
  error: string | null
  refresh: () => void
}

// Cache duration in milliseconds (5 minutes)
const CACHE_DURATION = 5 * 60 * 1000
let statsCache: { data: Omit<PlatformStats, 'loading' | 'error' | 'refresh'> | null; timestamp: number } = {
  data: null,
  timestamp: 0
}

export function usePlatformStats(): PlatformStats {
  const [stats, setStats] = useState<Omit<PlatformStats, 'loading' | 'error' | 'refresh'>>({
    totalProducts: 0,
    totalSellers: 0,
    activeAuctions: 0,
    purchasesLast24h: 0
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchStats = useCallback(async (forceRefresh = false) => {
    // Check cache first
    const now = Date.now()
    if (!forceRefresh && statsCache.data && (now - statsCache.timestamp) < CACHE_DURATION) {
      setStats(statsCache.data)
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)

    try {
      // Fetch all stats in parallel for better performance
      const [
        productsResult,
        sellersResult,
        auctionsResult,
        ordersResult
      ] = await Promise.all([
        // Total active products
        supabase
          .from('products')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'active'),
        
        // Total sellers (users with at least one product)
        supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true })
          .or('seller_verified.eq.true,role.eq.seller'),
        
        // Active auctions
        supabase
          .from('auctions')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'active'),
        
        // Orders in last 24 hours
        supabase
          .from('orders')
          .select('*', { count: 'exact', head: true })
          .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
      ])

      const newStats = {
        totalProducts: productsResult.count || 0,
        totalSellers: sellersResult.count || 0,
        activeAuctions: auctionsResult.count || 0,
        purchasesLast24h: ordersResult.count || 0
      }

      // Update cache
      statsCache = { data: newStats, timestamp: now }
      setStats(newStats)
    } catch (err) {
      console.error('Error fetching platform stats:', err)
      setError('Failed to load statistics')
      // Use cached data as fallback
      if (statsCache.data) {
        setStats(statsCache.data)
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchStats()
  }, [fetchStats])

  return {
    ...stats,
    loading,
    error,
    refresh: () => fetchStats(true)
  }
}

// Hook for category statistics
export function useCategoryStats(categorySlug?: string) {
  const [stats, setStats] = useState({
    productCount: 0,
    loading: true
  })

  useEffect(() => {
    if (!categorySlug) {
      setStats({ productCount: 0, loading: false })
      return
    }

    const fetchCategoryStats = async () => {
      try {
        const { count } = await supabase
          .from('products')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'active')
          .ilike('category_path', `%${categorySlug}%`)

        setStats({ productCount: count || 0, loading: false })
      } catch {
        setStats({ productCount: 0, loading: false })
      }
    }

    fetchCategoryStats()
  }, [categorySlug])

  return stats
}

