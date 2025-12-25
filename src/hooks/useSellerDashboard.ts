// src/hooks/useSellerDashboard.ts
// Comprehensive hooks for seller back-office functionality

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/integrations/supabase/client'
import { useAuth } from '@/contexts/AuthContext'
import { toast } from 'sonner'

// ============================================================================
// TYPES
// ============================================================================

export interface DashboardStats {
  total_sales: number
  net_profit: number
  orders_today: number
  pending_shipments: number
  refunds_pending: number
  active_products: number
  low_stock_count: number
  avg_rating: number
  total_reviews: number
}

export interface SalesDataPoint {
  period_date: string
  order_count: number
  total_sales: number
  avg_order_value: number
}

export interface TopProduct {
  product_id: string
  product_title: string
  product_image: string
  units_sold: number
  revenue: number
  views: number
}

export interface LowStockProduct {
  product_id: string
  product_title: string
  current_stock: number
  last_sold_at: string
}

export interface SellerOrder {
  order_id: string
  order_number: string
  buyer_name: string
  buyer_email: string
  shipping_address: Record<string, unknown>
  items: Array<{
    product_id: string
    title: string
    quantity: number
    price: number
    image: string
  }>
  subtotal: number
  shipping_cost: number
  total: number
  payment_status: string
  order_status: string
  shipping_status: string
  fraud_score: number
  created_at: string
}

export interface EarningsBreakdown {
  period: { start: string; end: string }
  gross_sales: number
  platform_fees: number
  payment_fees: number
  refunds: number
  net_earnings: number
  pending_payout: number
  total_paid_out: number
}

export interface SellerPromotion {
  id: string
  seller_id: string
  name: string
  promo_type: 'discount_code' | 'flash_sale' | 'bundle' | 'free_shipping'
  discount_type: 'percentage' | 'fixed_amount'
  discount_value: number
  discount_code: string
  min_purchase: number
  max_uses: number
  current_uses: number
  applies_to: string
  product_ids: string[]
  starts_at: string
  ends_at: string
  is_active: boolean
}

export interface ReviewsAnalytics {
  total_reviews: number
  avg_rating: number
  rating_distribution: Record<string, number>
  response_rate: number
}

export interface AuditLogEntry {
  id: string
  seller_id: string
  action: string
  entity_type: string
  entity_id: string
  old_value: Record<string, unknown>
  new_value: Record<string, unknown>
  created_at: string
}

// ============================================================================
// DASHBOARD STATS
// ============================================================================

export function useSellerDashboardStats() {
  const { user } = useAuth()

  return useQuery({
    queryKey: ['seller-dashboard-stats', user?.id],
    queryFn: async () => {
      if (!user?.id) return null

      const { data, error } = await supabase.rpc('get_seller_dashboard_stats', {
        p_seller_id: user.id,
      })

      if (error) throw error
      return data as DashboardStats
    },
    enabled: !!user?.id,
    staleTime: 60000, // 1 minute
  })
}

// ============================================================================
// SALES ANALYTICS
// ============================================================================

export function useSellerSalesAnalytics(period: 'day' | 'week' | 'month' = 'day', limit = 30) {
  const { user } = useAuth()

  return useQuery({
    queryKey: ['seller-sales-analytics', user?.id, period, limit],
    queryFn: async () => {
      if (!user?.id) return []

      const { data, error } = await supabase.rpc('get_seller_sales_analytics', {
        p_seller_id: user.id,
        p_period: period,
        p_limit: limit,
      })

      if (error) throw error
      return (data as SalesDataPoint[]).reverse() // Oldest first for charts
    },
    enabled: !!user?.id,
    staleTime: 5 * 60000, // 5 minutes
  })
}

// ============================================================================
// TOP PRODUCTS
// ============================================================================

export function useSellerTopProducts(limit = 10, days = 30) {
  const { user } = useAuth()

  return useQuery({
    queryKey: ['seller-top-products', user?.id, limit, days],
    queryFn: async () => {
      if (!user?.id) return []

      const { data, error } = await supabase.rpc('get_seller_top_products', {
        p_seller_id: user.id,
        p_limit: limit,
        p_days: days,
      })

      if (error) throw error
      return data as TopProduct[]
    },
    enabled: !!user?.id,
    staleTime: 5 * 60000,
  })
}

// ============================================================================
// INVENTORY MANAGEMENT
// ============================================================================

export function useLowStockProducts(threshold = 5) {
  const { user } = useAuth()

  return useQuery({
    queryKey: ['low-stock-products', user?.id, threshold],
    queryFn: async () => {
      if (!user?.id) return []

      const { data, error } = await supabase.rpc('get_low_stock_products', {
        p_seller_id: user.id,
        p_threshold: threshold,
      })

      if (error) throw error
      return data as LowStockProduct[]
    },
    enabled: !!user?.id,
  })
}

