// Supabase Edge Function: Stripe Webhook Handler
// Handles Stripe webhook events for payment status updates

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
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, stripe-signature',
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

serve(async (req) => {
  const corsHeaders = buildCorsHeaders(req.headers.get('origin'))

  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Initialize Stripe
    const STRIPE_SECRET_KEY = requireEnv('STRIPE_SECRET_KEY')
    const STRIPE_WEBHOOK_SECRET = requireEnv('STRIPE_WEBHOOK_SECRET')

    // Initialize Supabase client
    const supabase = createClient(
      requireEnv('SUPABASE_URL'),
      requireEnv('SUPABASE_SERVICE_ROLE_KEY')
    )

    // Get webhook signature
    const signature = req.headers.get('stripe-signature')
    if (!signature) {
      throw new Error('Missing stripe-signature header')
    }

    // Get raw body
    const body = await req.text()

    // Import Stripe dynamically
    const Stripe = (await import('https://esm.sh/stripe@14.21.0')).default
    const stripe = new Stripe(STRIPE_SECRET_KEY, {
      apiVersion: '2023-10-16',
    })

    // Verify webhook signature
    let event
    try {
      event = stripe.webhooks.constructEvent(
        body,
        signature,
        STRIPE_WEBHOOK_SECRET
      )
    } catch (err) {
      return new Response(
        JSON.stringify({ error: 'Invalid signature' }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        }
      )
    }

    // Handle different event types
    switch (event.type) {
      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object as { id: string; metadata?: { orderId?: string; userId?: string } }
        const orderId = paymentIntent.metadata?.orderId

        // Update payment status
        const { error: paymentError } = await supabase
          .from('payments')
          .update({
            status: 'captured',
            updated_at: new Date().toISOString(),
          })
          .eq('provider_intent_id', paymentIntent.id)

        if (paymentError) {
          // Error updating payment
        }

        // Update order status if orderId exists
        if (orderId) {
          // Get order details first
          const { data: order } = await supabase
            .from('orders')
            .select('type, buyer_id, seller_id')
            .eq('id', orderId)
            .single()

          const isAuction = order?.type === 'auction'

          const { error: orderError } = await supabase
            .from('orders')
            .update({
              status: 'paid',
              updated_at: new Date().toISOString(),
            })
            .eq('id', orderId)

          if (orderError) {
            // Error updating order
          }

          // For auctions, don't decrement stock until shipped
          if (!isAuction) {
            // Decrement product stock
            const { data: orderItems } = await supabase
              .from('order_items')
              .select('product_id, quantity')
              .eq('order_id', orderId)

            if (orderItems) {
              for (const item of orderItems) {
                const { error: stockError } = await supabase.rpc('decrement_stock', {
                  product_id: item.product_id,
                  quantity: item.quantity,
                })

                if (stockError) {
                  // Error decrementing stock
                }
              }
            }
          }

          // Notify seller
          if (order?.seller_id) {
            const notificationType = isAuction ? 'auction_paid' : 'order_paid'
            const title = isAuction ? 'Auction Payment Received' : 'New Order Payment'
            const message = isAuction
              ? `Auction order ${orderId} has been paid. Please ship the item to complete the transaction.`
              : `Order ${orderId} has been paid`

            await supabase.from('notifications').insert({
              user_id: order.seller_id,
              type: notificationType,
              title: title,
              description: message,
              link: `/orders/${orderId}`,
              metadata: { orderId },
            })
          }

          // For auctions, notify buyer that payment was successful and item will be shipped
          if (isAuction && order?.buyer_id) {
            await supabase.from('notifications').insert({
              user_id: order.buyer_id,
              type: 'auction_payment_confirmed',
              title: 'Auction Payment Confirmed',
              description: `Your payment for auction order ${orderId} has been confirmed. The seller will ship your item soon.`,
              link: `/orders/${orderId}`,
              metadata: { orderId },
            })
          }
        }

        break
      }

      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object as { id: string }

        // Update payment status
        await supabase
          .from('payments')
          .update({
            status: 'failed',
            updated_at: new Date().toISOString(),
          })
          .eq('provider_intent_id', paymentIntent.id)

        break
      }

      case 'charge.refunded': {
        const charge = event.data.object as { payment_intent: string; amount_refunded: number; amount: number }
        const paymentIntentId = charge.payment_intent

        // Update payment status
        const { error: paymentUpdateError } = await supabase
          .from('payments')
          .update({
            status: 'refunded',
            updated_at: new Date().toISOString(),
          })
          .eq('provider_intent_id', paymentIntentId)

        if (paymentUpdateError) {
          console.error('Error updating payment status:', paymentUpdateError)
        }

        // Create refund record
        const { data: payment } = await supabase
          .from('payments')
          .select('id, order_id, buyer_id, amount')
          .eq('provider_intent_id', paymentIntentId)
          .single()

        if (payment) {
          const { error: refundError } = await supabase.from('refunds').insert({
            payment_id: payment.id,
            order_id: payment.order_id,
            buyer_id: payment.buyer_id,
            amount: charge.amount_refunded / 100, // Convert from cents
            reason: 'Customer request',
            status: 'completed',
          })

          // Update order status
          if (payment.order_id) {
            await supabase
              .from('orders')
              .update({
                status: 'refunded',
                updated_at: new Date().toISOString(),
              })
              .eq('id', payment.order_id)
          }
        }

        break
      }

      case 'customer.subscription.created': {
        const subscription = event.data.object as { id: string; customer: string; status: string; metadata?: unknown }

        // Create subscription record
        const { error } = await supabase.from('seller_subscriptions').insert({
          stripe_subscription_id: subscription.id,
          stripe_customer_id: subscription.customer,
          seller_id: subscription.metadata?.seller_id,
          status: subscription.status,
          current_period_start: new Date().toISOString(),
          current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days
        })

        if (error) {
          console.error('Error creating subscription:', error)
        }
        break
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object as { id: string; status: string; current_period_end: number }

        // Update subscription
        const { error } = await supabase
          .from('seller_subscriptions')
          .update({
            status: subscription.status,
            current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
            updated_at: new Date().toISOString(),
          })
          .eq('stripe_subscription_id', subscription.id)

        if (error) {
          console.error('Error updating subscription:', error)
        }
        break
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as { id: string }

        // Cancel subscription
        const { error } = await supabase
          .from('seller_subscriptions')
          .update({
            status: 'canceled',
            canceled_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
          .eq('stripe_subscription_id', subscription.id)

        if (error) {
          console.error('Error canceling subscription:', error)
        }
        break
      }

      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as { subscription: string; amount_paid: number }

        // Record successful subscription payment
        const { error } = await supabase
          .from('subscription_payments')
          .insert({
            subscription_id: invoice.subscription,
            amount: invoice.amount_paid / 100, // Convert from cents
            status: 'completed',
            paid_at: new Date().toISOString(),
          })

        if (error) {
          console.error('Error recording subscription payment:', error)
        }
        break
      }

      default:
        // Unhandled event type
    }

    return new Response(
      JSON.stringify({ received: true }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    )
  } catch (error) {
    console.error('Stripe webhook error:', error)
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : 'Unknown error',
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    )
  }
})
