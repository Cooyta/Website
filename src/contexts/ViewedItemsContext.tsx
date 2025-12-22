// src/contexts/ViewedItemsContext.tsx

import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "./UserContext";

interface ViewedItem {
  id: string;
  user_id: string;
  product_id: string;
  viewed_at: string;
}

interface ViewedItemsContextType {
  items: ViewedItem[];
  loading: boolean;
  addViewedItem: (productId: string) => Promise<void>;
  refresh: () => Promise<void>;
}

const ViewedItemsContext = createContext<ViewedItemsContextType | undefined>(undefined);

export function ViewedItemsProvider({ children }: { children: ReactNode }) {
  const { profile } = useUser();
  const [items, setItems] = useState<ViewedItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadViewed = useCallback(async () => {
    if (!profile) {
      setItems([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    const { data, error } = await supabase
      .from("viewed_items")
      .select("*")
      .eq("user_id", profile.id)
      .order("viewed_at", { ascending: false });

    if (!error && data) {
      setItems(data as ViewedItem[]);
    }

    setLoading(false);
  }, [profile]);

  const addViewedItem = async (productId: string) => {
    if (!profile) return;

    await supabase.from("viewed_items").insert({
      user_id: profile.id,
      product_id: productId,
    });

    await loadViewed();
  };

  useEffect(() => {
    loadViewed();
  }, [loadViewed]);

  useEffect(() => {
    if (!profile) return;

    const channel = supabase
      .channel(`viewed_items_${profile.id}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "viewed_items", filter: `user_id=eq.${profile.id}` },
        () => loadViewed()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [profile, loadViewed]);

  return (
    <ViewedItemsContext.Provider
      value={{
        items,
        loading,
        addViewedItem,
        refresh: loadViewed,
      }}
    >
      {children}
    </ViewedItemsContext.Provider>
  );
}

export function useViewedItems(): ViewedItemsContextType {
  const ctx = useContext(ViewedItemsContext);
  if (!ctx) {
    throw new Error("useViewedItems must be used inside ViewedItemsProvider");
  }
  return ctx;
}
