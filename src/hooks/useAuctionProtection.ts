// src/hooks/useAuctionProtection.ts
// Anti-fraud protection for auctions

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/integrations/supabase/client'
import { useAuth } from '@/contexts/AuthContext'
import { toast } from 'sonner'

// ============================================================================
// TYPES
// ============================================================================

interface BidValidationResult {
  allowed: boolean
  reason?: string
  requiresVerification?: boolean
  cooldownRemaining?: number
}

interface UserTrustProfile {
  userId: string
  accountAge: number // days
  hasPaymentMethod: boolean
  verifiedEmail: boolean
  verifiedPhone: boolean
  totalPurchases: number
  successfulAuctions: number
  cancelledBids: number
  suspiciousActivity: boolean
  trustScore: number // 0-100
}

interface BidActivity {
  auctionId: string
  bidderId: string
  bidCount: number
  lastBidTime: Date
  deviceFingerprint?: string
  ipAddress?: string
}

// ============================================================================
// BID VALIDATION
// ============================================================================

export function useBidValidation(auctionId: string) {
  const { user } = useAuth()

  return useMutation({
    mutationFn: async (amount: number): Promise<BidValidationResult> => {
      if (!user) {
        return { allowed: false, reason: 'Must be logged in to bid' }
      }

      // Get auction details
      const { data: auction, error: auctionError } = await supabase
        .from('auctions')
        .select('seller_id, current_price, min_increment, status, end_time')
        .eq('id', auctionId)
        .single()

      if (auctionError || !auction) {
        return { allowed: false, reason: 'Auction not found' }
      }

      // Check if auction is active
      if (auction.status !== 'active') {
        return { allowed: false, reason: 'Auction is not active' }
      }

      // Check if auction has ended
      if (new Date(auction.end_time) < new Date()) {
        return { allowed: false, reason: 'Auction has ended' }
      }

      // Check for self-bidding (shill bidding prevention)
      if (auction.seller_id === user.id) {
        return { allowed: false, reason: 'Cannot bid on your own auction' }
      }

      // Validate bid amount
      const minBid = auction.current_price + auction.min_increment
      if (amount < minBid) {
        return { allowed: false, reason: `Minimum bid is $${minBid.toFixed(2)}` }
      }

      // Get user's trust profile
      const trustProfile = await getUserTrustProfile(user.id)

      // New accounts need payment method verification
      if (trustProfile.accountAge < 7 && !trustProfile.hasPaymentMethod) {
        return { 
          allowed: false, 
          reason: 'New accounts must add a payment method before bidding',
          requiresVerification: true
        }
      }

      // Check for suspicious bidding patterns
      const bidActivity = await getBidActivity(auctionId, user.id)
      
      // Rapid bid detection (more than 5 bids in 60 seconds)
      if (bidActivity.bidCount > 5) {
        const timeSinceLastBid = Date.now() - bidActivity.lastBidTime.getTime()
        if (timeSinceLastBid < 10000) { // Less than 10 seconds since last bid
          return { 
            allowed: false, 
            reason: 'Please wait before placing another bid',
            cooldownRemaining: Math.ceil((10000 - timeSinceLastBid) / 1000)
          }
        }
      }

      // Check for bid sniping protection (if enabled)
      const timeToEnd = new Date(auction.end_time).getTime() - Date.now()
      if (timeToEnd < 30000 && timeToEnd > 0) {
        // Last 30 seconds - auction will be extended
        console.log('[Auction] Anti-sniping protection will extend auction')
      }

      // Low trust score warning
      if (trustProfile.trustScore < 30 && trustProfile.cancelledBids > 2) {
        return { 
          allowed: false, 
          reason: 'Account restricted due to previous cancelled bids'
        }
      }

      return { allowed: true }
    },
  })
}

// ============================================================================
// USER TRUST PROFILE
// ============================================================================

