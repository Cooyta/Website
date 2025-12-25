// src/hooks/useMonetization.ts
// Hooks for wallet, subscriptions, featured listings, and ads

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/integrations/supabase/client'
import { useAuth } from '@/contexts/AuthContext'
import { toast } from 'sonner'

// ============================================================================
// WALLET HOOKS
// ============================================================================

interface Wallet {
  id: string
  user_id: string
  balance: number
  pending_balance: number
  currency: string
  is_active: boolean
}

interface WalletTransaction {
  id: string
  wallet_id: string
  type: 'credit' | 'debit' | 'hold' | 'release'
  amount: number
  balance_after: number
  description: string
  reference_type: string
  reference_id: string
  status: string
  created_at: string
}

/**
 * Get user's wallet
 */
export function useWallet() {
  const { user } = useAuth()

  return useQuery({
    queryKey: ['wallet', user?.id],
    queryFn: async () => {
      if (!user?.id) return null

      const { data, error } = await supabase
        .from('wallets')
        .select('*')
        .eq('user_id', user.id)
        .single()

      if (error && error.code !== 'PGRST116') throw error
      return data as Wallet | null
    },
    enabled: !!user?.id,
  })
}

/**
 * Get wallet transaction history
 */
export function useWalletTransactions(limit = 20) {
  const { data: wallet } = useWallet()

  return useQuery({
    queryKey: ['wallet-transactions', wallet?.id, limit],
    queryFn: async () => {
      if (!wallet?.id) return []

      const { data, error } = await supabase
        .from('wallet_transactions')
        .select('*')
        .eq('wallet_id', wallet.id)
        .order('created_at', { ascending: false })
        .limit(limit)

      if (error) throw error
      return data as WalletTransaction[]
    },
    enabled: !!wallet?.id,
  })
}

/**
 * Process wallet transaction
 */
export function useWalletTransaction() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (params: {
      type: 'credit' | 'debit'
      amount: number
      description: string
      referenceType?: string
      referenceId?: string
    }) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { data, error } = await supabase.rpc('process_wallet_transaction', {
        p_user_id: user.id,
        p_type: params.type,
        p_amount: params.amount,
        p_description: params.description,
        p_reference_type: params.referenceType || null,
        p_reference_id: params.referenceId || null,
      })

      if (error) throw error
      
      const result = data as { success: boolean; error?: string; new_balance?: number }
      if (!result.success) throw new Error(result.error)
      
      return result
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wallet'] })
      queryClient.invalidateQueries({ queryKey: ['wallet-transactions'] })
    },
  })
}

// ============================================================================
// SUBSCRIPTION HOOKS
// ============================================================================

interface SubscriptionPlan {
  id: string
  name: string
  slug: string
  description: string
  features: string[]
  price_monthly: number
  price_yearly: number
  currency: string
  limits: Record<string, number>
  is_active: boolean
}

interface UserSubscription {
  id: string
  user_id: string
  plan_id: string
  status: 'active' | 'paused' | 'cancelled' | 'expired' | 'trial'
  billing_period: 'monthly' | 'yearly'
  current_period_start: string
  current_period_end: string
  cancel_at_period_end: boolean
  plan?: SubscriptionPlan
}

/**
 * Get all subscription plans
 */
export function useSubscriptionPlans() {
  return useQuery({
    queryKey: ['subscription-plans'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('subscription_plans')
        .select('*')
        .eq('is_active', true)
        .order('display_order')

      if (error) throw error
      return data as SubscriptionPlan[]
    },
    staleTime: 30 * 60 * 1000, // 30 minutes
  })
}

/**
 * Get user's current subscription
 */
export function useUserSubscription() {
  const { user } = useAuth()

  return useQuery({
    queryKey: ['user-subscription', user?.id],
    queryFn: async () => {
      if (!user?.id) return null

      const { data, error } = await supabase
        .from('user_subscriptions')
        .select('*, plan:subscription_plans(*)')
        .eq('user_id', user.id)
        .in('status', ['active', 'trial'])
        .single()

      if (error && error.code !== 'PGRST116') throw error
      return data as UserSubscription | null
    },
    enabled: !!user?.id,
  })
}

