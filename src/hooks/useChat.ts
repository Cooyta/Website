// src/hooks/useChat.ts
// Reliable chat hooks with delivery confirmation, typing indicators, and offline support

import { useEffect, useState, useCallback, useRef } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/integrations/supabase/client'
import { useAuth } from '@/contexts/AuthContext'
import { toast } from 'sonner'
import { analytics } from '@/lib/analytics'

// ============================================================================
// TYPES
// ============================================================================

interface Conversation {
  conversation_id: string
  other_user_id: string
  other_user_name: string
  other_user_avatar: string
  last_message: string
  last_message_time: string
  unread_count: number
  is_online: boolean
}

interface Message {
  id: string
  conversation_id: string
  sender_id: string
  content: string
  delivery_status: 'pending' | 'sent' | 'delivered' | 'read' | 'failed'
  delivered_at: string | null
  read_at: string | null
  created_at: string
  client_id?: string
  attachments?: MessageAttachment[]
}

interface MessageAttachment {
  id: string
  message_id: string
  file_type: 'image' | 'file' | 'voice'
  file_url: string
  file_name: string
  thumbnail_url?: string
}

interface TypingUser {
  user_id: string
  username: string
  started_at: string
}

// ============================================================================
// MESSAGE QUEUE (OFFLINE SUPPORT)
// ============================================================================

interface QueuedMessage {
  clientId: string
  conversationId: string
  content: string
  timestamp: number
  retries: number
}

const messageQueue: QueuedMessage[] = []
let isProcessingQueue = false

function loadQueueFromStorage(): QueuedMessage[] {
  try {
    const stored = localStorage.getItem('chat_message_queue')
    if (stored) {
      return JSON.parse(stored)
    }
  } catch {
    // Ignore
  }
  return []
}

function saveQueueToStorage(queue: QueuedMessage[]) {
  try {
    localStorage.setItem('chat_message_queue', JSON.stringify(queue))
  } catch {
    // Storage full
  }
}

// ============================================================================
// CONVERSATION HOOKS
// ============================================================================

/**
 * Get all conversations for current user
 */
export function useConversations() {
  const { user } = useAuth()

  return useQuery({
    queryKey: ['conversations', user?.id],
    queryFn: async () => {
      if (!user?.id) return []

      const { data, error } = await supabase.rpc('get_conversations_for_user', {
        p_user_id: user.id,
      })

      if (error) throw error
      return (data || []) as Conversation[]
    },
    enabled: !!user?.id,
    refetchInterval: 30000, // Refresh every 30 seconds
  })
}

/**
 * Get or create conversation with another user
 */
export function useStartConversation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (otherUserId: string) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      // Check for existing conversation
      const { data: existing } = await supabase
        .from('conversation_participants')
        .select('conversation_id')
        .eq('user_id', user.id)

      if (existing && existing.length > 0) {
        const conversationIds = existing.map(e => e.conversation_id)
        
        const { data: otherParticipant } = await supabase
          .from('conversation_participants')
          .select('conversation_id')
          .eq('user_id', otherUserId)
          .in('conversation_id', conversationIds)
          .limit(1)
          .single()

        if (otherParticipant) {
          return otherParticipant.conversation_id
        }
      }

      // Create new conversation
      const { data: conversation, error: convError } = await supabase
        .from('conversations')
        .insert({})
        .select()
        .single()

      if (convError) throw convError

      // Add participants
      const { error: partError } = await supabase
        .from('conversation_participants')
        .insert([
          { conversation_id: conversation.id, user_id: user.id },
          { conversation_id: conversation.id, user_id: otherUserId },
        ])

      if (partError) throw partError

      analytics.track('chat', 'start_conversation', {})

      return conversation.id
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['conversations'] })
    },
  })
}

/**
 * Get total unread message count
 */
export function useUnreadCount() {
  const { user } = useAuth()

  return useQuery({
    queryKey: ['unread-count', user?.id],
    queryFn: async () => {
      if (!user?.id) return 0

      const { data, error } = await supabase
        .from('conversation_participants')
        .select('unread_count')
        .eq('user_id', user.id)

      if (error) throw error
      return data.reduce((sum, p) => sum + (p.unread_count || 0), 0)
    },
    enabled: !!user?.id,
    refetchInterval: 30000,
  })
}

