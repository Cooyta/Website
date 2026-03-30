import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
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

interface FulfillmentRequest {
  orderId: string
  trackingNumber?: string
  carrier?: string
  status: 'shipped' | 'delivered'
}

interface OrderUpdateData {
  status: string;
  updated_at: string;
  tracking_number?: string;
  carrier?: string;
  shipped_at?: string;
  delivered_at?: string;
}

serve(async (req) => {
  const corsHeaders = buildCorsHeaders(req.headers.get('origin'))

  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const authorization = req.headers.get('Authorization')
    if (!authorization) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const supabaseClient = createClient(
      requireEnv('SUPABASE_URL'),
      requireEnv('SUPABASE_ANON_KEY'),
      {
        global: {
          headers: { Authorization: authorization },
        },
      }
    )

    // Get user
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser()
    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const body: FulfillmentRequest = await req.json()
    const { orderId, trackingNumber, carrier, status } = body

    if (!orderId || !status) {
      return new Response(JSON.stringify({ error: 'orderId and status are required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    if (status === 'shipped' && (!trackingNumber || !carrier)) {
      return new Response(JSON.stringify({ error: 'trackingNumber and carrier are required when marking as shipped' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Verify user is the seller of this order
    const { data: order, error: orderError } = await supabaseClient
      .from('orders')
      .select('seller_id, buyer_id, type, status')
      .eq('id', orderId)
      .single()

    if (orderError || !order) {
      throw new Error('Order not found')
    }

    if (order.seller_id !== user.id) {
      throw new Error('Unauthorized: You are not the seller of this order')
    }

    if (order.status !== 'paid') {
      throw new Error('Order must be paid before fulfillment')
    }

    // Update order with fulfillment info
    const updateData: OrderUpdateData = {
      status: status,
      updated_at: new Date().toISOString(),
    }

    if (status === 'shipped') {
      updateData.tracking_number = trackingNumber
      updateData.carrier = carrier
      updateData.shipped_at = new Date().toISOString()

      // For auctions, decrement stock when shipped
      if (order.type === 'auction') {
        const { data: orderItems } = await supabaseClient
          .from('order_items')
          .select('product_id, quantity')
          .eq('order_id', orderId)

        if (orderItems) {
          for (const item of orderItems) {
            await supabaseClient.rpc('decrement_stock', {
              product_id: item.product_id,
              quantity: item.quantity,
            })
          }
        }
      }
    } else if (status === 'delivered') {
      updateData.delivered_at = new Date().toISOString()
    }

    const { error: updateError } = await supabaseClient
      .from('orders')
      .update(updateData)
      .eq('id', orderId)

    if (updateError) {
      throw updateError
    }

    // Notify buyer
    const notificationType = status === 'shipped' ? 'order_shipped' : 'order_delivered'
    const title = status === 'shipped' ? 'Order Shipped' : 'Order Delivered'
    const description = status === 'shipped'
      ? `Your order ${orderId} has been shipped${trackingNumber ? ` with tracking ${trackingNumber}` : ''}.`
      : `Your order ${orderId} has been delivered.`

    await supabaseClient.from('notifications').insert({
      user_id: order.buyer_id,
      type: notificationType,
      title: title,
      description: description,
      link: `/orders/${orderId}`,
      metadata: { orderId, trackingNumber, carrier },
    })

    return new Response(
      JSON.stringify({ success: true, orderId, status }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    )

  } catch (error) {
    console.error('Error updating fulfillment:', error)
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    )
  }
})