async function getUserTrustProfile(userId: string): Promise<UserTrustProfile> {
  // Get profile info
  const { data: profile } = await supabase
    .from('profiles')
    .select('created_at, email_verified, phone_verified')
    .eq('id', userId)
    .single()

  // Get payment methods
  const { data: paymentMethods } = await supabase
    .from('user_payment_methods')
    .select('id')
    .eq('user_id', userId)
    .limit(1)

  // Get purchase history
  const { data: orders } = await supabase
    .from('orders')
    .select('id, status')
    .eq('buyer_id', userId)

  // Get auction history
  const { data: wonAuctions } = await supabase
    .from('auctions')
    .select('id, status')
    .eq('winner_id', userId)

  // Calculate metrics
  const accountAge = profile 
    ? Math.floor((Date.now() - new Date(profile.created_at).getTime()) / (1000 * 60 * 60 * 24))
    : 0

  const completedOrders = orders?.filter(o => o.status === 'completed').length || 0
  const cancelledOrders = orders?.filter(o => o.status === 'cancelled').length || 0
  
  const successfulAuctions = wonAuctions?.filter(a => a.status === 'completed').length || 0
  const cancelledAuctions = wonAuctions?.filter(a => a.status === 'cancelled').length || 0

  // Calculate trust score (0-100)
  let trustScore = 50 // Base score

  // Account age bonus (max +20)
  trustScore += Math.min(accountAge / 30 * 20, 20)

  // Verification bonuses
  if (profile?.email_verified) trustScore += 10
  if (profile?.phone_verified) trustScore += 10
  if (paymentMethods && paymentMethods.length > 0) trustScore += 10

  // Purchase history bonus (max +15)
  trustScore += Math.min(completedOrders * 3, 15)

  // Auction success bonus (max +10)
  trustScore += Math.min(successfulAuctions * 5, 10)

  // Penalties
  trustScore -= cancelledOrders * 5
  trustScore -= cancelledAuctions * 10

  // Clamp to 0-100
  trustScore = Math.max(0, Math.min(100, trustScore))

  return {
    userId,
    accountAge,
    hasPaymentMethod: (paymentMethods?.length || 0) > 0,
    verifiedEmail: profile?.email_verified || false,
    verifiedPhone: profile?.phone_verified || false,
    totalPurchases: completedOrders,
    successfulAuctions,
    cancelledBids: cancelledAuctions,
    suspiciousActivity: trustScore < 20,
    trustScore: Math.round(trustScore),
  }
}

async function getBidActivity(auctionId: string, userId: string): Promise<BidActivity> {
  const { data: bids } = await supabase
    .from('auction_bids')
    .select('created_at')
    .eq('auction_id', auctionId)
    .eq('bidder_id', userId)
    .order('created_at', { ascending: false })

  return {
    auctionId,
    bidderId: userId,
    bidCount: bids?.length || 0,
    lastBidTime: bids?.[0] ? new Date(bids[0].created_at) : new Date(0),
  }
}

// ============================================================================
// ANTI-SNIPING EXTENSION
// ============================================================================

export function useAntiSnipingExtension() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (auctionId: string) => {
      // Check if auction should be extended
      const { data: auction } = await supabase
        .from('auctions')
        .select('end_time, extension_count, max_extensions')
        .eq('id', auctionId)
        .single()

      if (!auction) return { extended: false }

      const timeToEnd = new Date(auction.end_time).getTime() - Date.now()
      const currentExtensions = auction.extension_count || 0
      const maxExtensions = auction.max_extensions || 3

      // Extend if bid placed in last 30 seconds and extensions remaining
      if (timeToEnd > 0 && timeToEnd < 30000 && currentExtensions < maxExtensions) {
        const newEndTime = new Date(Date.now() + 60000) // Extend by 60 seconds

        const { error } = await supabase
          .from('auctions')
          .update({
            end_time: newEndTime.toISOString(),
            extension_count: currentExtensions + 1,
          })
          .eq('id', auctionId)

        if (!error) {
          return { 
            extended: true, 
            newEndTime, 
            extensionsRemaining: maxExtensions - currentExtensions - 1 
          }
        }
      }

      return { extended: false }
    },
    onSuccess: (result, auctionId) => {
      if (result.extended) {
        queryClient.invalidateQueries({ queryKey: ['auction', auctionId] })
        toast.info(`Auction extended! Ends at ${result.newEndTime?.toLocaleTimeString()}`)
      }
    },
  })
}

// ============================================================================
// PAYMENT ENFORCEMENT FOR WINNERS
// ============================================================================