export function useSellerProducts(options: {
  status?: 'active' | 'draft' | 'archived'
  sortBy?: 'created_at' | 'stock' | 'price' | 'title'
  sortOrder?: 'asc' | 'desc'
  limit?: number
} = {}) {
  const { user } = useAuth()
  const { status, sortBy = 'created_at', sortOrder = 'desc', limit = 100 } = options

  return useQuery({
    queryKey: ['seller-products', user?.id, status, sortBy, sortOrder, limit],
    queryFn: async () => {
      if (!user?.id) return []

      let query = supabase
        .from('products')
        .select('*')
        .eq('seller_id', user.id)
        .order(sortBy, { ascending: sortOrder === 'asc' })
        .limit(limit)

      if (status) {
        query = query.eq('status', status)
      }

      const { data, error } = await query

      if (error) throw error
      return data
    },
    enabled: !!user?.id,
  })
}

export function useBulkUpdateStock() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (updates: Array<{ product_id: string; new_stock: number }>) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { data, error } = await supabase.rpc('bulk_update_stock', {
        p_seller_id: user.id,
        p_updates: updates,
      })

      if (error) throw error
      const result = data as { success: boolean; updated_count: number }
      
      return result
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['seller-products'] })
      queryClient.invalidateQueries({ queryKey: ['low-stock-products'] })
      toast.success(`Updated stock for ${data.updated_count} products`)
    },
    onError: (error) => {
      toast.error('Failed to update stock: ' + error.message)
    },
  })
}

// ============================================================================
// ORDER MANAGEMENT
// ============================================================================

export function useSellerOrders(status?: string, limit = 50, offset = 0) {
  const { user } = useAuth()

  return useQuery({
    queryKey: ['seller-orders-detailed', user?.id, status, limit, offset],
    queryFn: async () => {
      if (!user?.id) return []

      const { data, error } = await supabase.rpc('get_seller_orders_detailed', {
        p_seller_id: user.id,
        p_status: status || null,
        p_limit: limit,
        p_offset: offset,
      })

      if (error) throw error
      return data as SellerOrder[]
    },
    enabled: !!user?.id,
  })
}

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (params: {
      orderId: string
      status?: string
      shippingStatus?: string
    }) => {
      const updates: Record<string, unknown> = { updated_at: new Date().toISOString() }
      
      if (params.status) updates.status = params.status
      if (params.shippingStatus) updates.shipping_status = params.shippingStatus

      const { error } = await supabase
        .from('orders')
        .update(updates)
        .eq('id', params.orderId)

      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['seller-orders-detailed'] })
      queryClient.invalidateQueries({ queryKey: ['seller-dashboard-stats'] })
      toast.success('Order updated')
    },
    onError: (error) => {
      toast.error('Failed to update order: ' + error.message)
    },
  })
}

export function useProcessRefund() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (params: {
      orderId: string
      amount: number
      reason: string
    }) => {
      const { error } = await supabase
        .from('orders')
        .update({
          refund_status: 'completed',
          refund_amount: params.amount,
          refund_reason: params.reason,
          refunded_at: new Date().toISOString(),
        })
        .eq('id', params.orderId)

      if (error) throw error

      // In production, would also process the actual refund through payment provider
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['seller-orders-detailed'] })
      queryClient.invalidateQueries({ queryKey: ['seller-dashboard-stats'] })
      toast.success('Refund processed')
    },
    onError: (error) => {
      toast.error('Failed to process refund: ' + error.message)
    },
  })
}

// ============================================================================
// EARNINGS & PAYOUTS
// ============================================================================

export function useSellerEarnings(startDate?: Date, endDate?: Date) {
  const { user } = useAuth()

  return useQuery({
    queryKey: ['seller-earnings', user?.id, startDate?.toISOString(), endDate?.toISOString()],
    queryFn: async () => {
      if (!user?.id) return null

      const { data, error } = await supabase.rpc('get_seller_earnings_breakdown', {
        p_seller_id: user.id,
        p_start_date: startDate?.toISOString() || null,
        p_end_date: endDate?.toISOString() || null,
      })

      if (error) throw error
      return data as EarningsBreakdown
    },
    enabled: !!user?.id,
    staleTime: 5 * 60000,
  })
}

export function usePayoutHistory(limit = 20) {
  const { user } = useAuth()

  return useQuery({
    queryKey: ['seller-payouts', user?.id, limit],
    queryFn: async () => {
      if (!user?.id) return []

      const { data, error } = await supabase
        .from('payouts')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(limit)

      if (error) throw error
      return data
    },
    enabled: !!user?.id,
  })
}

