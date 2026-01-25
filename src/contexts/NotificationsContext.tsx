// src/contexts/NotificationsContext.tsx

import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "./UserContext";
import type { Json } from "@/supabase/types";

interface Notification {
  id: string;
  user_id: string;
  title: string;
  description?: string | null;
  type?: string;
  created_at: string | null;
  is_read?: boolean | null;
  read?: boolean;
  link?: string | null;
  metadata?: Json | null;
  priority?: string | null;
  expires_at?: string | null;
  updated_at?: string | null;
}

interface NotificationsContextType {
  notifications: Notification[];
  loading: boolean;
  markAsRead: (id: string) => Promise<void>;
  refresh: () => Promise<void>;
  unreadCount: number;
  markAllAsRead: () => Promise<void>;
  refreshNotifications: () => Promise<void>;
  addOrderNotification: (orderId: string, message: string) => Promise<void>;
  addCommentNotification: (postId: string, commentId: string, userId: string) => Promise<void>;
}

const NotificationsContext = createContext<NotificationsContextType | undefined>(undefined);

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const { profile } = useUser();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false); // Start false - only load when profile exists

  const loadNotifications = useCallback(async () => {
    if (!profile?.id) {
      setNotifications([]);
      return;
    }

    setLoading(true);
    
    // Timeout protection
    const timeoutId = setTimeout(() => {
      console.warn('[NotificationsContext] Load timeout, stopping');
      setLoading(false);
    }, 10000);

    try {
      const { data, error } = await supabase
        .from("notifications")
        .select("*")
        .eq("user_id", profile.id)
        .order("created_at", { ascending: false });

      if (!error && data) {
        setNotifications(data as Notification[]);
      } else if (error) {
        console.warn('[NotificationsContext] Failed to load notifications:', error.message);
      }
    } catch (err) {
      console.error('[NotificationsContext] Unexpected error:', err);
    } finally {
      clearTimeout(timeoutId);
      setLoading(false);
    }
  }, [profile?.id]);

  const markAsRead = async (id: string) => {
    await supabase.from("notifications").update({ is_read: true }).eq("id", id);
    await loadNotifications();
  };

  const markAllAsRead = async () => {
    if (!profile?.id) return;
    await supabase.from("notifications").update({ is_read: true }).eq("user_id", profile.id);
    await loadNotifications();
  };

  const refreshNotifications = loadNotifications;

  const addOrderNotification = async (orderId: string, message: string) => {
    if (!profile?.id) return;

    await supabase.from("notifications").insert({
      user_id: profile.id,
      title: "New Order",
      description: message,
      type: "order",
      is_read: false,
    });
    await loadNotifications();
  };

  const addCommentNotification = async (postId: string, commentId: string, userId: string) => {
    if (!profile?.id || userId === profile.id) return;

    await supabase.from("notifications").insert({
      user_id: userId,
      title: "New Comment",
      description: `Someone commented on your post`,
      type: "comment",
      is_read: false,
    });
    await loadNotifications();
  };

  const unreadCount = notifications.filter(n => !n.is_read && !n.read).length;

  // Load notifications when profile changes
  useEffect(() => {
    if (profile?.id) {
      loadNotifications();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.id]);

  // Realtime subscription for new notifications
  useEffect(() => {
    if (!profile?.id) return;

    const channel = supabase
      .channel(`notifications_${profile.id}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "notifications", filter: `user_id=eq.${profile.id}` },
        () => loadNotifications()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.id]);

  return (
    <NotificationsContext.Provider
      value={{
        notifications,
        loading,
        markAsRead,
        refresh: loadNotifications,
        unreadCount,
        markAllAsRead,
        refreshNotifications,
        addOrderNotification,
        addCommentNotification,
      }}
    >
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications(): NotificationsContextType {
  const ctx = useContext(NotificationsContext);
  if (!ctx) {
    throw new Error("useNotifications must be used inside NotificationsProvider");
  }
  return ctx;
}
