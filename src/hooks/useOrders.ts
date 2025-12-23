import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { useAuth } from '@/contexts/AuthContext'
import { Order, OrderFilters } from '@/types/order'

interface UseOrdersOptions {
  role?: 'buyer' | 'seller' | 'all'
  filters?: OrderFilters
  limit?: number
}

export const useOrders = (options: UseOrdersOptions = {}) => {
  const { role = 'buyer', filters = {}, limit = 50 } = options
  const { user } = useAuth()
  const [orders, setOrders] = useState<Order[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchOrders = useCallback(async () => {
    if (!user) {
      setOrders([])
      setIsLoading(false)
      return
    }

    try {
      setIsLoading(true)
      setError(null)

      let query = supabase
        .from('orders')
        .select(`
          id,
          buyer_id,
          seller_id,
          status,
          total_amount,
          currency,
          shipping_amount,
          tax_amount,
          discount_amount,
          shipping_address,
          billing_address,
          payment_method,
          tracking_number,
          carrier,
          shipped_at,
          delivered_at,
          notes,
          type,
          created_at,
          updated_at,
          order_items (
            id,
            product_id,
            variant_id,
            quantity,
            unit_price,
            currency,
            item_status,
            products (
              id,
              title,
              images
            )
          ),
          shipments (
            id,
            tracking_number,
            carrier,
            status,
            estimated_delivery,
            actual_delivery
          )
        `)
        .order('created_at', { ascending: false })
        .limit(limit)

      // Filter by role
      if (role === 'buyer') {
        query = query.eq('buyer_id', user.id)
      } else if (role === 'seller') {
        query = query.eq('seller_id', user.id)
      } else {
        // 'all' - get orders where user is buyer OR seller
        query = query.or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`)
      }

      // Apply filters
      if (filters.status) {
        query = query.eq('status', filters.status)
      }

      if (filters.dateFrom) {
        query = query.gte('created_at', filters.dateFrom)
      }

      if (filters.dateTo) {
        query = query.lte('created_at', filters.dateTo)
      }

      if (filters.dateRange?.start) {
        query = query.gte('created_at', filters.dateRange.start)
      }

      if (filters.dateRange?.end) {
        query = query.lte('created_at', filters.dateRange.end)
      }

      if (filters.minAmount) {
        query = query.gte('total_amount', filters.minAmount)
      }

      if (filters.maxAmount) {
        query = query.lte('total_amount', filters.maxAmount)
      }

      const { data, error: queryError } = await query

      if (queryError) {
        throw queryError
      }

      // Transform data to match Order type
      const transformedOrders: Order[] = (data || []).map((order) => ({
        id: order.id,
        user_id: order.buyer_id,
        status: order.status,
        total_amount: order.total_amount,
        currency: order.currency,
        tracking_number: order.tracking_number,
        created_at: order.created_at,
        updated_at: order.updated_at,
        order_items: (order.order_items || []).map((item) => ({
          id: item.id,
          product_id: item.product_id,
          title: item.products?.title || 'Unknown Product',
          price: item.unit_price,
          quantity: item.quantity,
          image: item.products?.images?.[0] || '',
          unit_price: item.unit_price,
        })),
        shipments: order.shipments || [],
      }))

      setOrders(transformedOrders)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch orders'
      setError(message)
      console.error('Error fetching orders:', err)
    } finally {
      setIsLoading(false)
    }
  }, [user, role, filters, limit])

  useEffect(() => {
    fetchOrders()
  }, [fetchOrders])

  // Subscribe to real-time updates
  useEffect(() => {
    if (!user) return

    const channel = supabase
      .channel('orders-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
          filter: role === 'buyer' 
            ? `buyer_id=eq.${user.id}` 
            : role === 'seller' 
              ? `seller_id=eq.${user.id}` 
              : undefined,
        },
        () => {
          // Refetch on any change
          fetchOrders()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [user, role, fetchOrders])

  return {
    orders,
    isLoading,
    loading: isLoading,
    error,
    refetch: fetchOrders,
  }
}

// Hook for fetching a single order
export const useOrder = (orderId: string | undefined) => {
  const { user } = useAuth()
  const [order, setOrder] = useState<Order | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchOrder = useCallback(async () => {
    if (!user || !orderId) {
      setOrder(null)
      setIsLoading(false)
      return
    }

    try {
      setIsLoading(true)
      setError(null)

      const { data, error: queryError } = await supabase
        .from('orders')
        .select(`
          id,
          buyer_id,
          seller_id,
          status,
          total_amount,
          currency,
          shipping_amount,
          tax_amount,
          discount_amount,
          shipping_address,
          billing_address,
          payment_method,
          tracking_number,
          carrier,
          shipped_at,
          delivered_at,
          notes,
          type,
          created_at,
          updated_at,
          order_items (
            id,
            product_id,
            variant_id,
            quantity,
            unit_price,
            currency,
            item_status,
            products (
              id,
              title,
              images,
              price
            )
          ),
          shipments (
            id,
            tracking_number,
            carrier,
            status,
            estimated_delivery,
            actual_delivery,
            shipping_address
          ),
          payments (
            id,
            amount,
            currency,
            status,
            provider,
            processed_at
          )
        `)
        .eq('id', orderId)
        .single()

      if (queryError) {
        throw queryError
      }

      if (data) {
        const transformedOrder: Order = {
          id: data.id,
          user_id: data.buyer_id,
          status: data.status,
          total_amount: data.total_amount,
          currency: data.currency,
          tracking_number: data.tracking_number,
          created_at: data.created_at,
          updated_at: data.updated_at,
          order_items: (data.order_items || []).map((item) => ({
            id: item.id,
            product_id: item.product_id,
            title: item.products?.title || 'Unknown Product',
            price: item.unit_price,
            quantity: item.quantity,
            image: item.products?.images?.[0] || '',
            unit_price: item.unit_price,
          })),
          shipments: data.shipments || [],
        }
        setOrder(transformedOrder)
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch order'
      setError(message)
      console.error('Error fetching order:', err)
    } finally {
      setIsLoading(false)
    }
  }, [user, orderId])

  useEffect(() => {
    fetchOrder()
  }, [fetchOrder])

  return {
    order,
    isLoading,
    loading: isLoading,
    error,
    refetch: fetchOrder,
  }
}