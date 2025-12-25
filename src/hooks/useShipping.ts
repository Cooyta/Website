// src/hooks/useShipping.ts
// Comprehensive shipping hooks for profiles, methods, tracking, and disputes

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/integrations/supabase/client'
import { useAuth } from '@/contexts/AuthContext'
import { toast } from 'sonner'

// ============================================================================
// TYPES
// ============================================================================

export interface ShippingProfile {
  id: string
  seller_id: string
  name: string
  is_default: boolean
  origin_address_line1: string
  origin_address_line2: string
  origin_city: string
  origin_state: string
  origin_postal_code: string
  origin_country: string
  handling_time_days: number
  default_carrier: string
  package_presets: PackagePreset[]
  default_rules: Record<string, unknown>
  is_active: boolean
}

export interface PackagePreset {
  name: string
  length: number
  width: number
  height: number
  unit: 'in' | 'cm'
  weight_kg: number
}

export interface ShippingMethod {
  id: string
  profile_id: string
  seller_id: string
  method_type: 'standard' | 'express' | 'overnight' | 'free' | 'pickup' | 'seller_delivery'
  name: string
  description: string
  price_type: 'flat' | 'calculated' | 'free' | 'per_item' | 'weight_based'
  base_price: number
  price_per_kg: number
  price_per_item: number
  free_above: number
  min_days: number
  max_days: number
  max_weight_kg: number
  allowed_countries: string[]
  excluded_countries: string[]
  surcharges: Surcharge[]
  is_active: boolean
  display_order: number
}

export interface Surcharge {
  name: string
  amount: number
  condition: string
}

export interface Shipment {
  id: string
  order_id: string
  seller_id: string
  buyer_id: string
  carrier_code: string
  tracking_number: string
  label_url: string
  shipping_method_name: string
  origin_address: Address
  destination_address: Address
  package_weight_kg: number
  package_dimensions: Dimensions
  shipping_cost: number
  total_cost: number
  status: ShipmentStatus
  estimated_delivery_date: string
  actual_delivery_date: string
  shipped_at: string
  delivered_at: string
  created_at: string
}

export interface Address {
  name: string
  line1: string
  line2?: string
  city: string
  state: string
  postal_code: string
  country: string
  phone?: string
}

export interface Dimensions {
  length: number
  width: number
  height: number
  unit: 'in' | 'cm'
}

export type ShipmentStatus = 
  | 'pending' | 'label_created' | 'picked_up' | 'in_transit' 
  | 'out_for_delivery' | 'delivered' | 'delayed' | 'failed_attempt'
  | 'returned' | 'cancelled' | 'exception'

export interface TrackingEvent {
  id: string
  shipment_id: string
  status: string
  description: string
  location: string
  location_details: Record<string, string>
  source: 'carrier' | 'seller' | 'system'
  event_time: string
  created_at: string
}

export interface ShippingDispute {
  id: string
  shipment_id: string
  order_id: string
  buyer_id: string
  seller_id: string
  dispute_type: 'not_received' | 'damaged' | 'wrong_address' | 'lost' | 'partial_delivery' | 'wrong_item' | 'delayed' | 'other'
  description: string
  evidence_urls: string[]
  buyer_photos: string[]
  status: 'open' | 'pending_proof' | 'under_review' | 'resolved' | 'escalated' | 'closed'
  resolution_type: string
  resolution_amount: number
  resolution_notes: string
  created_at: string
}

export interface ShippingRate {
  method_id: string
  method_name: string
  method_type: string
  price: number
  min_days: number
  max_days: number
  carrier_code: string
}

// ============================================================================
// SHIPPING PROFILES
// ============================================================================

export function useShippingProfiles() {
  const { user } = useAuth()

  return useQuery({
    queryKey: ['shipping-profiles', user?.id],
    queryFn: async () => {
      if (!user?.id) return []

      const { data, error } = await supabase
        .from('shipping_profiles')
        .select('*')
        .eq('seller_id', user.id)
        .order('is_default', { ascending: false })

      if (error) throw error
      return data as ShippingProfile[]
    },
    enabled: !!user?.id,
  })
}

