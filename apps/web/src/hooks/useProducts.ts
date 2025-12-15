import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Tables } from '@/integrations/supabase/types';

type Auction = {
  id: string;
  start_price: number;
  current_price: number;
  min_increment: number;
  start_time: string;
  end_time: string;
  status: string;
  winner_id?: string;
};

type Product = Tables<'products'> & {
  profiles?: { username: string; display_name: string; avatar_url: string | null };
  auction?: Auction;
};

export function useProducts(sellerId?: string, limit = 20) {
  const [products, setProducts] = useState<Product[]>([]);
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
            profiles!products_user_id_fkey (
              username,
              display_name,
              avatar_url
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
          .eq('status', 'active')
          .order('created_at', { ascending: false })
          .limit(limit);

        if (sellerId) {
          query = query.eq('seller_id', sellerId);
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
  }, [sellerId, limit]);

  return {
    products,
    loading,
    error,
  };
}