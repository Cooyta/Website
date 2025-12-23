import { useCallback } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { useAuth } from '@/contexts/AuthContext'

interface EscrowStatus {
  paymentId: string
  orderId: string
  amount: number
  currency: string
  escrowStatus: 'pending' | 'held' | 'released' | 'refunded' | 'disputed'
  heldAt?: string
  releasedAt?: string
  releaseScheduledAt?: string
}

export function useEscrow() {
  const { user } = useAuth()

  /**
   * Get escrow status for an order
   */
  const getEscrowStatus = useCallback(
    async (orderId: string): Promise<EscrowStatus | null> => {
      if (!user) return null

      try {
        const { data, error } = await supabase
          .from('payments')
          .select(
            'id, order_id, amount, currency, escrow_status, escrow_held_at, escrow_released_at, release_scheduled_at'
          )
          .eq('order_id', orderId)
          .single()

        if (error) throw error

        if (!data) return null

        return {
          paymentId: data.id,
          orderId: data.order_id,
          amount: data.amount,
          currency: data.currency,
          escrowStatus: data.escrow_status,
          heldAt: data.escrow_held_at,
          releasedAt: data.escrow_released_at,
          releaseScheduledAt: data.release_scheduled_at,
        }
      } catch (err) {
        console.error('Error fetching escrow status:', err)
        return null
      }
    },
    [user]
  )

  /**
   * Confirm delivery and release escrow to seller
   * Called by buyer when they receive the item
   */
  const confirmDeliveryAndRelease = useCallback(
    async (orderId: string): Promise<{ success: boolean; error?: string }> => {
      if (!user) {
        return { success: false, error: 'User must be authenticated' }
      }

      try {
        // Verify user is the buyer
        const { data: order, error: orderError } = await supabase
          .from('orders')
          .select('id, buyer_id, status')
          .eq('id', orderId)
          .single()

        if (orderError) throw orderError

        if (order.buyer_id !== user.id) {
          return { success: false, error: 'Only the buyer can confirm delivery' }
        }

        // Get the payment
        const { data: payment, error: paymentError } = await supabase
          .from('payments')
          .select('id, escrow_status')
          .eq('order_id', orderId)
          .single()

        if (paymentError) throw paymentError

        if (payment.escrow_status !== 'held') {
          return { success: false, error: 'Payment is not in escrow' }
        }

        // Release escrow
        const { data: released, error: releaseError } = await supabase.rpc('release_escrow', {
          p_payment_id: payment.id,
        })

        if (releaseError) throw releaseError

        if (!released) {
          return { success: false, error: 'Failed to release escrow' }
        }

        // Update order status to delivered
        await supabase.from('orders').update({ status: 'delivered', delivered_at: new Date().toISOString() }).eq('id', orderId)

        return { success: true }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to release escrow'
        return { success: false, error: message }
      }
    },
    [user]
  )

  /**
   * Open a dispute (puts escrow in disputed state)
   */
  const openDispute = useCallback(
    async (
      orderId: string,
      reason: string,
      description: string
    ): Promise<{ success: boolean; disputeId?: string; error?: string }> => {
      if (!user) {
        return { success: false, error: 'User must be authenticated' }
      }

      try {
        // Get order details
        const { data: order, error: orderError } = await supabase
          .from('orders')
          .select('id, buyer_id, seller_id')
          .eq('id', orderId)
          .single()

        if (orderError) throw orderError

        // Verify user is buyer or seller
        if (order.buyer_id !== user.id && order.seller_id !== user.id) {
          return { success: false, error: 'Not authorized to open dispute' }
        }

        const respondentId = order.buyer_id === user.id ? order.seller_id : order.buyer_id

        // Create dispute
        const { data: dispute, error: disputeError } = await supabase
          .from('disputes')
          .insert({
            order_id: orderId,
            initiator_id: user.id,
            respondent_id: respondentId,
            type: reason,
            title: `Dispute for order ${orderId}`,
            description,
            status: 'open',
          })
          .select()
          .single()

        if (disputeError) throw disputeError

        // Update payment escrow status to disputed
        await supabase
          .from('payments')
          .update({ escrow_status: 'disputed' })
          .eq('order_id', orderId)

        // Notify both parties
        await supabase.from('notifications').insert([
          {
            user_id: order.seller_id,
            type: 'system',
            title: 'Dispute Opened',
            description: `A dispute has been opened for order ${orderId}`,
            link: `/disputes/${dispute.id}`,
            priority: 'high',
          },
          {
            user_id: order.buyer_id,
            type: 'system',
            title: 'Dispute Opened',
            description: `Your dispute for order ${orderId} has been submitted`,
            link: `/disputes/${dispute.id}`,
            priority: 'high',
          },
        ])

        return { success: true, disputeId: dispute.id }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to open dispute'
        return { success: false, error: message }
      }
    },
    [user]
  )

  /**
   * Get days until auto-release
   */
  const getDaysUntilRelease = useCallback((releaseScheduledAt: string | undefined): number | null => {
    if (!releaseScheduledAt) return null
    const releaseDate = new Date(releaseScheduledAt)
    const now = new Date()
    const diffMs = releaseDate.getTime() - now.getTime()
    return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)))
  }, [])

  return {
    getEscrowStatus,
    confirmDeliveryAndRelease,
    openDispute,
    getDaysUntilRelease,
  }
}