export function useCreateShippingProfile() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (profile: Partial<ShippingProfile>) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { data, error } = await supabase
        .from('shipping_profiles')
        .insert({
          ...profile,
          seller_id: user.id,
        })
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shipping-profiles'] })
      toast.success('Shipping profile created')
    },
    onError: (error) => {
      toast.error('Failed to create shipping profile: ' + error.message)
    },
  })
}

export function useUpdateShippingProfile() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<ShippingProfile> & { id: string }) => {
      const { error } = await supabase
        .from('shipping_profiles')
        .update(updates)
        .eq('id', id)

      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shipping-profiles'] })
      toast.success('Shipping profile updated')
    },
  })
}

// ============================================================================
// SHIPPING METHODS
// ============================================================================

export function useShippingMethods(profileId?: string) {
  const { user } = useAuth()

  return useQuery({
    queryKey: ['shipping-methods', user?.id, profileId],
    queryFn: async () => {
      if (!user?.id) return []

      let query = supabase
        .from('shipping_methods')
        .select('*')
        .eq('seller_id', user.id)
        .order('display_order')

      if (profileId) {
        query = query.eq('profile_id', profileId)
      }

      const { data, error } = await query

      if (error) throw error
      return data as ShippingMethod[]
    },
    enabled: !!user?.id,
  })
}

export function useSellerShippingMethods(sellerId: string | undefined) {
  return useQuery({
    queryKey: ['seller-shipping-methods', sellerId],
    queryFn: async () => {
      if (!sellerId) return []

      const { data, error } = await supabase
        .from('shipping_methods')
        .select('*')
        .eq('seller_id', sellerId)
        .eq('is_active', true)
        .order('display_order')

      if (error) throw error
      return data as ShippingMethod[]
    },
    enabled: !!sellerId,
  })
}

export function useCreateShippingMethod() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (method: Partial<ShippingMethod>) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { data, error } = await supabase
        .from('shipping_methods')
        .insert({
          ...method,
          seller_id: user.id,
        })
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shipping-methods'] })
      toast.success('Shipping method created')
    },
  })
}

export function useUpdateShippingMethod() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<ShippingMethod> & { id: string }) => {
      const { error } = await supabase
        .from('shipping_methods')
        .update(updates)
        .eq('id', id)

      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shipping-methods'] })
      toast.success('Shipping method updated')
    },
  })
}

// ============================================================================
// SHIPPING RATE CALCULATION
// ============================================================================

export function useCalculateShippingRates(
  sellerId: string | undefined,
  destinationCountry: string,
  postalCode: string,
  weightKg: number,
  orderTotal: number
) {
  return useQuery({
    queryKey: ['shipping-rates', sellerId, destinationCountry, postalCode, weightKg, orderTotal],
    queryFn: async () => {
      if (!sellerId) return []

      const { data, error } = await supabase.rpc('calculate_shipping_rate', {
        p_seller_id: sellerId,
        p_destination_country: destinationCountry,
        p_destination_postal_code: postalCode,
        p_weight_kg: weightKg,
        p_order_total: orderTotal,
      })

      if (error) throw error
      return data as ShippingRate[]
    },
    enabled: !!sellerId && !!destinationCountry,
  })
}

// ============================================================================
// SHIPMENTS
// ============================================================================

export function useSellerShipments(status?: ShipmentStatus) {
  const { user } = useAuth()

  return useQuery({
    queryKey: ['seller-shipments', user?.id, status],
    queryFn: async () => {
      if (!user?.id) return []

      let query = supabase
        .from('shipments')
        .select('*')
        .eq('seller_id', user.id)
        .order('created_at', { ascending: false })

      if (status) {
        query = query.eq('status', status)
      }

      const { data, error } = await query.limit(100)

      if (error) throw error
      return data as Shipment[]
    },
    enabled: !!user?.id,
  })
}

