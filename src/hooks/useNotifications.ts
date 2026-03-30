// src/hooks/useNotifications.ts
// Enhanced notifications with real-time updates, grouping, and preferences

import { useEffect, useCallback, useState } from 'react'
import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from '@tanstack/react-query'
import { supabase } from '@/integrations/supabase/client'
import { useAuth } from '@/contexts/AuthContext'
import { toast } from 'sonner'

const vapidPublicKey = import.meta.env.VITE_VAPID_PUBLIC_KEY

// ============================================================================
// TYPES
// ============================================================================

export interface Notification {
  id: string
  user_id: string
  type: string
  title: string
  message: string
  category: 'purchase' | 'bid' | 'follow' | 'mention' | 'system' | 'moderation' | 'marketing' | 'general'
  priority: 'low' | 'normal' | 'high' | 'urgent'
  is_read: boolean
  read_at: string | null
  data: Record<string, unknown>
  action_url: string | null
  action_type: 'link' | 'modal' | 'none'
  image_url: string | null
  grouped_count: number
  group_key: string | null
  expires_at: string | null
  created_at: string
}

export interface NotificationPreference {
  id: string
  user_id: string
  category: string
  email_enabled: boolean
  push_enabled: boolean
  in_app_enabled: boolean
  frequency: 'instant' | 'hourly' | 'daily' | 'weekly' | 'never'
}

export interface NotificationCounts {
  total: number
  purchase: number
  bid: number
  follow: number
  mention: number
  system: number
  moderation: number
}

// ============================================================================
// NOTIFICATION FETCHING
// ============================================================================

/**
 * Get notifications with infinite scroll
 */
