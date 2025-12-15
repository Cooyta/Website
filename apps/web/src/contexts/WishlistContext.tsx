import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './AuthContext';
import { toast } from 'sonner';

export interface WishlistItem {
  id: number;
  product_id: number;
  user_id: string;
  created_at: string;
  products: {
    title: string;
    price: number;
    image: string;
  }
}

interface WishlistContextType {
  items: WishlistItem[];
  addToWishlist: (productId: number) => Promise<void>;
  removeFromWishlist: (productId: number) => Promise<void>;
  isInWishlist: (productId: number) => boolean;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export const WishlistProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [items, setItems] = useState<WishlistItem[]>([]);

  useEffect(() => {
    const fetchWishlist = async () => {
      if (user) {
        const { data, error } = await supabase
          .from('wishlist')
          .select('*, products(*)')
          .eq('user_id', user.id);
        if (error) {
          console.error('Error fetching wishlist:', error);
        } else {
          setItems(data || []);
        }
      }
    };

    fetchWishlist();
  }, [user]);

  const addToWishlist = async (productId: number) => {
    if (user) {
      if (isInWishlist(productId)) {
        toast.info('Item already in wishlist');
        return;
      }
      const { data, error } = await supabase
        .from('wishlist')
        .insert([{ user_id: user.id, product_id: productId }])
        .select('*, products(*)')
        .single();
      if (error) {
        console.error('Error adding to wishlist:', error);
        toast.error('Failed to add to wishlist');
      } else if (data) {
        setItems([...items, data]);
        toast.success('Added to wishlist!');
      }
    }
  };

  const removeFromWishlist = async (productId: number) => {
    if (user) {
      const { error } = await supabase
        .from('wishlist')
        .delete()
        .eq('user_id', user.id)
        .eq('product_id', productId);
      if (error) {
        console.error('Error removing from wishlist:', error);
        toast.error('Failed to remove from wishlist');
      } else {
        setItems(items.filter((item) => item.product_id !== productId));
        toast.success('Removed from wishlist');
      }
    }
  };

  const isInWishlist = (productId: number) => {
    return items.some((item) => item.product_id === productId);
  };

  return (
    <WishlistContext.Provider value={{ items, addToWishlist, removeFromWishlist, isInWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (context === undefined) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
};
