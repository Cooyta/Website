import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { ProductCard } from '@/components/ProductCard';
import { BidHistory } from '@/components/BidHistory';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Gavel, Clock, TrendingUp, History } from 'lucide-react';
import { SEO } from '@/components/SEO';

interface AuctionProduct {
  id: string;
  title: string;
  price: number;
  image: string;
  rating: number;
  reviews: number;
  type: string;
  seller: string;
  sellerId: string;
  category: string;
  auction: {
    id: string;
    start_price: number;
    current_price: number;
    min_increment: number;
    start_time: string;
    end_time: string;
    status: string;
    winner_id?: string;
  };
}

const Auctions = () => {
  const [auctions, setAuctions] = useState<AuctionProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'active' | 'upcoming' | 'completed'>('active');
  const [selectedAuction, setSelectedAuction] = useState<AuctionProduct | null>(null);

  // Check for ended auctions and update them
  const checkEndedAuctions = useCallback(async () => {
    const now = new Date();
    const endedAuctions = auctions.filter(auction =>
      auction.auction.status === 'active' &&
      new Date(auction.auction.end_time) <= now
    );

    for (const auction of endedAuctions) {
      try {
        // Find the highest bid
        const { data: highestBid } = await supabase
          .from('auction_bids')
          .select('bidder_id, amount')
          .eq('auction_id', auction.auction.id)
          .order('amount', { ascending: false })
          .limit(1)
          .single();

        if (highestBid) {
          // Update auction with winner
          await supabase
            .from('auctions')
            .update({
              status: 'ended',
              winner_id: highestBid.bidder_id,
              final_price: highestBid.amount
            })
            .eq('id', auction.auction.id);

          // Create order for the auction win
          const { data: order, error: orderError } = await supabase
            .from('orders')
            .insert({
              buyer_id: highestBid.bidder_id,
              seller_id: auction.sellerId,
              total_amount: highestBid.amount,
              currency: 'USD',
              status: 'pending', // Will be updated to 'paid' after payment
              shipping_address: {}, // Will be filled during checkout
              billing_address: {}, // Will be filled during checkout
              notes: `Auction win for ${auction.title}`
            })
            .select()
            .single();

          if (orderError) {
            // Order creation failed - handle gracefully
          } else {
            // Create order item
            await supabase
              .from('order_items')
              .insert({
                order_id: order.id,
                product_id: auction.id,
                quantity: 1,
                unit_price: highestBid.amount,
                currency: 'USD'
              });

            // Create notification for winner with payment link
            await supabase.from('notifications').insert({
              user_id: highestBid.bidder_id,
              type: 'auction_won',
              title: 'Auction Won!',
              description: `Congratulations! You won the auction for ${auction.title}. Please complete payment to claim your item.`,
              link: `/order-confirmation/${order.id}`,
              metadata: { auctionId: auction.auction.id, orderId: order.id, finalPrice: highestBid.amount },
              priority: 'high'
            });

            // Create notification for seller
            await supabase.from('notifications').insert({
              user_id: auction.sellerId,
              type: 'auction',
              title: 'Auction Ended',
              description: `Your auction for ${auction.title} has ended. Winner selected - awaiting payment.`,
              link: `/seller/orders`,
              metadata: { auctionId: auction.auction.id, orderId: order.id, finalPrice: highestBid.amount }
            });
          }
        } else {
          // No bids, just mark as ended
          await supabase
            .from('auctions')
            .update({ status: 'ended' })
            .eq('id', auction.auction.id);

          // Notify seller that auction ended with no bids
          await supabase.from('notifications').insert({
            user_id: auction.sellerId,
            type: 'auction',
            title: 'Auction Ended',
            description: `Your auction for ${auction.title} ended with no bids.`,
            link: `/auctions`,
            metadata: { auctionId: auction.auction.id }
          });
        }
      } catch (error) {
        // Auction ending failed - continue with other auctions
      }
    }
  }, [auctions]);

  const fetchAuctions = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('products')
      .select(`
        id,
        title,
        price,
        image,
        rating,
        reviews,
        type,
        seller_id,
        category,
        profiles!products_account_id_fkey (
          username
        ),
        auctions (
          id,
          start_price,
          current_price,
          min_increment,
          start_time,
          end_time,
          status,
          winner_id
        )
      `)
      .not('auctions', 'is', null)
      .eq('auctions.status', filter === 'all' ? undefined : filter)
      .order('auctions.end_time', { ascending: true });

    if (error) {
      // Failed to fetch auctions
    } else {
      const formattedData = (data || []).map(item => ({
        ...item,
        seller: item.profiles?.username || 'Unknown',
        sellerId: item.seller_id,
      }));
      setAuctions(formattedData);
    }
    setLoading(false);
  }, [filter]);

  useEffect(() => {
    fetchAuctions();

    // Subscribe to real-time auction updates
    const auctionSubscription = supabase
      .channel('auction-updates')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'auctions',
        },
        (payload) => {
          // Update the auction data in state
          setAuctions(prevAuctions =>
            prevAuctions.map(auction => {
              if (auction.auction.id === payload.new.id) {
                return {
                  ...auction,
                  auction: { ...auction.auction, ...payload.new }
                };
              }
              return auction;
            })
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(auctionSubscription);
    };
  }, [filter, fetchAuctions]);

  // Check for ended auctions every minute
  useEffect(() => {
    const interval = setInterval(checkEndedAuctions, 60000); // Check every minute
    return () => clearInterval(interval);
  }, [auctions, checkEndedAuctions]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500';
      case 'upcoming': return 'bg-blue-500';
      case 'completed': return 'bg-gray-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
      <SEO 
        title="Live Auctions" 
        description="Bid on unique items in real-time auctions. Find deals on exclusive products from verified sellers."
      />
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Gavel className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-bold">Auctions</h1>
        </div>
        <Select value={filter} onValueChange={(value: 'all' | 'active' | 'upcoming' | 'completed') => setFilter(value)}>
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Auctions</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="upcoming">Upcoming</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="bg-gray-200 rounded-lg h-64 mb-4"></div>
              <div className="h-4 bg-gray-200 rounded mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            </div>
          ))}
        </div>
      ) : auctions.length === 0 ? (
        <div className="text-center py-12">
          <Gavel className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">No auctions found</h3>
          <p className="text-muted-foreground">Check back later for new auctions.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {auctions.map((product) => (
            <div key={product.id} className="relative">
              <ProductCard
                {...product}
                auction={product.auction}
                saleType="bidding"
              />
              <div className="absolute top-2 left-2 flex items-center gap-2">
                <Badge className={`${getStatusColor(product.auction.status)} text-white`}>
                  {product.auction.status}
                </Badge>
                {product.auction.status === 'active' && (
                  <Badge variant="secondary" className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {Math.max(0, Math.floor((new Date(product.auction.end_time).getTime() - Date.now()) / (1000 * 60 * 60)))}h left
                  </Badge>
                )}
              </div>
              {product.auction.status === 'active' && (
                <div className="absolute bottom-2 right-2">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setSelectedAuction(product)}
                      >
                        <History className="h-3 w-3 mr-1" />
                        Bids
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-md">
                      <DialogHeader>
                        <DialogTitle>Bid History - {product.title}</DialogTitle>
                      </DialogHeader>
                      <BidHistory auctionId={product.auction.id} />
                    </DialogContent>
                  </Dialog>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Auctions;