// ============================================================================
// MESSAGE HOOKS
// ============================================================================

/**
 * Get messages for a conversation with real-time updates
 */
export function useMessages(conversationId: string | undefined) {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  // Fetch messages
  const query = useQuery({
    queryKey: ['messages', conversationId],
    queryFn: async () => {
      if (!conversationId) return []

      const { data, error } = await supabase
        .from('messages')
        .select('*, attachments:message_attachments(*)')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true })
        .limit(100)

      if (error) throw error
      return data as Message[]
    },
    enabled: !!conversationId && !!user?.id,
  })

  // Subscribe to real-time updates
  useEffect(() => {
    if (!conversationId || !user?.id) return

    const channel = supabase
      .channel(`messages:${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          queryClient.setQueryData<Message[]>(
            ['messages', conversationId],
            (old = []) => {
              // Prevent duplicates
              if (old.some(m => m.id === payload.new.id)) return old
              return [...old, payload.new as Message]
            }
          )
          
          // Invalidate unread count
          if (payload.new.sender_id !== user.id) {
            queryClient.invalidateQueries({ queryKey: ['unread-count'] })
            queryClient.invalidateQueries({ queryKey: ['conversations'] })
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          queryClient.setQueryData<Message[]>(
            ['messages', conversationId],
            (old = []) => old.map(m => 
              m.id === payload.new.id ? { ...m, ...payload.new } : m
            )
          )
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [conversationId, user?.id, queryClient])

  return query
}

/**
 * Send a message with retry logic
 */
export function useSendMessage() {
  const queryClient = useQueryClient()
  const [pendingMessages, setPendingMessages] = useState<Map<string, QueuedMessage>>(new Map())

  return useMutation({
    mutationFn: async (params: {
      conversationId: string
      content: string
      attachments?: File[]
    }) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      // Check rate limit
      const { data: allowed } = await supabase.rpc('check_chat_rate_limit', {
        p_user_id: user.id,
        p_conversation_id: params.conversationId,
        p_max_messages: 30,
        p_window_seconds: 60,
      })

      if (allowed === false) {
        throw new Error('Rate limited. Please slow down.')
      }

      // Generate client ID for deduplication
      const clientId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

      // Optimistically add to UI
      const optimisticMessage: Message = {
        id: clientId,
        conversation_id: params.conversationId,
        sender_id: user.id,
        content: params.content,
        delivery_status: 'pending',
        delivered_at: null,
        read_at: null,
        created_at: new Date().toISOString(),
        client_id: clientId,
      }

      queryClient.setQueryData<Message[]>(
        ['messages', params.conversationId],
        (old = []) => [...old, optimisticMessage]
      )

      // Send message
      const { data, error } = await supabase
        .from('messages')
        .insert({
          conversation_id: params.conversationId,
          sender_id: user.id,
          content: params.content,
          client_id: clientId,
          delivery_status: 'sent',
        })
        .select()
        .single()

      if (error) {
        // Mark as failed
        queryClient.setQueryData<Message[]>(
          ['messages', params.conversationId],
          (old = []) => old.map(m => 
            m.client_id === clientId 
              ? { ...m, delivery_status: 'failed' as const }
              : m
          )
        )
        throw error
      }

      // Update with real ID
      queryClient.setQueryData<Message[]>(
        ['messages', params.conversationId],
        (old = []) => old.map(m => 
          m.client_id === clientId ? { ...m, ...data, delivery_status: 'sent' } : m
        )
      )

      analytics.trackMessageSent({
        conversation_id: params.conversationId,
        message_type: 'text',
      })

      return data
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['conversations'] })
    },
    onError: (error, variables) => {
      // Queue for retry if offline
      if (!navigator.onLine) {
        const queuedMessage: QueuedMessage = {
          clientId: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          conversationId: variables.conversationId,
          content: variables.content,
          timestamp: Date.now(),
          retries: 0,
        }
        messageQueue.push(queuedMessage)
        saveQueueToStorage(messageQueue)
        toast.info('Message queued. Will send when back online.')
      } else {
        toast.error('Failed to send message')
      }
    },
  })
}

/**
 * Retry failed message
 */
export function useRetryMessage() {
  const sendMessage = useSendMessage()

  return useCallback((message: Message) => {
    sendMessage.mutate({
      conversationId: message.conversation_id,
      content: message.content,
    })
  }, [sendMessage])
}

/**
 * Mark messages as read
 */
export function useMarkAsRead() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (conversationId: string) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { data, error } = await supabase.rpc('mark_messages_read', {
        p_user_id: user.id,
        p_conversation_id: conversationId,
      })

      if (error) throw error
      return data
    },
    onSuccess: (_, conversationId) => {
      queryClient.invalidateQueries({ queryKey: ['messages', conversationId] })
      queryClient.invalidateQueries({ queryKey: ['unread-count'] })
      queryClient.invalidateQueries({ queryKey: ['conversations'] })
    },
  })
}

// ============================================================================
// TYPING INDICATORS
// ============================================================================

/**
 * Hook to manage typing indicators
 */
export function useTypingIndicator(conversationId: string | undefined) {
  const { user } = useAuth()
  const [typingUsers, setTypingUsers] = useState<TypingUser[]>([])
  const typingTimeoutRef = useRef<NodeJS.Timeout>()
  const lastTypingRef = useRef<number>(0)

  // Send typing indicator
  const sendTyping = useCallback(async () => {
    if (!conversationId || !user?.id) return

    // Debounce - only send every 3 seconds
    const now = Date.now()
    if (now - lastTypingRef.current < 3000) return
    lastTypingRef.current = now

    await supabase
      .from('typing_indicators')
      .upsert({
        conversation_id: conversationId,
        user_id: user.id,
        started_at: new Date().toISOString(),
        expires_at: new Date(Date.now() + 5000).toISOString(),
      })
  }, [conversationId, user?.id])

  // Stop typing
  const stopTyping = useCallback(async () => {
    if (!conversationId || !user?.id) return

    await supabase
      .from('typing_indicators')
      .delete()
      .eq('conversation_id', conversationId)
      .eq('user_id', user.id)
  }, [conversationId, user?.id])

  // Subscribe to typing indicators
  useEffect(() => {
    if (!conversationId || !user?.id) return

    const channel = supabase
      .channel(`typing:${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'typing_indicators',
          filter: `conversation_id=eq.${conversationId}`,
        },
        async () => {
          // Fetch current typing users
          const { data } = await supabase
            .from('typing_indicators')
            .select('user_id, started_at, profiles(username)')
            .eq('conversation_id', conversationId)
            .neq('user_id', user.id)
            .gt('expires_at', new Date().toISOString())

          setTypingUsers(
            (data || []).map(t => ({
              user_id: t.user_id,
              username: (t.profiles as { username?: string })?.username || 'Someone',
              started_at: t.started_at,
            }))
          )
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [conversationId, user?.id])

  // Handle input typing
  const handleTyping = useCallback(() => {
    sendTyping()

    // Clear previous timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current)
    }

    // Stop typing after 5 seconds of no input
    typingTimeoutRef.current = setTimeout(() => {
      stopTyping()
    }, 5000)
  }, [sendTyping, stopTyping])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current)
      }
      stopTyping()
    }
  }, [stopTyping])

  return {
    typingUsers,
    handleTyping,
    stopTyping,
  }
}