/**
 * Get subscription status with features
 */
export function useSubscriptionStatus() {
  const { user } = useAuth()

  return useQuery({
    queryKey: ['subscription-status', user?.id],
    queryFn: async () => {
      if (!user?.id) return null

      const { data, error } = await supabase.rpc('get_user_subscription_status', {
        p_user_id: user.id,
      })

      if (error) throw error
      return data as {
        has_subscription: boolean
        plan: { id: string; name: string; slug: string } | null
        status: string
        current_period_end: string
        cancel_at_period_end: boolean
        features: string[]
        limits: Record<string, number>
      }
    },
    enabled: !!user?.id,
  })
}

/**
 * Subscribe to a plan
 */
export function useSubscribe() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (params: {
      planId: string
      billingPeriod: 'monthly' | 'yearly'
    }) => {
      // In a real app, this would integrate with Stripe
      // For now, we'll create a subscription directly
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const periodEnd = new Date()
      periodEnd.setMonth(periodEnd.getMonth() + (params.billingPeriod === 'yearly' ? 12 : 1))

      const { data, error } = await supabase
        .from('user_subscriptions')
        .upsert({
          user_id: user.id,
          plan_id: params.planId,
          status: 'active',
          billing_period: params.billingPeriod,
          current_period_start: new Date().toISOString(),
          current_period_end: periodEnd.toISOString(),
        })
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-subscription'] })
      queryClient.invalidateQueries({ queryKey: ['subscription-status'] })
      toast.success('Subscription activated!')
    },
    onError: (error) => {
      toast.error('Failed to subscribe: ' + error.message)
    },
  })
}

/**
 * Cancel subscription
 */
export function useCancelSubscription() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (params: { subscriptionId: string; immediately?: boolean }) => {
      const { error } = await supabase
        .from('user_subscriptions')
        .update({
          status: params.immediately ? 'cancelled' : 'active',
          cancel_at_period_end: !params.immediately,
          cancelled_at: new Date().toISOString(),
        })
        .eq('id', params.subscriptionId)

      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-subscription'] })
      queryClient.invalidateQueries({ queryKey: ['subscription-status'] })
      toast.success('Subscription will be cancelled at the end of the billing period')
    },
  })
}

// ============================================================================
// FEATURED LISTINGS HOOKS
// ============================================================================

interface FeaturedPackage {
  id: string
  name: string
  description: string
  duration_days: number
  price: number
  currency: string
  boost_multiplier: number
}

interface FeaturedListing {
  id: string
  product_id: string
  auction_id: string
  service_id: string
  user_id: string
  package_id: string
  placement_type: string
  start_date: string
  end_date: string
  impressions: number
  clicks: number
  status: string
  amount_paid: number
}

/**
 * Get featured listing packages
 */
export function useFeaturedPackages() {
  return useQuery({
    queryKey: ['featured-packages'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('featured_listing_packages')
        .select('*')
        .eq('is_active', true)
        .order('display_order')

      if (error) throw error
      return data as FeaturedPackage[]
    },
    staleTime: 30 * 60 * 1000,
  })
}

/**
 * Get user's featured listings
 */
export function useMyFeaturedListings() {
  const { user } = useAuth()

  return useQuery({
    queryKey: ['my-featured-listings', user?.id],
    queryFn: async () => {
      if (!user?.id) return []

      const { data, error } = await supabase
        .from('featured_listings')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (error) throw error
      return data as FeaturedListing[]
    },
    enabled: !!user?.id,
  })
}

/**
 * Create featured listing
 */
