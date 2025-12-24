import { useState, useEffect, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '@/integrations/supabase/client'
import { useAuth } from '@/contexts/AuthContext'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { 
  Gavel, Clock, DollarSign, TrendingUp, Users, 
  Heart, Share2, AlertCircle, CheckCircle, Eye,
  ArrowUp, Timer, Trophy
} from 'lucide-react'
import { formatDistanceToNow, differenceInSeconds, format } from 'date-fns'
import { toast } from 'sonner'
import { SEO } from '@/components/SEO'
import { Skeleton } from '@/components/ui/skeleton'
import { BidHistory } from '@/components/BidHistory'

interface Auction {
  id: string
  product_id: string
  title: string
  description: string
  images: string[]
  starting_price: number
  current_price: number
  min_increment: number
  currency: string
  start_time: string
  end_time: string
  status: 'upcoming' | 'active' | 'ended' | 'cancelled'
  winner_id?: string
  winner_name?: string
  bid_count: number
  watcher_count: number
  seller_id: string
  seller_name: string
  seller_avatar: string
  seller_rating: number
}

interface Bid {
  id: string
  bidder_id: string
  bidder_name: string
  bidder_avatar?: string
  amount: number
  created_at: string
  is_winning: boolean
}

const AuctionDetail = () => {
  const { auctionId } = useParams<{ auctionId: string }>()
  const { user } = useAuth()
  const [auction, setAuction] = useState<Auction | null>(null)
  const [bids, setBids] = useState<Bid[]>([])
  const [loading, setLoading] = useState(true)
  const [bidAmount, setBidAmount] = useState('')
  const [bidding, setBidding] = useState(false)
  const [selectedImage, setSelectedImage] = useState(0)
  const [timeLeft, setTimeLeft] = useState('')
  const [isWatching, setIsWatching] = useState(false)

  const fetchAuction = useCallback(async () => {
    if (!auctionId) return
    setLoading(true)

    try {
      const { data, error } = await supabase
        .from('auctions')
        .select(`
          *,
          products!auctions_product_id_fkey(
            id, title, description, images,
            profiles!products_seller_id_fkey(id, username, display_name, avatar_url, seller_rating)
          )
        `)
        .eq('id', auctionId)
        .single()

      if (error) throw error

      if (data) {
        const product = data.products
        setAuction({
          id: data.id,
          product_id: data.product_id,
          title: product?.title || 'Auction Item',
          description: product?.description || '',
          images: product?.images || ['/placeholder.svg'],
          starting_price: data.starting_price,
          current_price: data.current_price || data.starting_price,
          min_increment: data.min_increment || 1,
          currency: data.currency || 'USD',
          start_time: data.start_time,
          end_time: data.end_time,
          status: data.status,
          winner_id: data.winner_id,
          bid_count: 0,
          watcher_count: 24,
          seller_id: product?.profiles?.id || '',
          seller_name: product?.profiles?.display_name || product?.profiles?.username || 'Seller',
          seller_avatar: product?.profiles?.avatar_url || '',
          seller_rating: product?.profiles?.seller_rating || 4.5
        })
        setBidAmount(String((data.current_price || data.starting_price) + (data.min_increment || 1)))
      }

      // Fetch bids
      const { data: bidsData } = await supabase
        .from('bids')
        .select(`
          *,
          profiles!bids_bidder_id_fkey(username, display_name, avatar_url)
        `)
        .eq('auction_id', auctionId)
        .order('amount', { ascending: false })
        .limit(20)

      if (bidsData) {
        setBids(bidsData.map((b, idx) => ({
          id: b.id,
          bidder_id: b.bidder_id,
          bidder_name: b.profiles?.display_name || b.profiles?.username || 'Anonymous',
          bidder_avatar: b.profiles?.avatar_url,
          amount: b.amount,
          created_at: b.created_at,
          is_winning: idx === 0
        })))
      }
    } catch {
      toast.error('Failed to load auction')
    } finally {
      setLoading(false)
    }
  }, [auctionId])

  useEffect(() => {
    fetchAuction()
  }, [fetchAuction])

  // Countdown timer
  useEffect(() => {
    if (!auction) return

    const updateTimer = () => {
      const now = new Date()
      const end = new Date(auction.end_time)
      const start = new Date(auction.start_time)

      if (now < start) {
        setTimeLeft(`Starts in ${formatDistanceToNow(start)}`)
      } else if (now > end) {
        setTimeLeft('Auction ended')
      } else {
        const seconds = differenceInSeconds(end, now)
        const days = Math.floor(seconds / 86400)
        const hours = Math.floor((seconds % 86400) / 3600)
        const mins = Math.floor((seconds % 3600) / 60)
        const secs = seconds % 60

        if (days > 0) {
          setTimeLeft(`${days}d ${hours}h ${mins}m`)
        } else if (hours > 0) {
          setTimeLeft(`${hours}h ${mins}m ${secs}s`)
        } else {
          setTimeLeft(`${mins}m ${secs}s`)
        }
      }
    }

    updateTimer()
    const interval = setInterval(updateTimer, 1000)
    return () => clearInterval(interval)
  }, [auction])

  // Real-time bid updates
  useEffect(() => {
    if (!auctionId) return

    const channel = supabase
      .channel(`auction-${auctionId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'bids',
          filter: `auction_id=eq.${auctionId}`
        },
        () => {
          fetchAuction()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [auctionId, fetchAuction])

  const handlePlaceBid = async () => {
    if (!user) {
      toast.error('Please sign in to place a bid')
      return
    }

    if (!auction) return

    const amount = parseFloat(bidAmount)
    if (isNaN(amount) || amount < auction.current_price + auction.min_increment) {
      toast.error(`Minimum bid is $${(auction.current_price + auction.min_increment).toFixed(2)}`)
      return
    }

    setBidding(true)
    try {
      const { error } = await supabase.from('bids').insert({
        auction_id: auction.id,
        bidder_id: user.id,
        amount: amount
      })

      if (error) throw error

      // Update auction current price
      await supabase
        .from('auctions')
        .update({ current_price: amount })
        .eq('id', auction.id)

      toast.success('Bid placed successfully!')
      setBidAmount(String(amount + auction.min_increment))
      fetchAuction()
    } catch {
      toast.error('Failed to place bid')
    } finally {
      setBidding(false)
    }
  }

  const getAuctionProgress = () => {
    if (!auction) return 0
    const start = new Date(auction.start_time).getTime()
    const end = new Date(auction.end_time).getTime()
    const now = Date.now()
    return Math.min(100, Math.max(0, ((now - start) / (end - start)) * 100))
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="aspect-square w-full rounded-lg" />
          </div>
          <div className="space-y-6">
            <Skeleton className="h-64 w-full rounded-lg" />
            <Skeleton className="h-48 w-full rounded-lg" />
          </div>
        </div>
      </div>
    )
  }

  if (!auction) {
    return (
      <div className="text-center py-16">
        <Gavel className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
        <h1 className="text-2xl font-bold mb-2">Auction Not Found</h1>
        <p className="text-muted-foreground mb-4">The auction you're looking for doesn't exist.</p>
        <Button asChild>
          <Link to="/auctions">Browse Auctions</Link>
        </Button>
      </div>
    )
  }

  const isEnded = auction.status === 'ended' || new Date() > new Date(auction.end_time)
  const isActive = auction.status === 'active' && !isEnded
  const isWinner = auction.winner_id === user?.id
  const isLeading = bids[0]?.bidder_id === user?.id

  return (
    <div className="space-y-8">
      <SEO 
        title={`${auction.title} - Auction`}
        description={`Current bid: $${auction.current_price}. ${auction.description.slice(0, 120)}`}
        image={auction.images[0]}
        type="product"
      />

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Image Gallery */}
          <div className="space-y-4">
            <div className="aspect-square rounded-lg overflow-hidden bg-muted relative">
              <img
                src={auction.images[selectedImage]}
                alt={auction.title}
                className="w-full h-full object-cover"
              />
              {/* Status Badge */}
              <div className="absolute top-4 left-4">
                {isEnded ? (
                  <Badge variant="secondary" className="text-lg px-3 py-1">
                    <Trophy className="h-4 w-4 mr-1" />
                    Ended
                  </Badge>
                ) : isActive ? (
                  <Badge variant="destructive" className="text-lg px-3 py-1 animate-pulse">
                    <Timer className="h-4 w-4 mr-1" />
                    Live
                  </Badge>
                ) : (
                  <Badge variant="outline" className="text-lg px-3 py-1">
                    Upcoming
                  </Badge>
                )}
              </div>
            </div>
            {auction.images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-2">
                {auction.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors ${
                      selectedImage === idx ? 'border-primary' : 'border-transparent'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Title & Description */}
          <div>
            <h1 className="text-3xl font-bold mb-4">{auction.title}</h1>
            <p className="text-muted-foreground">{auction.description}</p>
          </div>

          {/* Bid History */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Bid History</span>
                <Badge variant="secondary">{bids.length} bids</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {bids.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  No bids yet. Be the first to bid!
                </p>
              ) : (
                <ScrollArea className="h-64">
                  <div className="space-y-3">
                    {bids.map((bid, idx) => (
                      <div
                        key={bid.id}
                        className={`flex items-center justify-between p-3 rounded-lg ${
                          idx === 0 ? 'bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800' : 'bg-muted'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={bid.bidder_avatar} />
                            <AvatarFallback>{bid.bidder_name[0]}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">
                              {bid.bidder_name}
                              {bid.bidder_id === user?.id && <span className="text-primary ml-1">(You)</span>}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {formatDistanceToNow(new Date(bid.created_at), { addSuffix: true })}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-lg">${bid.amount.toFixed(2)}</p>
                          {idx === 0 && (
                            <Badge variant="default" className="text-xs">Winning</Badge>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Bidding Card */}
          <Card className="sticky top-24">
            <CardContent className="pt-6 space-y-6">
              {/* Timer */}
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-1">
                  {isEnded ? 'Auction ended' : 'Time remaining'}
                </p>
                <p className={`text-3xl font-bold ${!isEnded && 'text-destructive'}`}>
                  {timeLeft}
                </p>
                <Progress value={getAuctionProgress()} className="mt-3" />
              </div>

              <Separator />

              {/* Current Price */}
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-1">Current Bid</p>
                <p className="text-4xl font-bold text-primary">
                  ${auction.current_price.toFixed(2)}
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  Started at ${auction.starting_price.toFixed(2)}
                </p>
              </div>

              {/* Status Messages */}
              {isWinner && isEnded && (
                <div className="p-4 bg-green-50 dark:bg-green-950 rounded-lg text-center">
                  <Trophy className="h-8 w-8 mx-auto mb-2 text-yellow-500" />
                  <p className="font-semibold text-green-700 dark:text-green-300">
                    Congratulations! You won this auction!
                  </p>
                </div>
              )}

              {isLeading && !isEnded && (
                <div className="p-3 bg-green-50 dark:bg-green-950 rounded-lg flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <p className="text-sm font-medium text-green-700 dark:text-green-300">
                    You're the highest bidder!
                  </p>
                </div>
              )}

              {/* Bid Input */}
              {isActive && !isEnded && (
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        type="number"
                        min={auction.current_price + auction.min_increment}
                        step={auction.min_increment}
                        value={bidAmount}
                        onChange={(e) => setBidAmount(e.target.value)}
                        className="pl-8"
                        placeholder="Enter bid"
                      />
                    </div>
                    <Button onClick={handlePlaceBid} disabled={bidding}>
                      {bidding ? (
                        <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                      ) : (
                        <>
                          <ArrowUp className="h-4 w-4 mr-1" />
                          Bid
                        </>
                      )}
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground text-center">
                    Minimum bid: ${(auction.current_price + auction.min_increment).toFixed(2)}
                  </p>
                </div>
              )}

              {/* Quick Bid Buttons */}
              {isActive && !isEnded && (
                <div className="grid grid-cols-3 gap-2">
                  {[1, 5, 10].map((increment) => (
                    <Button
                      key={increment}
                      variant="outline"
                      size="sm"
                      onClick={() => setBidAmount(String(auction.current_price + (auction.min_increment * increment)))}
                    >
                      +${(auction.min_increment * increment).toFixed(0)}
                    </Button>
                  ))}
                </div>
              )}

              <Separator />

              {/* Stats */}
              <div className="grid grid-cols-2 gap-4 text-center text-sm">
                <div>
                  <Users className="h-5 w-5 mx-auto mb-1 text-muted-foreground" />
                  <p className="font-medium">{bids.length} bids</p>
                </div>
                <div>
                  <Eye className="h-5 w-5 mx-auto mb-1 text-muted-foreground" />
                  <p className="font-medium">{auction.watcher_count} watching</p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="flex-1"
                  onClick={() => {
                    setIsWatching(!isWatching)
                    toast.success(isWatching ? 'Removed from watchlist' : 'Added to watchlist')
                  }}
                >
                  <Heart className={`h-4 w-4 mr-2 ${isWatching ? 'fill-red-500 text-red-500' : ''}`} />
                  {isWatching ? 'Watching' : 'Watch'}
                </Button>
                <Button variant="ghost" size="sm" className="flex-1">
                  <Share2 className="h-4 w-4 mr-2" />
                  Share
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Seller Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Seller</CardTitle>
            </CardHeader>
            <CardContent>
              <Link to={`/seller/${auction.seller_id}`} className="flex items-center gap-4 hover:opacity-80">
                <Avatar className="h-12 w-12">
                  <AvatarImage src={auction.seller_avatar} />
                  <AvatarFallback>{auction.seller_name[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold">{auction.seller_name}</p>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <TrendingUp className="h-4 w-4 text-green-500" />
                    <span>{auction.seller_rating} rating</span>
                  </div>
                </div>
              </Link>
            </CardContent>
          </Card>

          {/* Auction Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Auction Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Started</span>
                <span>{format(new Date(auction.start_time), 'MMM d, yyyy HH:mm')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Ends</span>
                <span>{format(new Date(auction.end_time), 'MMM d, yyyy HH:mm')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Min Increment</span>
                <span>${auction.min_increment.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Currency</span>
                <span>{auction.currency}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default AuctionDetail

