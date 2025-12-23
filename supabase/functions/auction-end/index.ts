import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Use service role key for admin operations
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Get all active auctions that have ended
    const { data: endedAuctions, error: fetchError } = await supabaseClient
      .from('auctions')
      .select(`
        id,
        product_id,
        seller_id,
        title,
        current_price,
        reserve_price,
        auction_bids (
          id,
          user_id,
          amount,
          created_at
        )
      `)
      .eq('status', 'active')
      .lte('end_time', new Date().toISOString())

    if (fetchError) {
      throw fetchError
    }

    const results = []

    for (const auction of endedAuctions || []) {
      // Find the highest bid
      const bids = auction.auction_bids || []
      const highestBid = bids.sort((a, b) => b.amount - a.amount)[0]

      if (highestBid && highestBid.amount >= (auction.reserve_price || 0)) {
        // Auction has a winner
        const winnerId = highestBid.user_id
        const finalPrice = highestBid.amount

        // Update auction with winner
        const { error: updateError } = await supabaseClient
          .from('auctions')
          .update({
            status: 'ended',
            winner_id: winnerId,
            final_price: finalPrice
          })
          .eq('id', auction.id)

        if (updateError) {
          console.error('Error updating auction:', updateError)
          continue
        }

        // Create order for the winner
        const { data: order, error: orderError } = await supabaseClient
          .from('orders')
          .insert({
            buyer_id: winnerId,
            seller_id: auction.seller_id,
            total_amount: finalPrice,
            status: 'pending_payment',
            type: 'auction',
            shipping_address: {},
            billing_address: {},
            notes: `Auction win for ${auction.title}`
          })
          .select()
          .single()

        if (!orderError && order) {
          // Create order item
          await supabaseClient
            .from('order_items')
            .insert({
              order_id: order.id,
              product_id: auction.product_id,
              quantity: 1,
              unit_price: finalPrice
            })
        }

        if (orderError) {
          console.error('Error creating order:', orderError)
          continue
        }

        // Send notification to winner
        await supabaseClient
          .from('notifications')
          .insert({
            user_id: winnerId,
            type: 'auction_won',
            title: 'Auction Won!',
            description: `Congratulations! You won the auction for ${auction.title}. Please complete payment to claim your item.`,
            link: `/orders/${order.id}`,
            metadata: {
              auctionId: auction.id,
              orderId: order.id,
              finalPrice: finalPrice
            }
          })

        // Send notification to seller
        await supabaseClient
          .from('notifications')
          .insert({
            user_id: auction.seller_id,
            type: 'auction',
            title: 'Auction Ended',
            description: `Your auction for ${auction.title} has ended. Winner selected - awaiting payment.`,
            link: `/orders/${order.id}`,
            metadata: {
              auctionId: auction.id,
              orderId: order.id,
              finalPrice: finalPrice
            }
          })

        results.push({
          auctionId: auction.id,
          winnerId,
          finalPrice,
          orderId: order.id,
          status: 'success'
        })
      } else {
        // No valid bids or didn't meet reserve
        const { error: updateError } = await supabaseClient
          .from('auctions')
          .update({ status: 'ended' })
          .eq('id', auction.id)

        if (updateError) {
          console.error('Error updating auction:', updateError)
          continue
        }

        // Notify seller
        await supabaseClient
          .from('notifications')
          .insert({
            user_id: auction.seller_id,
            type: 'auction',
            title: 'Auction Ended',
            description: `Your auction for ${auction.title} ended with no bids.`,
            link: `/auctions`,
            metadata: { auctionId: auction.id }
          })

        results.push({
          auctionId: auction.id,
          status: 'no_bids'
        })
      }
    }

    return new Response(
      JSON.stringify({ success: true, processed: results.length, results }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    )

  } catch (error) {
    console.error('Error processing auctions:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    )
  }
})