export function useAuctionPaymentEnforcement(auctionId: string) {
  const { user } = useAuth()

  return useQuery({
    queryKey: ['auction-payment-status', auctionId, user?.id],
    queryFn: async () => {
      if (!user) return null

      // Check if user is the winner
      const { data: auction } = await supabase
        .from('auctions')
        .select('winner_id, final_price, status, end_time')
        .eq('id', auctionId)
        .single()

      if (!auction || auction.winner_id !== user.id) {
        return { isWinner: false }
      }

      // Calculate payment deadline (24 hours after auction end)
      const endTime = new Date(auction.end_time)
      const paymentDeadline = new Date(endTime.getTime() + 24 * 60 * 60 * 1000)
      const timeRemaining = paymentDeadline.getTime() - Date.now()

      // Check for existing order
      const { data: order } = await supabase
        .from('orders')
        .select('id, status, payment_status')
        .eq('auction_id', auctionId)
        .eq('buyer_id', user.id)
        .single()

      return {
        isWinner: true,
        finalPrice: auction.final_price,
        paymentDeadline,
        timeRemaining: Math.max(0, timeRemaining),
        isPaid: order?.payment_status === 'paid',
        orderId: order?.id,
        isOverdue: timeRemaining < 0 && !order?.id,
      }
    },
    enabled: !!user?.id,
    refetchInterval: 60000, // Check every minute
  })
}

// ============================================================================
// SUSPICIOUS ACTIVITY REPORTING
// ============================================================================

export function useReportSuspiciousActivity() {
  return useMutation({
    mutationFn: async (params: {
      auctionId: string
      type: 'shill_bidding' | 'fake_bids' | 'price_manipulation' | 'bot_activity' | 'other'
      description: string
      evidenceUrls?: string[]
    }) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Must be logged in')

      const { error } = await supabase
        .from('auction_reports')
        .insert({
          auction_id: params.auctionId,
          reporter_id: user.id,
          report_type: params.type,
          description: params.description,
          evidence_urls: params.evidenceUrls || [],
          status: 'pending',
        })

      if (error) throw error
    },
    onSuccess: () => {
      toast.success('Report submitted. Our team will review it shortly.')
    },
    onError: () => {
      toast.error('Failed to submit report')
    },
  })
}

// ============================================================================
// AUCTION AUDIT LOG (for admins)
// ============================================================================

export function useAuctionAuditLog(auctionId: string) {
  return useQuery({
    queryKey: ['auction-audit-log', auctionId],
    queryFn: async () => {
      const { data: bids, error: bidsError } = await supabase
        .from('auction_bids')
        .select(`
          id,
          bidder_id,
          amount,
          created_at,
          bidder:profiles!bidder_id(username, avatar_url)
        `)
        .eq('auction_id', auctionId)
        .order('created_at', { ascending: true })

      if (bidsError) throw bidsError

      // Analyze bidding patterns
      const bidPatterns = analyzeBidPatterns(bids || [])

      return {
        bids: bids || [],
        analysis: bidPatterns,
      }
    },
  })
}

function analyzeBidPatterns(bids: Array<{ bidder_id: string; amount: number; created_at: string }>) {
  if (bids.length < 3) return { suspicious: false, flags: [] }

  const flags: string[] = []
  const bidderCounts: Record<string, number> = {}
  const bidTimes: number[] = []

  bids.forEach((bid, i) => {
    bidderCounts[bid.bidder_id] = (bidderCounts[bid.bidder_id] || 0) + 1
    if (i > 0) {
      const prevBid = bids[i - 1]
      const timeDiff = new Date(bid.created_at).getTime() - new Date(prevBid.created_at).getTime()
      bidTimes.push(timeDiff)
    }
  })

  // Flag: Single bidder dominates (>50% of bids)
  const maxBids = Math.max(...Object.values(bidderCounts))
  if (maxBids > bids.length * 0.5) {
    flags.push('Single bidder placed majority of bids')
  }

  // Flag: Very rapid bidding
  const avgTime = bidTimes.reduce((a, b) => a + b, 0) / bidTimes.length
  if (avgTime < 5000) { // Less than 5 seconds average
    flags.push('Unusually rapid bidding detected')
  }

  // Flag: Pattern bidding (same increment repeatedly)
  const increments = bids.slice(1).map((b, i) => b.amount - bids[i].amount)
  const uniqueIncrements = new Set(increments)
  if (uniqueIncrements.size === 1 && bids.length > 5) {
    flags.push('Identical bid increments detected')
  }

  return {
    suspicious: flags.length > 0,
    flags,
    stats: {
      totalBids: bids.length,
      uniqueBidders: Object.keys(bidderCounts).length,
      avgTimeBetweenBids: Math.round(avgTime / 1000),
    },
  }
}