// ============================================================================
// ONLINE STATUS
// ============================================================================

/**
 * Update user's online status
 */
export function useOnlineStatus() {
  const { user } = useAuth()

  useEffect(() => {
    if (!user?.id) return

    const updateOnline = async (isOnline: boolean) => {
      await supabase
        .from('profiles')
        .update({ 
          is_online: isOnline,
          last_seen: new Date().toISOString(),
        })
        .eq('id', user.id)
    }

    // Set online on mount
    updateOnline(true)

    // Handle visibility changes
    const handleVisibility = () => {
      updateOnline(!document.hidden)
    }
    document.addEventListener('visibilitychange', handleVisibility)

    // Handle online/offline events
    const handleOnline = () => updateOnline(true)
    const handleOffline = () => updateOnline(false)
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    // Set offline on unmount/page close
    const handleBeforeUnload = () => {
      updateOnline(false)
    }
    window.addEventListener('beforeunload', handleBeforeUnload)

    return () => {
      updateOnline(false)
      document.removeEventListener('visibilitychange', handleVisibility)
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
      window.removeEventListener('beforeunload', handleBeforeUnload)
    }
  }, [user?.id])
}

// ============================================================================
// OFFLINE QUEUE PROCESSING
// ============================================================================

/**
 * Process queued messages when back online
 */