export function useNotificationsInfinite(options: {
  category?: string
  unreadOnly?: boolean
  pageSize?: number
} = {}) {
  const { user } = useAuth()
  const { category, unreadOnly = false, pageSize = 20 } = options

  return useInfiniteQuery({
    queryKey: ['notifications-infinite', user?.id, category, unreadOnly],
    queryFn: async ({ pageParam = 0 }) => {
      if (!user?.id) return { data: [], nextPage: null }

      let query = supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user.id)
        .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`)
        .order('created_at', { ascending: false })
        .range(pageParam * pageSize, (pageParam + 1) * pageSize - 1)

      if (category) {
        query = query.eq('category', category)
      }

      if (unreadOnly) {
        query = query.eq('is_read', false)
      }

      const { data, error } = await query

      if (error) throw error

      return {
        data: data as Notification[],
        nextPage: data.length === pageSize ? pageParam + 1 : null,
      }
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage) => lastPage.nextPage,
    enabled: !!user?.id,
  })
}

/**
 * Get recent notifications for dropdown (limited)
 */
export function useRecentNotifications(limit = 10) {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  const query = useQuery({
    queryKey: ['notifications-recent', user?.id, limit],
    queryFn: async () => {
      if (!user?.id) return []

      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user.id)
        .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`)
        .order('created_at', { ascending: false })
        .limit(limit)

      if (error) throw error
      return data as Notification[]
    },
    enabled: !!user?.id,
    staleTime: 30000, // 30 seconds
  })

  // Subscribe to real-time updates
  useEffect(() => {
    if (!user?.id) return

    const channel = supabase
      .channel(`notifications:${user.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          const newNotification = payload.new as Notification

          // Update recent notifications
          queryClient.setQueryData<Notification[]>(
            ['notifications-recent', user.id, limit],
            (old = []) => {
              // Prevent duplicates
              if (old.some(n => n.id === newNotification.id)) return old
              return [newNotification, ...old].slice(0, limit)
            }
          )

          // Invalidate counts
          queryClient.invalidateQueries({ queryKey: ['notification-counts'] })

          // Show toast for high priority
          if (newNotification.priority === 'high' || newNotification.priority === 'urgent') {
            toast(newNotification.title, {
              description: newNotification.message,
              action: newNotification.action_url ? {
                label: 'View',
                onClick: () => window.location.href = newNotification.action_url!,
              } : undefined,
            })
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          // Update notification in cache
          queryClient.setQueryData<Notification[]>(
            ['notifications-recent', user.id, limit],
            (old = []) => old.map(n => 
              n.id === payload.new.id ? { ...n, ...payload.new } : n
            )
          )
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [user?.id, queryClient, limit])

  return query
}

/**
 * Get unread notification counts by category
 */
export function useNotificationCounts() {
  const { user } = useAuth()

  return useQuery({
    queryKey: ['notification-counts', user?.id],
    queryFn: async () => {
      if (!user?.id) return { total: 0 } as NotificationCounts

      const { data, error } = await supabase.rpc('get_notification_counts', {
        p_user_id: user.id,
      })

      if (error) throw error

      const counts = data as Record<string, number> | null
      const total = counts 
        ? Object.values(counts).reduce((sum, count) => sum + count, 0)
        : 0

      return {
        total,
        ...counts,
      } as NotificationCounts
    },
    enabled: !!user?.id,
    refetchInterval: 60000, // Refresh every minute
  })
}

// ============================================================================
// NOTIFICATION ACTIONS
// ============================================================================

/**
 * Mark notifications as read
 */
export function useMarkAsRead() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (params: {
      notificationIds?: string[]
      category?: string
      all?: boolean
    }) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { data, error } = await supabase.rpc('mark_notifications_read', {
        p_user_id: user.id,
        p_notification_ids: params.notificationIds || null,
        p_category: params.category || null,
      })

      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications-recent'] })
      queryClient.invalidateQueries({ queryKey: ['notifications-infinite'] })
      queryClient.invalidateQueries({ queryKey: ['notification-counts'] })
    },
  })
}

/**
 * Mark single notification as read
 */
export function useMarkOneAsRead() {
  const { mutate } = useMarkAsRead()

  return useCallback((notificationId: string) => {
    mutate({ notificationIds: [notificationId] })
  }, [mutate])
}

/**
 * Mark all as read
 */
export function useMarkAllAsRead() {
  const { mutate, isPending } = useMarkAsRead()

  const markAll = useCallback(() => {
    mutate({ all: true })
  }, [mutate])

  return { markAllAsRead: markAll, isPending }
}

/**
 * Delete notification
 */
export function useDeleteNotification() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (notificationId: string) => {
      const { error } = await supabase
        .from('notifications')
        .delete()
        .eq('id', notificationId)

      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications-recent'] })
      queryClient.invalidateQueries({ queryKey: ['notifications-infinite'] })
      queryClient.invalidateQueries({ queryKey: ['notification-counts'] })
    },
  })
}

// ============================================================================
// NOTIFICATION PREFERENCES
// ============================================================================

/**
 * Get notification preferences
 */
export function useNotificationPreferences() {
  const { user } = useAuth()

  return useQuery({
    queryKey: ['notification-preferences', user?.id],
    queryFn: async () => {
      if (!user?.id) return []

      const { data, error } = await supabase
        .from('notification_preferences')
        .select('*')
        .eq('user_id', user.id)

      if (error) throw error
      return data as NotificationPreference[]
    },
    enabled: !!user?.id,
  })
}

/**
 * Update notification preference
 */
export function useUpdateNotificationPreference() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (params: {
      category: string
      emailEnabled?: boolean
      pushEnabled?: boolean
      inAppEnabled?: boolean
      frequency?: NotificationPreference['frequency']
    }) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const updates: Partial<NotificationPreference> = {}
      if (params.emailEnabled !== undefined) updates.email_enabled = params.emailEnabled
      if (params.pushEnabled !== undefined) updates.push_enabled = params.pushEnabled
      if (params.inAppEnabled !== undefined) updates.in_app_enabled = params.inAppEnabled
      if (params.frequency !== undefined) updates.frequency = params.frequency

      const { error } = await supabase
        .from('notification_preferences')
        .update(updates)
        .eq('user_id', user.id)
        .eq('category', params.category)

      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notification-preferences'] })
      toast.success('Preferences updated')
    },
  })
}

// ============================================================================
// PUSH NOTIFICATIONS
// ============================================================================

/**
 * Register push notification token
 */
export function useRegisterPushToken() {
  return useMutation({
    mutationFn: async (token: string) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { error } = await supabase
        .from('push_tokens')
        .upsert({
          user_id: user.id,
          token,
          platform: 'web',
          device_info: {
            userAgent: navigator.userAgent,
            language: navigator.language,
          },
          is_active: true,
          last_used_at: new Date().toISOString(),
        })

      if (error) throw error
    },
  })
}

/**
 * Request push notification permission
 */
export function usePushNotificationPermission() {
  const [permission, setPermission] = useState<NotificationPermission>('default')
  const registerToken = useRegisterPushToken()

  useEffect(() => {
    if ('Notification' in window) {
      setPermission(Notification.permission)
    }
  }, [])

  const requestPermission = useCallback(async () => {
    if (!('Notification' in window)) {
      toast.error('Push notifications not supported in this browser')
      return false
    }

    if (!vapidPublicKey) {
      toast.error('Push notifications are not configured for this environment')
      return false
    }

    const result = await Notification.requestPermission()
    setPermission(result)

    if (result === 'granted') {
      // Get service worker registration
      if ('serviceWorker' in navigator) {
        try {
          const registration = await navigator.serviceWorker.ready
          const subscription = await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: vapidPublicKey,
          })
          
          // Register token
          registerToken.mutate(JSON.stringify(subscription.toJSON()))
          toast.success('Push notifications enabled')
        } catch (error) {
          console.error('Push subscription failed:', error)
          toast.error('Failed to enable push notifications')
        }
      }
      return true
    }

    return false
  }, [registerToken])

  return { permission, requestPermission }
}

// ============================================================================
// HELPER HOOKS
// ============================================================================

/**
 * Hook to handle notification click
 */
export function useNotificationClick() {
  const markAsRead = useMarkOneAsRead()

  return useCallback((notification: Notification) => {
    // Mark as read
    if (!notification.is_read) {
      markAsRead(notification.id)
    }

    // Navigate if has action URL
    if (notification.action_url) {
      if (notification.action_url.startsWith('http')) {
        window.open(notification.action_url, '_blank')
      } else {
        window.location.href = notification.action_url
      }
    }
  }, [markAsRead])
}

/**
 * Get icon for notification type
 */
export function getNotificationIcon(category: Notification['category']): string {
  switch (category) {
    case 'purchase': return '🛒'
    case 'bid': return '🔨'
    case 'follow': return '👤'
    case 'mention': return '💬'
    case 'system': return '⚙️'
    case 'moderation': return '⚠️'
    case 'marketing': return '📢'
    default: return '🔔'
  }
}

/**
 * Format notification time
 */
export function formatNotificationTime(date: string): string {
  const now = new Date()
  const notifDate = new Date(date)
  const diffMs = now.getTime() - notifDate.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMins / 60)
  const diffDays = Math.floor(diffHours / 24)

  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays < 7) return `${diffDays}d ago`
  
  return notifDate.toLocaleDateString()
}
