import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { ProductCard } from '@/components/ProductCard';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Gavel, Clock, TrendingUp } from 'lucide-react';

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

  useEffect(() => {
    const fetchAuctions = async () => {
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
          profiles!products_seller_id_fkey (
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
        console.error('Error fetching auctions:', error);
      } else {
        const formattedData = (data || []).map(item => ({
          ...item,
          seller: item.profiles?.username || 'Unknown',
          sellerId: item.seller_id,
        }));
        setAuctions(formattedData);
      }
      setLoading(false);
    };

    fetchAuctions();
  }, [filter]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500';
      case 'upcoming': return 'bg-blue-500';
      case 'completed': return 'bg-gray-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="container mx-auto p-4">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Gavel className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-bold">Auctions</h1>
        </div>
        <Select value={filter} onValueChange={(value: string) => setFilter(value)}>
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
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Auctions;