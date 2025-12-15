import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface ShippingRequest {
  origin: {
    postalCode: string
    country: string
  }
  destination: {
    postalCode: string
    country: string
  }
  weight: number // in lbs
  dimensions?: {
    length: number
    width: number
    height: number
  }
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    )

    const body: ShippingRequest = await req.json()
    const { origin, destination, weight, dimensions } = body

    // Mock shipping rates calculation
    // In production, integrate with actual carrier APIs
    const rates = [
      {
        carrier: 'USPS',
        service: 'Priority Mail',
        rate: calculateUSPSRate(weight, origin, destination),
        estimatedDays: 2,
        tracking: true
      },
      {
        carrier: 'UPS',
        service: 'Ground',
        rate: calculateUPSRate(weight, origin, destination),
        estimatedDays: 3,
        tracking: true
      },
      {
        carrier: 'FedEx',
        service: 'Ground',
        rate: calculateFedExRate(weight, origin, destination),
        estimatedDays: 2,
        tracking: true
      }
    ]

    return new Response(
      JSON.stringify({ rates }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    )

  } catch (error) {
    console.error('Error calculating shipping rates:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    )
  }
})

function calculateUSPSRate(weight: number, origin: ShippingRequest['origin'], destination: ShippingRequest['destination']): number {
  // Mock calculation - base rate + weight multiplier
  const baseRate = 5.00
  const weightMultiplier = 0.50
  return baseRate + (weight * weightMultiplier)
}

function calculateUPSRate(weight: number, origin: ShippingRequest['origin'], destination: ShippingRequest['destination']): number {
  // Mock calculation
  const baseRate = 8.00
  const weightMultiplier = 0.75
  return baseRate + (weight * weightMultiplier)
}

function calculateFedExRate(weight: number, origin: ShippingRequest['origin'], destination: ShippingRequest['destination']): number {
  // Mock calculation
  const baseRate = 10.00
  const weightMultiplier = 0.80
  return baseRate + (weight * weightMultiplier)
}