export function useMessageQueueProcessor() {
  const sendMessageMutation = useSendMessage()

  useEffect(() => {
    const processQueue = async () => {
      if (isProcessingQueue || messageQueue.length === 0) return
      isProcessingQueue = true

      const queue = [...messageQueue]
      messageQueue.length = 0

      for (const msg of queue) {
        try {
          await sendMessageMutation.mutateAsync({
            conversationId: msg.conversationId,
            content: msg.content,
          })
        } catch {
          // Re-queue if failed
          if (msg.retries < 3) {
            messageQueue.push({ ...msg, retries: msg.retries + 1 })
          }
        }
      }

      saveQueueToStorage(messageQueue)
      isProcessingQueue = false
    }

    // Process on online
    window.addEventListener('online', processQueue)

    // Load queue on mount
    const stored = loadQueueFromStorage()
    messageQueue.push(...stored)
    if (navigator.onLine && stored.length > 0) {
      processQueue()
    }

    return () => {
      window.removeEventListener('online', processQueue)
    }
  }, [sendMessageMutation])
}

// ============================================================================
// COMBINED CHAT HOOK (Backward Compatibility)
// ============================================================================

/**
 * Combined useChat hook for backward compatibility with Messages page
 */
export function useChat() {
  const { user } = useAuth()
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null)
  
  // Fetch conversations
  const { data: conversationsData = [], isLoading: loadingConversations } = useConversations()
  
  // Fetch messages for current conversation
  const { data: messagesData = [], isLoading: loadingMessages } = useMessages(currentConversationId || undefined)
  
  // Start conversation mutation
  const startConversationMutation = useStartConversation()
  
  // Send message mutation
  const sendMessageMutation = useSendMessage()
  
  // Mark as read
  const markAsReadMutation = useMarkAsRead()
  
  // Auto-mark as read when viewing conversation
  useEffect(() => {
    if (currentConversationId && user?.id) {
      markAsReadMutation.mutate(currentConversationId)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentConversationId, user?.id])
  
  // Format conversations for the Messages page
  const conversations = conversationsData.map(conv => ({
    id: conv.conversation_id,
    participant: {
      id: conv.other_user_id,
      username: conv.other_user_name,
      avatar_url: conv.other_user_avatar,
      is_online: conv.is_online,
    },
    last_message: conv.last_message,
    last_message_time: conv.last_message_time,
    unread_count: conv.unread_count,
  }))
  
  // Format messages for the Messages page
  const messages = messagesData.map(msg => ({
    id: msg.id,
    content: msg.content,
    sender_id: msg.sender_id,
    created_at: msg.created_at,
    is_read: msg.delivery_status === 'read',
  }))
  
  // Create or get conversation
  const createOrGetConversation = async (userId: string) => {
    const conversationId = await startConversationMutation.mutateAsync(userId)
    setCurrentConversationId(conversationId)
    return conversationId
  }
  
  // Send message
  const sendMessage = async (content: string) => {
    if (!currentConversationId) return
    
    await sendMessageMutation.mutateAsync({
      conversationId: currentConversationId,
      content,
    })
  }
  
  return {
    conversations,
    messages,
    currentConversationId,
    loading: loadingConversations || loadingMessages,
    createOrGetConversation,
    sendMessage,
    setCurrentConversationId,
  }
}
