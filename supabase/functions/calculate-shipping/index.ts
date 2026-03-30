import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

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
  const corsHeaders = buildCorsHeaders(req.headers.get('origin'))

  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const body: ShippingRequest = await req.json()
    const { origin, destination, weight, dimensions } = body

    if (!origin?.postalCode || !origin?.country || !destination?.postalCode || !destination?.country) {
      return new Response(
        JSON.stringify({ error: 'Origin and destination postal data are required' }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        }
      )
    }

    if (!Number.isFinite(weight) || weight <= 0) {
      return new Response(
        JSON.stringify({ error: 'Weight must be a positive number' }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        }
      )
    }

    if (
      dimensions &&
      (!Number.isFinite(dimensions.length) ||
        !Number.isFinite(dimensions.width) ||
        !Number.isFinite(dimensions.height) ||
        dimensions.length <= 0 ||
        dimensions.width <= 0 ||
        dimensions.height <= 0)
    ) {
      return new Response(
        JSON.stringify({ error: 'Dimensions must be positive numbers' }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        }
      )
    }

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
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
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
  const internationalSurcharge = origin.country === destination.country ? 0 : 12
  return baseRate + (weight * weightMultiplier) + internationalSurcharge
}

function calculateUPSRate(weight: number, origin: ShippingRequest['origin'], destination: ShippingRequest['destination']): number {
  // Mock calculation
  const baseRate = 8.00
  const weightMultiplier = 0.75
  const internationalSurcharge = origin.country === destination.country ? 0 : 15
  return baseRate + (weight * weightMultiplier) + internationalSurcharge
}

function calculateFedExRate(weight: number, origin: ShippingRequest['origin'], destination: ShippingRequest['destination']): number {
  // Mock calculation
  const baseRate = 10.00
  const weightMultiplier = 0.80
  const internationalSurcharge = origin.country === destination.country ? 0 : 18
  return baseRate + (weight * weightMultiplier) + internationalSurcharge
}