export function useBuyerShipments() {
  const { user } = useAuth()

  return useQuery({
    queryKey: ['buyer-shipments', user?.id],
    queryFn: async () => {
      if (!user?.id) return []

      const { data, error } = await supabase
        .from('shipments')
        .select('*')
        .eq('buyer_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50)

      if (error) throw error
      return data as Shipment[]
    },
    enabled: !!user?.id,
  })
}

export function useShipment(shipmentId: string | undefined) {
  return useQuery({
    queryKey: ['shipment', shipmentId],
    queryFn: async () => {
      if (!shipmentId) return null

      const { data, error } = await supabase
        .from('shipments')
        .select('*')
        .eq('id', shipmentId)
        .single()

      if (error) throw error
      return data as Shipment
    },
    enabled: !!shipmentId,
  })
}

export function useCreateShipment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (params: {
      orderId: string
      buyerId: string
      shippingMethodId: string
      originAddress: Address
      destinationAddress: Address
      packageWeightKg?: number
      packageDimensions?: Dimensions
      shippingCost: number
    }) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { data, error } = await supabase.rpc('create_shipment', {
        p_order_id: params.orderId,
        p_seller_id: user.id,
        p_buyer_id: params.buyerId,
        p_shipping_method_id: params.shippingMethodId,
        p_origin_address: params.originAddress,
        p_destination_address: params.destinationAddress,
        p_package_weight_kg: params.packageWeightKg || 0,
        p_package_dimensions: params.packageDimensions || null,
        p_shipping_cost: params.shippingCost,
      })

      if (error) throw error
      const result = data as { success: boolean; shipment_id?: string; tracking_number?: string; error?: string }
      if (!result.success) throw new Error(result.error)
      
      return result
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['seller-shipments'] })
      queryClient.invalidateQueries({ queryKey: ['orders'] })
      toast.success('Shipment created with tracking number')
    },
    onError: (error) => {
      toast.error('Failed to create shipment: ' + error.message)
    },
  })
}

export function useUpdateShipmentStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (params: {
      shipmentId: string
      status: ShipmentStatus
      description: string
      location?: string
    }) => {
      const { data, error } = await supabase.rpc('update_shipment_tracking', {
        p_shipment_id: params.shipmentId,
        p_status: params.status,
        p_description: params.description,
        p_location: params.location || null,
      })

      if (error) throw error
      const result = data as { success: boolean; error?: string }
      if (!result.success) throw new Error(result.error)
      
      return result
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['shipment', variables.shipmentId] })
      queryClient.invalidateQueries({ queryKey: ['tracking-events', variables.shipmentId] })
      queryClient.invalidateQueries({ queryKey: ['seller-shipments'] })
      toast.success('Shipment status updated')
    },
  })
}

// ============================================================================
// TRACKING
// ============================================================================

export function useTrackingEvents(shipmentId: string | undefined) {
  return useQuery({
    queryKey: ['tracking-events', shipmentId],
    queryFn: async () => {
      if (!shipmentId) return []

      const { data, error } = await supabase
        .from('tracking_events')
        .select('*')
        .eq('shipment_id', shipmentId)
        .order('event_time', { ascending: false })

      if (error) throw error
      return data as TrackingEvent[]
    },
    enabled: !!shipmentId,
  })
}

export function useTrackByNumber(trackingNumber: string | undefined) {
  return useQuery({
    queryKey: ['track-by-number', trackingNumber],
    queryFn: async () => {
      if (!trackingNumber) return null

      const { data: shipment, error: shipmentError } = await supabase
        .from('shipments')
        .select('*')
        .eq('tracking_number', trackingNumber)
        .single()

      if (shipmentError) throw shipmentError

      const { data: events, error: eventsError } = await supabase
        .from('tracking_events')
        .select('*')
        .eq('shipment_id', shipment.id)
        .order('event_time', { ascending: false })

      if (eventsError) throw eventsError

      return {
        shipment: shipment as Shipment,
        events: events as TrackingEvent[],
      }
    },
    enabled: !!trackingNumber && trackingNumber.length > 5,
  })
}

// ============================================================================
// DISPUTES
// ============================================================================

export function useShippingDisputes(role: 'buyer' | 'seller') {
  const { user } = useAuth()

  return useQuery({
    queryKey: ['shipping-disputes', user?.id, role],
    queryFn: async () => {
      if (!user?.id) return []

      const column = role === 'buyer' ? 'buyer_id' : 'seller_id'

      const { data, error } = await supabase
        .from('shipping_disputes')
        .select('*')
        .eq(column, user.id)
        .order('created_at', { ascending: false })

      if (error) throw error
      return data as ShippingDispute[]
    },
    enabled: !!user?.id,
  })
}

