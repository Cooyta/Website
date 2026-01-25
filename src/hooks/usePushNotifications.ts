// src/hooks/usePushNotifications.ts
// Hook for managing push notifications

import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { useAuth } from '@/contexts/AuthContext'
import { toast } from 'sonner'

interface PushNotificationState {
  isSupported: boolean
  permission: NotificationPermission | 'unsupported'
  subscription: PushSubscription | null
  loading: boolean
}

export function usePushNotifications() {
  const { user } = useAuth()
  const [state, setState] = useState<PushNotificationState>({
    isSupported: false,
    permission: 'unsupported',
    subscription: null,
    loading: true,
  })

  // Check if push is supported
  useEffect(() => {
    const isSupported = 
      'serviceWorker' in navigator && 
      'PushManager' in window &&
      'Notification' in window

    if (!isSupported) {
      setState(prev => ({ ...prev, isSupported: false, loading: false }))
      return
    }

    setState(prev => ({ 
      ...prev, 
      isSupported: true,
      permission: Notification.permission,
    }))

    // Check existing subscription
    navigator.serviceWorker.ready.then(async (registration) => {
      try {
        const subscription = await registration.pushManager.getSubscription()
        setState(prev => ({ 
          ...prev, 
          subscription, 
          loading: false 
        }))
      } catch (error) {
        console.error('Error getting push subscription:', error)
        setState(prev => ({ ...prev, loading: false }))
      }
    }).catch(() => {
      setState(prev => ({ ...prev, loading: false }))
    })
  }, [])

  // Request permission and subscribe
  const subscribe = useCallback(async () => {
    if (!state.isSupported) {
      toast.error('Push notifications are not supported in your browser')
      return false
    }

    try {
      setState(prev => ({ ...prev, loading: true }))

      // Request permission
      const permission = await Notification.requestPermission()
      setState(prev => ({ ...prev, permission }))

      if (permission !== 'granted') {
        toast.error('Notification permission denied')
        setState(prev => ({ ...prev, loading: false }))
        return false
      }

      // Get service worker registration
      const registration = await navigator.serviceWorker.ready

      // Subscribe to push
      // Note: In production, get VAPID public key from server
      const vapidPublicKey = import.meta.env.VITE_VAPID_PUBLIC_KEY
      
      if (!vapidPublicKey) {
        console.warn('VAPID public key not configured, using mock subscription')
        // Create mock subscription for development
        const mockSubscription = {
          endpoint: 'https://mock-push-endpoint.example.com/' + crypto.randomUUID(),
          keys: { p256dh: 'mock', auth: 'mock' }
        }
        
        // Save to database
        if (user) {
          await savePushSubscription(mockSubscription)
        }
        
        toast.success('Push notifications enabled!')
        setState(prev => ({ ...prev, loading: false }))
        return true
      }

      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
      })

      setState(prev => ({ ...prev, subscription }))

      // Save subscription to server
      if (user) {
        await savePushSubscription(subscription.toJSON())
      }

      toast.success('Push notifications enabled!')
      return true
    } catch (error) {
      console.error('Push subscription error:', error)
      toast.error('Failed to enable push notifications')
      return false
    } finally {
      setState(prev => ({ ...prev, loading: false }))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.isSupported, user])

  // Unsubscribe
  const unsubscribe = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, loading: true }))

      if (state.subscription) {
        await state.subscription.unsubscribe()
      }

      // Remove from database
      if (user) {
        await removePushSubscription()
      }

      setState(prev => ({ 
        ...prev, 
        subscription: null, 
        loading: false 
      }))

      toast.success('Push notifications disabled')
      return true
    } catch (error) {
      console.error('Push unsubscribe error:', error)
      toast.error('Failed to disable push notifications')
      setState(prev => ({ ...prev, loading: false }))
      return false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.subscription, user])

  // Save subscription to database
  const savePushSubscription = async (subscription: PushSubscriptionJSON | { endpoint: string; keys: { p256dh: string; auth: string } }) => {
    if (!user) return

    const { error } = await supabase
      .from('push_subscriptions')
      .upsert({
        user_id: user.id,
        endpoint: subscription.endpoint,
        p256dh: typeof subscription.keys === 'object' ? subscription.keys.p256dh : null,
        auth: typeof subscription.keys === 'object' ? subscription.keys.auth : null,
        user_agent: navigator.userAgent,
        created_at: new Date().toISOString(),
      }, {
        onConflict: 'user_id,endpoint'
      })

    if (error) {
      console.error('Error saving push subscription:', error)
    }
  }

  // Remove subscription from database
  const removePushSubscription = async () => {
    if (!user) return

    const { error } = await supabase
      .from('push_subscriptions')
      .delete()
      .eq('user_id', user.id)

    if (error) {
      console.error('Error removing push subscription:', error)
    }
  }

  // Send local notification (for testing)
  const sendLocalNotification = useCallback((title: string, options?: NotificationOptions) => {
    if (state.permission !== 'granted') {
      toast.error('Notification permission not granted')
      return
    }

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready.then((registration) => {
        registration.showNotification(title, {
          icon: '/icon-192.png',
          badge: '/favicon.ico',
          ...options,
        })
      })
    } else {
      new Notification(title, options)
    }
  }, [state.permission])

  return {
    ...state,
    subscribe,
    unsubscribe,
    sendLocalNotification,
    isSubscribed: !!state.subscription,
  }
}

// Helper to convert VAPID key
function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding)
    .replace(/-/g, '+')
    .replace(/_/g, '/')

  const rawData = window.atob(base64)
  const outputArray = new Uint8Array(rawData.length)

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i)
  }
  return outputArray
}

// Notification preferences management
export function useNotificationPreferences() {
  const { user } = useAuth()
  const [preferences, setPreferences] = useState({
    auctions: true,
    orders: true,
    messages: true,
    priceDrops: true,
    follows: true,
    moderation: true,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      setLoading(false)
      return
    }

    loadPreferences()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user])

  const loadPreferences = async () => {
    if (!user) return

    const { data, error } = await supabase
      .from('notification_preferences')
      .select('notification_type, push_enabled')
      .eq('user_id', user.id)

    if (!error && data) {
      const prefs = { ...preferences }
      data.forEach((pref) => {
        const key = pref.notification_type as keyof typeof preferences
        if (key in prefs) {
          prefs[key] = pref.push_enabled
        }
      })
      setPreferences(prefs)
    }
    setLoading(false)
  }

  const updatePreference = async (type: keyof typeof preferences, enabled: boolean) => {
    if (!user) return

    setPreferences(prev => ({ ...prev, [type]: enabled }))

    const { error } = await supabase
      .from('notification_preferences')
      .upsert({
        user_id: user.id,
        notification_type: type,
        push_enabled: enabled,
        in_app_enabled: true,
        email_enabled: enabled,
      }, {
        onConflict: 'user_id,notification_type'
      })

    if (error) {
      console.error('Error updating notification preference:', error)
      // Revert on error
      setPreferences(prev => ({ ...prev, [type]: !enabled }))
    }
  }

  return {
    preferences,
    loading,
    updatePreference,
    refresh: loadPreferences,
  }
}
