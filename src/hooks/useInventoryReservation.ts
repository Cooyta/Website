import { useState, useCallback } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { useAuth } from '@/contexts/AuthContext'

interface ReservationResult {
  success: boolean
  reservation_id?: string
  quantity?: number
  expires_at?: string
  error?: string
  available?: number
  requested?: number
}

interface Reservation {
  id: string
  product_id: string
  variant_id: string | null
  quantity: number
  expires_at: string
  status: string
}

export function useInventoryReservation() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  /**
   * Reserve inventory for a product
   * Call this when user adds to cart or starts checkout
   */
  const reserveInventory = useCallback(
    async (
      productId: string,
      quantity: number,
      variantId?: string,
      cartId?: string
    ): Promise<ReservationResult> => {
      if (!user) {
        return { success: false, error: 'User must be authenticated' }
      }

      setLoading(true)
      setError(null)

      try {
        const { data, error: rpcError } = await supabase.rpc('reserve_inventory', {
          p_product_id: productId,
          p_variant_id: variantId || null,
          p_user_id: user.id,
          p_quantity: quantity,
          p_cart_id: cartId || null,
        })

        if (rpcError) {
          throw rpcError
        }

        const result = data as ReservationResult

        if (!result.success) {
          setError(result.error || 'Failed to reserve inventory')
        }

        return result
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to reserve inventory'
        setError(message)
        return { success: false, error: message }
      } finally {
        setLoading(false)
      }
    },
    [user]
  )

  /**
   * Release a reservation (e.g., when removing from cart)
   */
  const releaseReservation = useCallback(
    async (reservationId: string): Promise<boolean> => {
      if (!user) return false

      try {
        const { data, error: rpcError } = await supabase.rpc('release_reservation', {
          p_reservation_id: reservationId,
        })

        if (rpcError) {
          throw rpcError
        }

        return data as boolean
      } catch (err) {
        console.error('Error releasing reservation:', err)
        return false
      }
    },
    [user]
  )

  /**
   * Convert reservation to order (decrements actual stock)
   */
  const convertReservation = useCallback(
    async (reservationId: string): Promise<boolean> => {
      if (!user) return false

      try {
        const { data, error: rpcError } = await supabase.rpc('convert_reservation', {
          p_reservation_id: reservationId,
        })

        if (rpcError) {
          throw rpcError
        }

        return data as boolean
      } catch (err) {
        console.error('Error converting reservation:', err)
        return false
      }
    },
    [user]
  )

  /**
   * Get active reservations for current user
   */
  const getActiveReservations = useCallback(async (): Promise<Reservation[]> => {
    if (!user) return []

    try {
      const { data, error: queryError } = await supabase
        .from('inventory_reservations')
        .select('*')
        .eq('user_id', user.id)
        .eq('status', 'active')
        .gt('expires_at', new Date().toISOString())

      if (queryError) {
        throw queryError
      }

      return (data || []) as Reservation[]
    } catch (err) {
      console.error('Error fetching reservations:', err)
      return []
    }
  }, [user])

  /**
   * Check if sufficient inventory is available
   */
  const checkAvailability = useCallback(
    async (
      productId: string,
      quantity: number,
      variantId?: string
    ): Promise<{ available: boolean; stockQuantity: number }> => {
      try {
        let stockQuantity = 0

        if (variantId) {
          const { data, error } = await supabase
            .from('product_variants')
            .select('stock_quantity')
            .eq('id', variantId)
            .single()

          if (error) throw error
          stockQuantity = data?.stock_quantity || 0
        } else {
          const { data, error } = await supabase
            .from('products')
            .select('stock_quantity')
            .eq('id', productId)
            .single()

          if (error) throw error
          stockQuantity = data?.stock_quantity || 0
        }

        // Get reserved quantity (excluding current user's reservations)
        const { data: reservedData, error: reservedError } = await supabase
          .from('inventory_reservations')
          .select('quantity')
          .eq('product_id', productId)
          .eq('status', 'active')
          .gt('expires_at', new Date().toISOString())
          .neq('user_id', user?.id || '')

        if (reservedError) throw reservedError

        const reservedQuantity = (reservedData || []).reduce(
          (sum, r) => sum + (r.quantity || 0),
          0
        )

        const netAvailable = stockQuantity - reservedQuantity

        return {
          available: netAvailable >= quantity,
          stockQuantity: netAvailable,
        }
      } catch (err) {
        console.error('Error checking availability:', err)
        return { available: false, stockQuantity: 0 }
      }
    },
    [user]
  )

  return {
    reserveInventory,
    releaseReservation,
    convertReservation,
    getActiveReservations,
    checkAvailability,
    loading,
    error,
  }
}
