// src/contexts/LikesContext.tsx

import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "./UserContext";

interface Like {
  id: string;
  user_id: string;
  post_id?: string;
  product_id?: string;
  created_at: string;
}

interface LikesContextType {
  likes: Like[];
  loading: boolean;
  toggleLike: (opts: { postId?: string; productId?: string }) => Promise<void>;
  refresh: () => Promise<void>;
  isLiked: (opts: { postId?: string; productId?: string }) => boolean;
  addComment: (postId: string, content: string) => Promise<void>;
  addReview: (productId: string, rating: number, content: string) => Promise<void>;
}

const LikesContext = createContext<LikesContextType | undefined>(undefined);

export function LikesProvider({ children }: { children: ReactNode }) {
  const { profile } = useUser();
  const [likes, setLikes] = useState<Like[]>([]);
  const [loading, setLoading] = useState(false); // Start false - only load when profile exists

  const loadLikes = useCallback(async () => {
    if (!profile?.id) {
      setLikes([]);
      return;
    }

    setLoading(true);
    
    // Timeout protection
    const timeoutId = setTimeout(() => {
      console.warn('[LikesContext] Load timeout, stopping');
      setLoading(false);
    }, 10000);

    try {
      const { data, error } = await supabase
        .from("likes")
        .select("*")
        .eq("user_id", profile.id);

      if (!error && data) {
        setLikes(data as Like[]);
      } else if (error) {
        console.warn('[LikesContext] Failed to load likes:', error.message);
      }
    } catch (err) {
      console.error('[LikesContext] Unexpected error:', err);
    } finally {
      clearTimeout(timeoutId);
      setLoading(false);
    }
  }, [profile?.id]);

  const toggleLike = async ({ postId, productId }: { postId?: string; productId?: string }) => {
    if (!profile?.id) return;

    const matchField = postId ? "post_id" : "product_id";
    const matchValue = postId ?? productId;

    const existing = likes.find((l) => (l as unknown)[matchField] === matchValue);

    if (existing) {
      await supabase.from("likes").delete().eq("id", existing.id);
    } else {
      await supabase.from("likes").insert({
        user_id: profile.id,
        [matchField]: matchValue,
      });
    }

    await loadLikes();
  };

  const isLiked = ({ postId, productId }: { postId?: string; productId?: string }) => {
    const matchField = postId ? "post_id" : "product_id";
    const matchValue = postId ?? productId;

    return likes.some((l) => (l as unknown)[matchField] === matchValue);
  };

  const addComment = async (postId: string, content: string) => {
    if (!profile?.id) return;

    await supabase.from("post_comments").insert({
      post_id: postId,
      user_id: profile.id,
      content: content,
    });
  };

  const addReview = async (productId: string, rating: number, content: string) => {
    if (!profile?.id) return;

    await supabase.from("reviews").insert({
      product_id: productId,
      user_id: profile.id,
      rating: rating,
      content: content,
    });
  };

  // Load likes when profile changes
  useEffect(() => {
    if (profile?.id) {
      loadLikes();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.id]);

  // Realtime subscription
  useEffect(() => {
    if (!profile?.id) return;

    const channel = supabase
      .channel(`likes_${profile.id}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "likes", filter: `user_id=eq.${profile.id}` },
        () => loadLikes()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.id]);

  return (
    <LikesContext.Provider
      value={{
        likes,
        loading,
        toggleLike,
        refresh: loadLikes,
        isLiked,
        addComment,
        addReview,
      }}
    >
      {children}
    </LikesContext.Provider>
  );
}

export function useLikes(): LikesContextType {
  const ctx = useContext(LikesContext);
  if (!ctx) {
    throw new Error("useLikes must be used inside LikesProvider");
  }
  return ctx;
}
