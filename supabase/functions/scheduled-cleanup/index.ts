// Supabase Edge Function: Scheduled Cleanup Tasks
// Runs via cron to clean up expired data and process scheduled tasks

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const allowedOrigins = [
  'http://localhost:8080',
  'http://localhost:8081',
  'http://127.0.0.1:8080',
  'http://127.0.0.1:8081',
  'https://bor.cooyta.com',
]

function buildCorsHeaders(origin: string | null) {
  const allowOrigin = origin && allowedOrigins.includes(origin) ? origin : allowedOrigins[0]

  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
  }
}

function requireEnv(name: string) {
  const value = Deno.env.get(name)
  if (!value) {
    throw new Error(`${name} is not configured`)
  }

  return value
}

interface CleanupResult {
  task: string
  processed: number
  success: boolean
  error?: string
}

serve(async (req) => {
  const corsHeaders = buildCorsHeaders(req.headers.get('origin'))

  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Use service role key for admin operations
    const supabase = createClient(
      requireEnv('SUPABASE_URL'),
      requireEnv('SUPABASE_SERVICE_ROLE_KEY')
    )

    const results: CleanupResult[] = []

    // 1. Cleanup expired inventory reservations
    try {
      const { data: expiredReservations, error: resError } = await supabase.rpc(
        'cleanup_expired_reservations'
      )

      results.push({
        task: 'cleanup_expired_reservations',
        processed: expiredReservations || 0,
        success: !resError,
        error: resError?.message,
      })
    } catch (e) {
      results.push({
        task: 'cleanup_expired_reservations',
        processed: 0,
        success: false,
        error: e.message,
      })
    }

    // 2. Cleanup expired stories (mark as inactive)
    try {
      const { data: stories, error: storyError } = await supabase
        .from('stories')
        .update({ is_active: false })
        .lt('expires_at', new Date().toISOString())
        .eq('is_active', true)
        .select('id')

      results.push({
        task: 'cleanup_expired_stories',
        processed: stories?.length || 0,
        success: !storyError,
        error: storyError?.message,
      })
    } catch (e) {
      results.push({
        task: 'cleanup_expired_stories',
        processed: 0,
        success: false,
        error: e.message,
      })
    }

    // 3. Process ended auctions
    try {
      const { data: auctions, error: auctionError } = await supabase
        .from('auctions')
        .select(
          `
          id,
          product_id,
          seller_id,
          title,
          current_price,
          reserve_price,
          auction_bids (
            id,
            bidder_id,
            amount,
            created_at
          )
        `
        )
        .eq('status', 'active')
        .lte('end_time', new Date().toISOString())

      let processedCount = 0

      for (const auction of auctions || []) {
        const bids = auction.auction_bids || []
        const highestBid = bids.sort((a, b) => b.amount - a.amount)[0]

        if (highestBid && highestBid.amount >= (auction.reserve_price || 0)) {
          // Auction has a winner
          const winnerId = highestBid.bidder_id
          const finalPrice = highestBid.amount

          // Update auction with winner
          await supabase
            .from('auctions')
            .update({
              status: 'ended',
              winner_id: winnerId,
              final_price: finalPrice,
            })
            .eq('id', auction.id)

          // Create order for the winner
          const { data: order } = await supabase
            .from('orders')
            .insert({
              buyer_id: winnerId,
              seller_id: auction.seller_id,
              total_amount: finalPrice,
              status: 'pending',
              type: 'auction',
              shipping_address: {},
              billing_address: {},
              notes: `Auction win for ${auction.title}`,
            })
            .select()
            .single()

          if (order) {
            // Create order item
            await supabase.from('order_items').insert({
              order_id: order.id,
              product_id: auction.product_id,
              quantity: 1,
              unit_price: finalPrice,
              currency: 'USD',
            })

            // Notify winner
            await supabase.from('notifications').insert({
              user_id: winnerId,
              type: 'auction_won',
              title: 'Auction Won!',
              description: `Congratulations! You won the auction for ${auction.title}. Please complete payment.`,
              link: `/orders/${order.id}`,
              metadata: { auctionId: auction.id, orderId: order.id, finalPrice },
              priority: 'high',
            })

            // Notify seller
            await supabase.from('notifications').insert({
              user_id: auction.seller_id,
              type: 'auction',
              title: 'Auction Ended',
              description: `Your auction for ${auction.title} has ended. Winner selected - awaiting payment.`,
              link: `/seller/orders`,
              metadata: { auctionId: auction.id, orderId: order.id, finalPrice },
            })
          }

          processedCount++
        } else {
          // No valid bids
          await supabase
            .from('auctions')
            .update({ status: 'ended' })
            .eq('id', auction.id)

          await supabase.from('notifications').insert({
            user_id: auction.seller_id,
            type: 'auction',
            title: 'Auction Ended',
            description: `Your auction for ${auction.title} ended with no bids.`,
            link: `/auctions`,
            metadata: { auctionId: auction.id },
          })

          processedCount++
        }
      }

      results.push({
        task: 'process_ended_auctions',
        processed: processedCount,
        success: !auctionError,
        error: auctionError?.message,
      })
    } catch (e) {
      results.push({
        task: 'process_ended_auctions',
        processed: 0,
        success: false,
        error: e.message,
      })
    }

    // 4. Auto-release escrow for delivered orders (after 14 days)
    try {
      const { data: paymentsToRelease, error: paymentError } = await supabase
        .from('payments')
        .select('id, order_id, amount')
        .eq('escrow_status', 'held')
        .lte('release_scheduled_at', new Date().toISOString())

      let releasedCount = 0

      for (const payment of paymentsToRelease || []) {
        const { data: released } = await supabase.rpc('release_escrow', {
          p_payment_id: payment.id,
        })

        if (released) {
          releasedCount++

          // Notify seller
          const { data: order } = await supabase
            .from('orders')
            .select('seller_id')
            .eq('id', payment.order_id)
            .single()

          if (order) {
            await supabase.from('notifications').insert({
              user_id: order.seller_id,
              type: 'system',
              title: 'Payment Released',
              description: `Your payment of $${payment.amount} has been released.`,
              link: `/seller/earnings`,
              priority: 'high',
            })
          }
        }
      }

      results.push({
        task: 'auto_release_escrow',
        processed: releasedCount,
        success: !paymentError,
        error: paymentError?.message,
      })
    } catch (e) {
      results.push({
        task: 'auto_release_escrow',
        processed: 0,
        success: false,
        error: e.message,
      })
    }

    // 5. Update engagement scores for recent posts
    try {
      const { data: engagementCount, error: engagementError } = await supabase.rpc(
        'update_all_post_engagement'
      )

      results.push({
        task: 'update_engagement_scores',
        processed: engagementCount || 0,
        success: !engagementError,
        error: engagementError?.message,
      })
    } catch (e) {
      results.push({
        task: 'update_engagement_scores',
        processed: 0,
        success: false,
        error: e.message,
      })
    }

    // Summary
    const totalProcessed = results.reduce((sum, r) => sum + r.processed, 0)
    const allSuccessful = results.every((r) => r.success)

    return new Response(
      JSON.stringify({
        success: allSuccessful,
        timestamp: new Date().toISOString(),
        totalProcessed,
        results,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: allSuccessful ? 200 : 207, // 207 Multi-Status if some failed
      }
    )
  } catch (error) {
    console.error('Scheduled cleanup error:', error)
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    )
  }
})
