import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

interface ProductLike {
  id: string;
  user_id: string;
  product_id: string;
  created_at: string;
}

interface UseProductLikesReturn {
  likedProducts: Set<string>;
  likeProduct: (productId: string) => Promise<void>;
  unlikeProduct: (productId: string) => Promise<void>;
  isLiked: (productId: string) => boolean;
  loading: boolean;
}

export function useProductLikes(): UseProductLikesReturn {
  const { user } = useAuth();
  const [likedProducts, setLikedProducts] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);

  // Load user's liked products
  useEffect(() => {
    if (!user) {
      setLikedProducts(new Set());
      return;
    }

    const loadLikedProducts = async () => {
      try {
        const { data, error } = await supabase
          .from('user_interactions')
          .select('content_id')
          .eq('user_id', user.id)
          .eq('content_type', 'product')
          .eq('interaction_type', 'like');

        if (error) throw error;

        const likedIds = new Set<string>((data?.map(like => like.content_id as string) || []) as string[]);
        setLikedProducts(likedIds);
      } catch (error) {
        console.error('Error loading liked products:', error);
      }
    };

    loadLikedProducts();
  }, [user]);

  const likeProduct = useCallback(async (productId: string) => {
    if (!user) {
      toast.error('Please sign in to like products');
      return;
    }

    if (likedProducts.has(productId)) {
      return; // Already liked
    }

    setLoading(true);
    try {
      const { error } = await supabase
        .from('user_interactions')
        .insert({
          user_id: user.id,
          content_type: 'product',
          content_id: productId,
          interaction_type: 'like',
        });

      if (error) throw error;

      setLikedProducts(prev => new Set(Array.from(prev).concat(productId)));
      toast.success('Product added to favorites');
    } catch (error) {
      console.error('Error liking product:', error);
      toast.error('Failed to like product');
    } finally {
      setLoading(false);
    }
  }, [user, likedProducts]);

  const unlikeProduct = useCallback(async (productId: string) => {
    if (!user) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from('user_interactions')
        .delete()
        .eq('user_id', user.id)
        .eq('content_type', 'product')
        .eq('content_id', productId)
        .eq('interaction_type', 'like');

      if (error) throw error;

      setLikedProducts(prev => {
        const newSet = new Set(prev);
        newSet.delete(productId);
        return newSet;
      });
      toast.success('Product removed from favorites');
    } catch (error) {
      console.error('Error unliking product:', error);
      toast.error('Failed to unlike product');
    } finally {
      setLoading(false);
    }
  }, [user]);

  const isLiked = useCallback((productId: string) => {
    return likedProducts.has(productId);
  }, [likedProducts]);

  return {
    likedProducts,
    likeProduct,
    unlikeProduct,
    isLiked,
    loading,
  };
}