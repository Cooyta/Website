import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Product } from '@/types/product';

type Auction = {
  id: string;
  starting_price: number;
  current_price: number;
  min_increment: number;
  start_time: string;
  end_time: string;
  status: string;
  winner_id?: string;
};

type ProductWithAuction = Product & {
  auction?: Auction;
};

export function useProducts(sellerId?: string, limit = 20, categoryPath?: string) {
  const [products, setProducts] = useState<ProductWithAuction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        let query = supabase
          .from('products')
          .select(`
            *,
            profiles!products_seller_id_fkey (
              username,
              display_name,
              avatar_url,
              seller_verified,
              seller_rating,
              seller_level
            ),
            auctions (
              id,
              starting_price,
              current_price,
              min_increment,
              start_time,
              end_time,
              status,
              winner_id
            )
          `)
          .eq('status', 'active')
          .eq('is_available', true)
          .order('created_at', { ascending: false })
          .limit(limit);

        if (sellerId) {
          query = query.eq('seller_id', sellerId);
        }

        if (categoryPath) {
          query = query.filter('category_path', '@>', categoryPath);
        }

        const { data, error } = await query;

        if (error) throw error;

        setProducts(data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch products');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [sellerId, limit, categoryPath]);

  return {
    products,
    loading,
    error,
  };
}