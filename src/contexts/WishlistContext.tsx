// src/contexts/WishlistContext.tsx

import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "./UserContext";

interface WishlistItem {
  id: string;
  user_id: string;
  product_id: string;
  created_at: string;
}

interface WishlistContextType {
  items: WishlistItem[];
  loading: boolean;
  toggleWishlist: (productId: string) => Promise<void>;
  refresh: () => Promise<void>;
  addToWishlist: (productId: string) => Promise<void>;
  removeFromWishlist: (productId: string) => Promise<void>;
  isInWishlist: (productId: string) => boolean;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { profile } = useUser();
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(false); // Start false - only load when profile exists

  const loadWishlist = useCallback(async () => {
    if (!profile?.id) {
      setItems([]);
      return;
    }

    setLoading(true);
    
    // Timeout protection
    const timeoutId = setTimeout(() => {
      console.warn('[WishlistContext] Load timeout, stopping');
      setLoading(false);
    }, 10000);

    try {
      const { data, error } = await supabase
        .from("wishlist")
        .select("*")
        .eq("user_id", profile.id);

      if (!error && data) {
        setItems(data as WishlistItem[]);
      } else if (error) {
        console.warn('[WishlistContext] Failed to load wishlist:', error.message);
      }
    } catch (err) {
      console.error('[WishlistContext] Unexpected error:', err);
    } finally {
      clearTimeout(timeoutId);
      setLoading(false);
    }
  }, [profile?.id]);

  const toggleWishlist = async (productId: string) => {
    if (!profile?.id) return;

    const existing = items.find((i) => i.product_id === productId);

    if (existing) {
      await supabase.from("wishlist").delete().eq("id", existing.id);
    } else {
      await supabase.from("wishlist").insert({
        user_id: profile.id,
        product_id: productId,
      });
    }

    await loadWishlist();
  };

  const addToWishlist = async (productId: string) => {
    if (!profile?.id) return;

    const existing = items.find((i) => i.product_id === productId);
    if (existing) return;

    await supabase.from("wishlist").insert({
      user_id: profile.id,
      product_id: productId,
    });

    await loadWishlist();
  };

  const removeFromWishlist = async (productId: string) => {
    if (!profile?.id) return;

    const existing = items.find((i) => i.product_id === productId);
    if (!existing) return;

    await supabase.from("wishlist").delete().eq("id", existing.id);
    await loadWishlist();
  };

  const isInWishlist = (productId: string) => {
    return items.some((i) => i.product_id === productId);
  };

  // Load wishlist when profile changes
  useEffect(() => {
    if (profile?.id) {
      loadWishlist();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.id]);

  // Realtime subscription
  useEffect(() => {
    if (!profile?.id) return;

    const channel = supabase
      .channel(`wishlist_${profile.id}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "wishlist", filter: `user_id=eq.${profile.id}` },
        () => loadWishlist()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.id]);

  return (
    <WishlistContext.Provider
      value={{
        items,
        loading,
        toggleWishlist,
        refresh: loadWishlist,
        addToWishlist,
        removeFromWishlist,
        isInWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist(): WishlistContextType {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error("useWishlist must be used inside WishlistProvider");
  }
  return ctx;
}
