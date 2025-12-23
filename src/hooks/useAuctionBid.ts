// src/hooks/useAuctionBid.ts
// Hook for placing bids on auctions with real-time updates

import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { useAuth } from '@/contexts/AuthContext'
import { toast } from 'sonner'

interface Auction {
  id: string
  product_id: string
  seller_id: string
  title: string
  description: string | null
  starting_price: number
  current_price: number
  reserve_price: number | null
  min_increment: number
  start_time: string
  end_time: string
  status: 'upcoming' | 'active' | 'ended' | 'cancelled'
  winner_id: string | null
  final_price: number | null
  extension_count: number
  max_extensions: number
}

interface Bid {
  id: string
  auction_id: string
  bidder_id: string
  amount: number
  is_winning: boolean
  created_at: string
  bidder?: {
    username: string
    avatar_url: string | null
  }
}

interface UseAuctionBidOptions {
  auctionId: string
}

interface PlaceBidResult {
  success: boolean
  error?: string
  new_price?: number
}

export function useAuctionBid({ auctionId }: UseAuctionBidOptions) {
  const { user } = useAuth()
  const [auction, setAuction] = useState<Auction | null>(null)
  const [bids, setBids] = useState<Bid[]>([])
  const [loading, setLoading] = useState(true)
  const [placing, setPlacing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [timeLeft, setTimeLeft] = useState<string>('')

  // Load auction and bids
  const loadAuction = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      const { data: auctionData, error: auctionError } = await supabase
        .from('auctions')
        .select('*')
        .eq('id', auctionId)
        .single()

      if (auctionError) throw auctionError
      setAuction(auctionData as Auction)

      const { data: bidsData, error: bidsError } = await supabase
        .from('auction_bids')
        .select(`
          *,
          bidder:profiles!bidder_id (
            username,
            avatar_url
          )
        `)
        .eq('auction_id', auctionId)
        .order('amount', { ascending: false })
        .limit(50)

      if (bidsError) throw bidsError
      setBids(bidsData as Bid[])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load auction')
    } finally {
      setLoading(false)
    }
  }, [auctionId])

  // Place bid using RPC function
  const placeBid = useCallback(async (amount: number): Promise<PlaceBidResult> => {
    if (!user) {
      toast.error('Please log in to place a bid')
      return { success: false, error: 'Not authenticated' }
    }

    if (!auction) {
      return { success: false, error: 'Auction not loaded' }
    }

    // Client-side validation
    const minBid = auction.current_price + auction.min_increment
    if (amount < minBid) {
      const error = `Minimum bid is $${minBid.toFixed(2)}`
      toast.error(error)
      return { success: false, error }
    }

    try {
      setPlacing(true)

      const { data, error: rpcError } = await supabase.rpc('place_auction_bid', {
        p_auction_id: auctionId,
        p_bidder_id: user.id,
        p_amount: amount
      })

      if (rpcError) {
        throw rpcError
      }

      const result = data as PlaceBidResult

      if (!result.success) {
        toast.error(result.error || 'Failed to place bid')
        return result
      }

      toast.success(`Bid of $${amount.toFixed(2)} placed successfully!`)
      
      // Refresh auction data
      await loadAuction()
      
      return result
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Failed to place bid'
      toast.error(error)
      return { success: false, error }
    } finally {
      setPlacing(false)
    }
  }, [user, auction, auctionId, loadAuction])

  // Calculate time left
  useEffect(() => {
    if (!auction) return

    const updateTimeLeft = () => {
      const now = new Date()
      const end = new Date(auction.end_time)
      const diff = end.getTime() - now.getTime()

      if (diff <= 0) {
        setTimeLeft('Ended')
        return
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24))
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
      const seconds = Math.floor((diff % (1000 * 60)) / 1000)

      if (days > 0) {
        setTimeLeft(`${days}d ${hours}h ${minutes}m`)
      } else if (hours > 0) {
        setTimeLeft(`${hours}h ${minutes}m ${seconds}s`)
      } else if (minutes > 0) {
        setTimeLeft(`${minutes}m ${seconds}s`)
      } else {
        setTimeLeft(`${seconds}s`)
      }
    }

    updateTimeLeft()
    const interval = setInterval(updateTimeLeft, 1000)

    return () => clearInterval(interval)
  }, [auction])

  // Subscribe to real-time updates
  useEffect(() => {
    if (!auctionId) return

    const auctionChannel = supabase
      .channel(`auction-${auctionId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'auctions',
          filter: `id=eq.${auctionId}`
        },
        (payload) => {
          setAuction(payload.new as Auction)
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'auction_bids',
          filter: `auction_id=eq.${auctionId}`
        },
        async (payload) => {
          // Fetch the new bid with bidder info
          const { data } = await supabase
            .from('auction_bids')
            .select(`
              *,
              bidder:profiles!bidder_id (
                username,
                avatar_url
              )
            `)
            .eq('id', payload.new.id)
            .single()

          if (data) {
            setBids(prev => [data as Bid, ...prev])
            
            // Notify current user if they were outbid
            if (user && prev[0]?.bidder_id === user.id && data.bidder_id !== user.id) {
              toast.warning('You have been outbid!')
            }
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(auctionChannel)
    }
  }, [auctionId, user])

  // Initial load
  useEffect(() => {
    loadAuction()
  }, [loadAuction])

  const isUserHighestBidder = user && bids[0]?.bidder_id === user.id
  const isUserSeller = user && auction?.seller_id === user.id
  const canBid = auction?.status === 'active' && !isUserSeller && user
  const minimumBid = auction ? auction.current_price + auction.min_increment : 0

  return {
    auction,
    bids,
    loading,
    placing,
    error,
    timeLeft,
    placeBid,
    refresh: loadAuction,
    isUserHighestBidder,
    isUserSeller,
    canBid,
    minimumBid
  }
}