export function useExportEarnings() {
  const { user } = useAuth()

  return useMutation({
    mutationFn: async (params: { startDate: Date; endDate: Date; format: 'csv' | 'json' }) => {
      if (!user?.id) throw new Error('Not authenticated')

      // Get orders for export
      const { data: orders, error } = await supabase
        .from('orders')
        .select('*')
        .eq('seller_id', user.id)
        .gte('created_at', params.startDate.toISOString())
        .lte('created_at', params.endDate.toISOString())
        .order('created_at', { ascending: false })

      if (error) throw error

      if (params.format === 'csv') {
        // Convert to CSV
        const headers = ['Order ID', 'Date', 'Total', 'Status', 'Buyer']
        const rows = orders.map(o => [
          o.order_number || o.id,
          new Date(o.created_at).toLocaleDateString(),
          o.total,
          o.status,
          o.buyer_id,
        ])
        
        const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
        
        // Download
        const blob = new Blob([csv], { type: 'text/csv' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `earnings-${params.startDate.toISOString().split('T')[0]}-${params.endDate.toISOString().split('T')[0]}.csv`
        a.click()
        URL.revokeObjectURL(url)
      } else {
        // JSON download
        const blob = new Blob([JSON.stringify(orders, null, 2)], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `earnings-${params.startDate.toISOString().split('T')[0]}.json`
        a.click()
        URL.revokeObjectURL(url)
      }

      return orders.length
    },
    onSuccess: (count) => {
      toast.success(`Exported ${count} orders`)
    },
  })
}

// ============================================================================
// PROMOTIONS
// ============================================================================

export function useSellerPromotions() {
  const { user } = useAuth()

  return useQuery({
    queryKey: ['seller-promotions', user?.id],
    queryFn: async () => {
      if (!user?.id) return []

      const { data, error } = await supabase
        .from('seller_promotions')
        .select('*')
        .eq('seller_id', user.id)
        .order('created_at', { ascending: false })

      if (error) throw error
      return data as SellerPromotion[]
    },
    enabled: !!user?.id,
  })
}

export function useCreatePromotion() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (promotion: Partial<SellerPromotion>) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { data, error } = await supabase
        .from('seller_promotions')
        .insert({
          ...promotion,
          seller_id: user.id,
        })
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['seller-promotions'] })
      toast.success('Promotion created')
    },
    onError: (error) => {
      toast.error('Failed to create promotion: ' + error.message)
    },
  })
}

export function useUpdatePromotion() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<SellerPromotion> & { id: string }) => {
      const { error } = await supabase
        .from('seller_promotions')
        .update(updates)
        .eq('id', id)

      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['seller-promotions'] })
      toast.success('Promotion updated')
    },
  })
}

export function useDeletePromotion() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (promotionId: string) => {
      const { error } = await supabase
        .from('seller_promotions')
        .delete()
        .eq('id', promotionId)

      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['seller-promotions'] })
      toast.success('Promotion deleted')
    },
  })
}

// ============================================================================
// REVIEWS MANAGEMENT
// ============================================================================

export function useSellerReviewsAnalytics() {
  const { user } = useAuth()

  return useQuery({
    queryKey: ['seller-reviews-analytics', user?.id],
    queryFn: async () => {
      if (!user?.id) return null

      const { data, error } = await supabase.rpc('get_seller_reviews_analytics', {
        p_seller_id: user.id,
      })

      if (error) throw error
      return data as ReviewsAnalytics
    },
    enabled: !!user?.id,
  })
}

export function useSellerReviews(rating?: number, limit = 50) {
  const { user } = useAuth()

  return useQuery({
    queryKey: ['seller-reviews', user?.id, rating, limit],
    queryFn: async () => {
      if (!user?.id) return []

      let query = supabase
        .from('reviews')
        .select(`
          *,
          product:products!inner(id, title, seller_id),
          reviewer:profiles!reviewer_id(id, username, avatar_url)
        `)
        .eq('product.seller_id', user.id)
        .order('created_at', { ascending: false })
        .limit(limit)

      if (rating) {
        query = query.eq('rating', rating)
      }

      const { data, error } = await query

      if (error) throw error
      return data
    },
    enabled: !!user?.id,
  })
}

export function useRespondToReview() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (params: { reviewId: string; response: string }) => {
      const { error } = await supabase
        .from('reviews')
        .update({
          seller_response: params.response,
          seller_response_at: new Date().toISOString(),
        })
        .eq('id', params.reviewId)

      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['seller-reviews'] })
      queryClient.invalidateQueries({ queryKey: ['seller-reviews-analytics'] })
      toast.success('Response posted')
    },
  })
}

// ============================================================================
// AUDIT LOG
// ============================================================================

export function useSellerAuditLog(limit = 100) {
  const { user } = useAuth()

  return useQuery({
    queryKey: ['seller-audit-log', user?.id, limit],
    queryFn: async () => {
      if (!user?.id) return []

      const { data, error } = await supabase
        .from('seller_audit_log')
        .select('*')
        .eq('seller_id', user.id)
        .order('created_at', { ascending: false })
        .limit(limit)

      if (error) throw error
      return data as AuditLogEntry[]
    },
    enabled: !!user?.id,
  })
}

