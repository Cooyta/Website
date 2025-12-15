import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface Product {
  id: string;
  user_id: string;
  title: string;
  description: string;
  price: number;
  currency: string;
  images: string[];
  category_path: string[];
  stock_quantity: number;
  status: 'active' | 'draft' | 'archived' | 'banned';
  is_made_to_order: boolean;
  lead_time_days: number;
  created_at: string;
  updated_at: string;
  profiles?: {
    username: string;
    display_name: string;
    avatar_url: string;
  };
}

export function useProduct(id: string | undefined) {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }

    const fetchProduct = async () => {
      try {
        setLoading(true);
        console.log('useProduct: fetching product', id);

        const { data, error } = await supabase
          .from('products')
          .select(`
            *,
            profiles!posts_user_id_fkey(username, display_name, avatar_url)
          `)
          .eq('id', id)
          .eq('status', 'active')
          .single();

        console.log('useProduct: query result', { data, error });

        if (error) throw error;

        setProduct(data);
      } catch (err) {
        console.error('useProduct: error', err);
        setError(err instanceof Error ? err.message : 'Failed to fetch product');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  return { product, loading, error };
}