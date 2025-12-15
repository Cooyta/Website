// src/contexts/CartContext.tsx

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "./UserContext";

interface CartItem {
  id: string;
  user_id: string;
  product_id: string;
  quantity: number;
  created_at: string;
  updated_at: string;
}

interface CartContextType {
  items: CartItem[];
  loading: boolean;
  addToCart: (productId: string, qty?: number) => Promise<void>;
  removeFromCart: (cartId: string) => Promise<void>;
  updateQuantity: (cartId: string, qty: number) => Promise<void>;
  refresh: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const { profile } = useUser();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadCart = async () => {
    if (!profile) {
      setItems([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    const { data, error } = await supabase
      .from("cart")
      .select("*")
      .eq("user_id", profile.id);

    if (!error && data) {
      setItems(data as CartItem[]);
    }

    setLoading(false);
  };

  const addToCart = async (productId: string, qty: number = 1) => {
    if (!profile) return;

    const existing = items.find((i) => i.product_id === productId);

    if (existing) {
      await supabase
        .from("cart")
        .update({ quantity: existing.quantity + qty })
        .eq("id", existing.id);
    } else {
      await supabase.from("cart").insert({
        user_id: profile.id,
        product_id: productId,
        quantity: qty,
      });
    }

    await loadCart();
  };

  const removeFromCart = async (cartId: string) => {
    await supabase.from("cart").delete().eq("id", cartId);
    await loadCart();
  };

  const updateQuantity = async (cartId: string, qty: number) => {
    await supabase.from("cart").update({ quantity: qty }).eq("id", cartId);
    await loadCart();
  };

  useEffect(() => {
    loadCart();
  }, [profile]);

  useEffect(() => {
    if (!profile) return;

    const channel = supabase
      .channel(`cart_${profile.id}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "cart", filter: `user_id=eq.${profile.id}` },
        () => loadCart()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [profile]);

  return (
    <CartContext.Provider
      value={{
        items,
        loading,
        addToCart,
        removeFromCart,
        updateQuantity,
        refresh: loadCart,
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