export function useCreateFeaturedListing() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (params: {
      productId?: string
      auctionId?: string
      serviceId?: string
      packageId: string
      placementType?: string
    }) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      // Get package details
      const { data: pkg } = await supabase
        .from('featured_listing_packages')
        .select('*')
        .eq('id', params.packageId)
        .single()

      if (!pkg) throw new Error('Package not found')

      const startDate = new Date()
      const endDate = new Date()
      endDate.setDate(endDate.getDate() + pkg.duration_days)

      const { data, error } = await supabase
        .from('featured_listings')
        .insert({
          product_id: params.productId || null,
          auction_id: params.auctionId || null,
          service_id: params.serviceId || null,
          user_id: user.id,
          package_id: params.packageId,
          placement_type: params.placementType || 'search',
          start_date: startDate.toISOString(),
          end_date: endDate.toISOString(),
          status: 'active',
          amount_paid: pkg.price,
        })
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-featured-listings'] })
      toast.success('Listing is now featured!')
    },
    onError: (error) => {
      toast.error('Failed to feature listing: ' + error.message)
    },
  })
}

/**
 * Get active featured listings for display
 */
export function useActiveFeaturedListings(placementType = 'search', limit = 10) {
  return useQuery({
    queryKey: ['active-featured', placementType, limit],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_featured_listings', {
        p_placement_type: placementType,
        p_category_path: null,
        p_limit: limit,
      })

      if (error) throw error
      return data as { id: string; product_id: string; auction_id: string; boost_multiplier: number }[]
    },
    staleTime: 5 * 60 * 1000,
  })
}

// ============================================================================
// PAYOUT HOOKS
// ============================================================================

interface PayoutMethod {
  id: string
  user_id: string
  type: 'bank_account' | 'paypal' | 'stripe'
  details: Record<string, string>
  is_default: boolean
  is_verified: boolean
}

interface Payout {
  id: string
  user_id: string
  amount: number
  currency: string
  status: string
  processed_at: string
  created_at: string
}

/**
 * Get user's payout methods
 */
export function usePayoutMethods() {
  const { user } = useAuth()

  return useQuery({
    queryKey: ['payout-methods', user?.id],
    queryFn: async () => {
      if (!user?.id) return []

      const { data, error } = await supabase
        .from('payout_methods')
        .select('*')
        .eq('user_id', user.id)
        .order('is_default', { ascending: false })

      if (error) throw error
      return data as PayoutMethod[]
    },
    enabled: !!user?.id,
  })
}

/**
 * Get payout history
 */
export function usePayoutHistory(limit = 20) {
  const { user } = useAuth()

  return useQuery({
    queryKey: ['payouts', user?.id, limit],
    queryFn: async () => {
      if (!user?.id) return []

      const { data, error } = await supabase
        .from('payouts')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(limit)

      if (error) throw error
      return data as Payout[]
    },
    enabled: !!user?.id,
  })
}

/**
 * Request payout
 */
export function useRequestPayout() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (params: {
      amount: number
      payoutMethodId: string
    }) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      // Get wallet
      const { data: wallet } = await supabase
        .from('wallets')
        .select('id, balance')
        .eq('user_id', user.id)
        .single()

      if (!wallet) throw new Error('Wallet not found')
      if (wallet.balance < params.amount) throw new Error('Insufficient balance')

      // Create payout request
      const { data, error } = await supabase
        .from('payouts')
        .insert({
          user_id: user.id,
          wallet_id: wallet.id,
          payout_method_id: params.payoutMethodId,
          amount: params.amount,
          status: 'pending',
        })
        .select()
        .single()

      if (error) throw error

      // Debit wallet
      await supabase.rpc('process_wallet_transaction', {
        p_user_id: user.id,
        p_type: 'debit',
        p_amount: params.amount,
        p_description: 'Payout request',
        p_reference_type: 'payout',
        p_reference_id: data.id,
      })

      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wallet'] })
      queryClient.invalidateQueries({ queryKey: ['payouts'] })
      toast.success('Payout requested successfully!')
    },
    onError: (error) => {
      toast.error('Payout request failed: ' + error.message)
    },
  })
}

