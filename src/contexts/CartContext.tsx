// src/contexts/CartContext.tsx

import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "./UserContext";

interface CartItem {
  id: string;
  cart_id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  currency: string | null;
  created_at: string | null;
  updated_at: string | null;
  variant_id: string | null;
  // Extended product info
  product?: {
    id: string;
    title: string;
    price: number;
    seller_id: string;
    images: string[];
    stock_quantity: number;
  };
}

interface CartContextType {
  items: CartItem[];
  loading: boolean;
  addToCart: (productId: string, qty?: number) => Promise<void>;
  removeFromCart: (cartId: string) => Promise<void>;
  updateQuantity: (cartId: string, qty: number) => Promise<void>;
  refresh: () => Promise<void>;
  clearCart: () => Promise<void>;
  totalPrice: number;
  totalItems: number;
  totalShipping: number;
  validateCartForCheckout: () => { isValid: boolean; errors: string[] };
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const { profile } = useUser();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false); // Start false - only load when profile exists

  const loadCart = useCallback(async () => {
    if (!profile?.id) {
      setItems([]);
      return;
    }

    setLoading(true);
    
    // Timeout protection
    const timeoutId = setTimeout(() => {
      console.warn('[CartContext] Load timeout, stopping');
      setLoading(false);
    }, 10000);

    try {
      const { data, error } = await supabase
        .from("cart_items")
        .select(`
          *,
          product:products (
            id,
            title,
            price,
            seller_id,
            images,
            stock_quantity
          )
        `)
        .eq("cart_id", profile.id);

      if (!error && data) {
        // Update unit_price from product if not set
        const itemsWithPrice = data.map(item => ({
          ...item,
          unit_price: item.unit_price || item.product?.price || 0
        })) as CartItem[];
        setItems(itemsWithPrice);
      } else if (error) {
        console.warn('[CartContext] Failed to load cart:', error.message);
      }
    } catch (err) {
      console.error('[CartContext] Unexpected error:', err);
    } finally {
      clearTimeout(timeoutId);
      setLoading(false);
    }
  }, [profile?.id]);

  const addToCart = async (productId: string, qty: number = 1) => {
    if (!profile?.id) return;

    const existing = items.find((i) => i.product_id === productId);

    if (existing) {
      await supabase
        .from("cart_items")
        .update({ quantity: existing.quantity + qty })
        .eq("id", existing.id);
    } else {
      await supabase.from("cart_items").insert({
        cart_id: profile.id,
        product_id: productId,
        quantity: qty,
        unit_price: 0, // This should be set to the actual product price
        currency: "USD",
      });
    }

    await loadCart();
  };

  const removeFromCart = async (cartId: string) => {
    await supabase.from("cart_items").delete().eq("id", cartId);
    await loadCart();
  };

  const updateQuantity = async (cartId: string, qty: number) => {
    await supabase.from("cart_items").update({ quantity: qty }).eq("id", cartId);
    await loadCart();
  };

  const clearCart = async () => {
    if (!profile?.id) return;

    await supabase.from("cart_items").delete().eq("cart_id", profile.id);
    await loadCart();
  };

  const totalPrice = items.reduce((sum, item) => sum + (item.unit_price || 0) * item.quantity, 0);
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalShipping = 0; // Shipping calculation would need product data

  const validateCartForCheckout = () => {
    const errors: string[] = [];

    if (items.length === 0) {
      errors.push("Cart is empty");
    }

    items.forEach(item => {
      if (!item.product_id) {
        errors.push(`Product ID missing for cart item ${item.id}`);
      }
      if (item.quantity <= 0) {
        errors.push(`Invalid quantity for product ${item.product_id}`);
      }
      if (item.unit_price <= 0) {
        errors.push(`Invalid price for product ${item.product_id}`);
      }
    });

    return {
      isValid: errors.length === 0,
      errors
    };
  };

  // Load cart when profile changes
  useEffect(() => {
    if (profile?.id) {
      loadCart();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.id]);

  // Realtime subscription for cart changes
  useEffect(() => {
    if (!profile?.id) return;

    const channel = supabase
      .channel(`cart_${profile.id}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "cart_items", filter: `cart_id=eq.${profile.id}` },
        () => loadCart()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.id]);

  return (
    <CartContext.Provider
      value={{
        items,
        loading,
        addToCart,
        removeFromCart,
        updateQuantity,
        refresh: loadCart,
        clearCart,
        totalPrice,
        totalItems,
        totalShipping,
        validateCartForCheckout,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextType {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used inside CartProvider");
  }
  return ctx;
}