export function useCreateDispute() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (params: {
      shipmentId: string
      orderId: string
      sellerId: string
      disputeType: ShippingDispute['dispute_type']
      description: string
      evidenceUrls?: string[]
    }) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { data, error } = await supabase
        .from('shipping_disputes')
        .insert({
          shipment_id: params.shipmentId,
          order_id: params.orderId,
          buyer_id: user.id,
          seller_id: params.sellerId,
          dispute_type: params.disputeType,
          description: params.description,
          evidence_urls: params.evidenceUrls || [],
        })
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shipping-disputes'] })
      toast.success('Dispute submitted successfully')
    },
    onError: (error) => {
      toast.error('Failed to submit dispute: ' + error.message)
    },
  })
}

export function useResolveDispute() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (params: {
      disputeId: string
      resolutionType: 'refund_full' | 'refund_partial' | 'reship' | 'no_action'
      resolutionAmount?: number
      resolutionNotes?: string
    }) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { error } = await supabase
        .from('shipping_disputes')
        .update({
          status: 'resolved',
          resolution_type: params.resolutionType,
          resolution_amount: params.resolutionAmount,
          resolution_notes: params.resolutionNotes,
          resolved_by: user.id,
          resolved_at: new Date().toISOString(),
        })
        .eq('id', params.disputeId)

      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shipping-disputes'] })
      toast.success('Dispute resolved')
    },
  })
}

// ============================================================================
// CARRIER ABSTRACTION LAYER
// ============================================================================

interface CarrierRateRequest {
  originAddress: Address
  destinationAddress: Address
  weightKg: number
  dimensions?: Dimensions
  declaredValue?: number
}

interface CarrierRateResponse {
  carrier: string
  service: string
  price: number
  currency: string
  estimatedDays: number
  deliveryDate: Date
}

interface CarrierLabelRequest {
  shipmentId: string
  originAddress: Address
  destinationAddress: Address
  packageDetails: {
    weightKg: number
    dimensions?: Dimensions
  }
  service: string
}

interface CarrierLabelResponse {
  trackingNumber: string
  labelUrl: string
  labelFormat: 'pdf' | 'png' | 'zpl'
}

// Mock carrier implementation
export class MockCarrierService {
  static async getRates(request: CarrierRateRequest): Promise<CarrierRateResponse[]> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500))

    const basePrice = 5.99 + (request.weightKg * 2.5)
    
    return [
      {
        carrier: 'mock_standard',
        service: 'Standard Shipping',
        price: basePrice,
        currency: 'USD',
        estimatedDays: 5,
        deliveryDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      },
      {
        carrier: 'mock_express',
        service: 'Express Shipping',
        price: basePrice * 2,
        currency: 'USD',
        estimatedDays: 2,
        deliveryDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      },
    ]
  }

  static async createLabel(request: CarrierLabelRequest): Promise<CarrierLabelResponse> {
    await new Promise(resolve => setTimeout(resolve, 300))

    return {
      trackingNumber: 'MOCK' + Math.random().toString(36).substring(2, 12).toUpperCase(),
      labelUrl: 'https://example.com/labels/mock-label.pdf',
      labelFormat: 'pdf',
    }
  }

  static async getTracking(trackingNumber: string): Promise<TrackingEvent[]> {
    await new Promise(resolve => setTimeout(resolve, 200))

    // Return mock tracking events
    return [
      {
        id: '1',
        shipment_id: '',
        status: 'label_created',
        description: 'Shipping label created',
        location: 'Origin facility',
        location_details: {},
        source: 'carrier',
        event_time: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        created_at: new Date().toISOString(),
      },
      {
        id: '2',
        shipment_id: '',
        status: 'picked_up',
        description: 'Package picked up',
        location: 'Origin facility',
        location_details: {},
        source: 'carrier',
        event_time: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        created_at: new Date().toISOString(),
      },
    ]
  }
}

// Carrier factory for future real carrier integrations
export function getCarrierService(carrierCode: string) {
  switch (carrierCode) {
    case 'mock_standard':
    case 'mock_express':
      return MockCarrierService
    // Future integrations:
    // case 'usps': return USPSCarrierService
    // case 'fedex': return FedExCarrierService
    // case 'ups': return UPSCarrierService
    default:
      return MockCarrierService
  }
}

