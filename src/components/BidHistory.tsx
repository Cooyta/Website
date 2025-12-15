import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { supabase } from '@/integrations/supabase/client';
import { formatDistanceToNow } from 'date-fns';

interface BidHistoryProps {
  auctionId: string;
  className?: string;
}

interface Bid {
  id: string;
  bidder_id: string;
  amount: number;
  created_at: string;
  profiles: {
    username: string;
    display_name: string;
    avatar_url?: string;
  };
}

export const BidHistory: React.FC<BidHistoryProps> = ({ auctionId, className }) => {
  const [bids, setBids] = useState<Bid[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBids = async () => {
      try {
        const { data, error } = await supabase
          .from('auction_bids')
          .select(`
            id,
            bidder_id,
            amount,
            created_at,
            profiles:bidder_id (
              username,
              display_name,
              avatar_url
            )
          `)
          .eq('auction_id', auctionId)
          .order('amount', { ascending: false })
          .limit(10);

        if (error) throw error;
        setBids(data || []);
      } catch (error) {
        console.error('Error fetching bid history:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchBids();

    // Subscribe to new bids
    const subscription = supabase
      .channel(`auction-bids-${auctionId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'auction_bids',
          filter: `auction_id=eq.${auctionId}`,
        },
        (payload) => {
          // Add new bid to the list
          setBids(prev => [payload.new as Bid, ...prev.slice(0, 9)]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, [auctionId]);

  if (loading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="text-lg">Bid History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="animate-pulse flex items-center space-x-3">
                <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
                <div className="flex-1">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-1"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-lg">Bid History</CardTitle>
        <p className="text-sm text-muted-foreground">
          {bids.length} bid{bids.length !== 1 ? 's' : ''}
        </p>
      </CardHeader>
      <CardContent>
        {bids.length === 0 ? (
          <p className="text-muted-foreground text-center py-4">
            No bids yet. Be the first!
          </p>
        ) : (
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {bids.map((bid, index) => (
              <div key={bid.id} className="flex items-center space-x-3">
                <Avatar className="w-8 h-8">
                  <AvatarImage src={bid.profiles?.avatar_url} />
                  <AvatarFallback>
                    {bid.profiles?.display_name?.[0] || bid.profiles?.username?.[0] || '?'}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium truncate">
                      {bid.profiles?.display_name || bid.profiles?.username || 'Anonymous'}
                    </p>
                    <div className="flex items-center space-x-2">
                      {index === 0 && (
                        <Badge variant="secondary" className="text-xs">
                          Highest
                        </Badge>
                      )}
                      <span className="text-sm font-semibold text-green-600">
                        ${bid.amount}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(bid.created_at), { addSuffix: true })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};