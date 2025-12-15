import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';

export interface CartItem {
  id: number | string;
  title: string;
  price: number;
  image: string;
  quantity: number;
  sale_type?: 'fixed_price' | 'auction' | 'representation' | 'service';
  post_id?: string;
  seller_id?: string;
  auction_end_date?: string;
  current_bid?: number;
  shipping_cost?: number;
}

interface CartContextType {
  items: CartItem[];
  addToCart: (item: Omit<CartItem, 'quantity'>) => void;
  removeFromCart: (id: number | string) => void;
  updateQuantity: (id: number | string, quantity: number) => void;
  clearCart: () => void;
  validateCartForCheckout: () => Promise<{ valid: boolean; errors: string[] }>;
  totalItems: number;
  totalPrice: number;
  totalShipping: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [cartId, setCartId] = useState<string | null>(null);

  // Load cart from database
  useEffect(() => {
    const loadCart = async () => {
      if (user) {
        try {
          // Get or create cart
          const { data: cart, error: cartError } = await supabase
            .from('carts')
            .select('id')
            .eq('user_id', user.id)
            .single();

          if (cartError && cartError.code !== 'PGRST116') {
            console.error('Error loading cart:', cartError);
            return;
          }

          if (!cart) {
            // Create new cart
            const { data: newCart, error: createError } = await supabase
              .from('carts')
              .insert({ user_id: user.id })
              .select('id')
              .single();

            if (createError) {
              console.error('Error creating cart:', createError);
              return;
            }
            cart = newCart;
          }

          setCartId(cart.id);

          // Load cart items
          const { data: cartItems, error: itemsError } = await supabase
            .from('cart_items')
            .select(`
              id,
              quantity,
              products (
                id,
                title,
                price,
                currency,
                stock_quantity
              )
            `)
            .eq('cart_id', cart.id);

          if (itemsError) {
            console.error('Error loading cart items:', itemsError);
          } else {
            const formattedItems: CartItem[] = cartItems?.map(item => ({
              id: item.products?.id || item.id,
              title: item.products?.title || 'Unknown Product',
              price: item.products?.price || 0,
              image: item.products?.images?.[0] || '/placeholder.svg',
              quantity: item.quantity,
              sale_type: 'fixed_price'
            })) || [];
            setItems(formattedItems);
          }
        } catch (err) {
          console.error('Error loading cart:', err);
        }
      }
    };

    loadCart();
  }, [user]);

  const addToCart = async (item: Omit<CartItem, 'quantity'>) => {
    if (!user || !cartId) return;

    // Don't allow adding auctions or representations directly to cart
    if (item.sale_type === 'auction' || item.sale_type === 'representation') {
      return;
    }

    try {
      // Check if item already exists in cart
      const existingItem = items.find(i => i.id === item.id);
      if (existingItem) {
        // Update quantity in database
        const { error } = await supabase
          .from('cart_items')
          .update({ quantity: existingItem.quantity + 1 })
          .eq('cart_id', cartId)
          .eq('product_id', item.id);

        if (error) {
          console.error('Error updating cart item:', error);
          return;
        }

        // Update local state
        setItems(prev => prev.map(i =>
          i.id === item.id
            ? { ...i, quantity: i.quantity + 1 }
            : i
        ));
      } else {
        // Add new item to database
        const { error } = await supabase
          .from('cart_items')
          .insert({
            cart_id: cartId,
            product_id: item.id,
            quantity: 1
          });

        if (error) {
          console.error('Error adding to cart:', error);
          return;
        }

        // Update local state
        setItems(prev => [...prev, { ...item, quantity: 1 }]);
      }
    } catch (err) {
      console.error('Error adding to cart:', err);
    }
  };

  const removeFromCart = async (id: number | string) => {
    if (!cartId) return;

    try {
      const { error } = await supabase
        .from('cart_items')
        .delete()
        .eq('cart_id', cartId)
        .eq('product_id', id);

      if (error) {
        console.error('Error removing from cart:', error);
        return;
      }

      // Update local state
      setItems(prev => prev.filter(i => i.id !== id));
    } catch (err) {
      console.error('Error removing from cart:', err);
    }
  };

  const updateQuantity = async (id: number | string, quantity: number) => {
    if (!cartId) return;

    if (quantity <= 0) {
      await removeFromCart(id);
      return;
    }

    try {
      const { error } = await supabase
        .from('cart_items')
        .update({ quantity })
        .eq('cart_id', cartId)
        .eq('product_id', id);

      if (error) {
        console.error('Error updating quantity:', error);
        return;
      }

      // Update local state
      setItems(prev => prev.map(i =>
        i.id === id ? { ...i, quantity } : i
      ));
    } catch (err) {
      console.error('Error updating quantity:', err);
    }
  };

  const clearCart = async () => {
    if (!cartId) return;

    try {
      const { error } = await supabase
        .from('cart_items')
        .delete()
        .eq('cart_id', cartId);

      if (error) {
        console.error('Error clearing cart:', error);
        return;
      }

      // Update local state
      setItems([]);
    } catch (err) {
      console.error('Error clearing cart:', err);
    }
  };

  const validateCartForCheckout = async (): Promise<{ valid: boolean; errors: string[] }> => {
    const errors: string[] = [];

    if (items.length === 0) {
      errors.push('Your cart is empty');
      return { valid: false, errors };
    }

    // Check stock availability for each item
    for (const item of items) {
      try {
        const { data: product } = await supabase
          .from('products')
          .select('stock_quantity, is_available, title')
          .eq('id', item.id)
          .single();

        if (!product) {
          errors.push(`${item.title} is no longer available`);
        } else if (!product.is_available) {
          errors.push(`${product.title} is no longer available`);
        } else if (product.stock_quantity < item.quantity) {
          errors.push(`Only ${product.stock_quantity} of ${product.title} available`);
        }
      } catch (error) {
        console.error('Error validating product:', error);
        errors.push(`Unable to validate ${item.title}`);
      }
    }

    return { valid: errors.length === 0, errors };
  };

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalShipping = items.reduce((sum, item) => sum + (item.shipping_cost || 0) * item.quantity, 0);

  return (
    <CartContext.Provider value={{
      items,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      validateCartForCheckout,
      totalItems,
      totalPrice,
      totalShipping
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
};
