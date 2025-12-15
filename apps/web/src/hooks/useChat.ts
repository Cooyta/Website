import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { z } from 'zod';
import type { RealtimeChannel } from '@supabase/supabase-js';

const messageSchema = z.object({
  content: z.string()
    .trim()
    .min(1, 'Message cannot be empty')
    .max(2000, 'Message must be less than 2000 characters')
});

interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  attachments: string[];
  seen_by: string[];
  created_at: string;
}

interface Conversation {
  id: string;
  is_group: boolean;
  created_at: string;
  participants: ConversationParticipant[];
  last_message?: Message;
}

interface ConversationParticipant {
  id: string;
  conversation_id: string;
  user_id: string;
  role: string;
  created_at: string;
  profile?: {
    id: string;
    username: string;
    avatar_url?: string;
  };
}

interface ConversationWithUnread extends Conversation {
  unread_count: number;
}

interface TypingState {
  [userId: string]: boolean;
}

export const useChat = (userId?: string) => {
  const [conversations, setConversations] = useState<ConversationWithUnread[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [typingUsers, setTypingUsers] = useState<TypingState>({});
  const [presenceChannel, setPresenceChannel] = useState<RealtimeChannel | null>(null);

  // Load conversations with unread counts
  const loadConversationsWithUnread = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Get conversation IDs where user is participant
    const { data: participantData, error: partError } = await supabase
      .from('conversation_participants')
      .select('conversation_id')
      .eq('user_id', user.id);

    if (partError) {
      if (import.meta.env.DEV) {
        console.error('Error loading participants:', partError);
      }
      return;
    }

    if (!participantData || participantData.length === 0) {
      setConversations([]);
      return;
    }

    const conversationIds = participantData.map(p => p.conversation_id);

    // Load conversations with participants and last message
    const conversationsWithDetails = await Promise.all(
      conversationIds.map(async (convId) => {
        // Get conversation
        const { data: conv, error: convError } = await supabase
          .from('conversations')
          .select('*')
          .eq('id', convId)
          .single();

        if (convError || !conv) return null;

        // Get participants with profiles
        const { data: parts, error: partsError } = await supabase
          .from('conversation_participants')
          .select(`
            *,
            profile:profiles(id, username, avatar_url)
          `)
          .eq('conversation_id', convId);

        if (partsError) return null;

        // Get last message
        const { data: lastMsg, error: msgError } = await supabase
          .from('messages')
          .select('*')
          .eq('conversation_id', convId)
          .order('created_at', { ascending: false })
          .limit(1)
          .single();

        // Get unread count
        const { count: unreadCount } = await supabase
          .from('messages')
          .select('*', { count: 'exact', head: true })
          .eq('conversation_id', convId)
          .neq('sender_id', user.id)
          .not('seen_by', 'cs', `{${user.id}}`); // not contains user.id

        return {
          ...conv,
          participants: parts || [],
          last_message: msgError ? undefined : lastMsg,
          unread_count: unreadCount || 0,
        };
      })
    );

    const validConversations = conversationsWithDetails.filter(Boolean) as ConversationWithUnread[];

    // Sort by last message created_at desc
    validConversations.sort((a, b) => {
      const aTime = a.last_message?.created_at || a.created_at;
      const bTime = b.last_message?.created_at || b.created_at;
      return new Date(bTime).getTime() - new Date(aTime).getTime();
    });

    setConversations(validConversations);
  }, []);

  useEffect(() => {
    loadConversationsWithUnread();

    // Subscribe to new messages to update unread counts
    const channel = supabase
      .channel('conversations-updates')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
        },
        () => {
          loadConversationsWithUnread();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadConversationsWithUnread]);

  // Load messages and set up typing indicators for current conversation
  useEffect(() => {
    if (!currentConversationId) {
      if (presenceChannel) {
        supabase.removeChannel(presenceChannel);
        setPresenceChannel(null);
      }
      return;
    }

    const loadMessages = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', currentConversationId)
        .order('created_at', { ascending: true });

      if (error) {
        if (import.meta.env.DEV) {
          console.error('Error loading messages:', error);
        }
        return;
      }

      setMessages(data || []);

      // Mark messages as read
      await supabase.rpc('mark_messages_read', { conv_id: currentConversationId });

      // Refresh unread counts
      loadConversationsWithUnread();
    };

    loadMessages();

    // Subscribe to new messages
    const messagesChannel = supabase
      .channel(`messages:${currentConversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${currentConversationId}`,
        },
        (payload) => {
          setMessages((prev) => [...prev, payload.new as Message]);
          // Refresh conversations to update last message and unread
          loadConversationsWithUnread();
        }
      )
      .subscribe();

    // Set up typing indicators using presence
    const presence = supabase.channel(`presence:${currentConversationId}`)
      .on('presence', { event: 'sync' }, () => {
        const state = presence.presenceState();
        const typing: TypingState = {};
        
        Object.keys(state).forEach((key) => {
          const presences = state[key];
          if (presences && presences.length > 0) {
            const presenceData = presences[0] as { user_id: string; typing: boolean };
            if (presenceData.user_id && typeof presenceData.typing === 'boolean') {
              typing[presenceData.user_id] = presenceData.typing;
            }
          }
        });
        
        setTypingUsers(typing);
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          const { data: { user } } = await supabase.auth.getUser();
          if (user) {
            await presence.track({
              user_id: user.id,
              typing: false,
            });
          }
        }
      });

    setPresenceChannel(presence);

    return () => {
      supabase.removeChannel(messagesChannel);
      if (presence) {
        supabase.removeChannel(presence);
      }
    };
  }, [currentConversationId, loadConversationsWithUnread, presenceChannel]);

  const createOrGetConversation = async (otherUserId: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      toast.error('Please log in to chat');
      return null;
    }

    setLoading(true);

    // Check if conversation exists (1-on-1, not group)
    const { data: existingParts } = await supabase
      .from('conversation_participants')
      .select('conversation_id')
      .in('user_id', [user.id, otherUserId]);

    if (existingParts) {
      const convCounts: Record<string, number> = {};
      existingParts.forEach(p => {
        convCounts[p.conversation_id] = (convCounts[p.conversation_id] || 0) + 1;
      });

      const possibleConvIds = Object.keys(convCounts).filter(id => convCounts[id] === 2);

      if (possibleConvIds.length > 0) {
        // Check if it's not group
        const { data: conv } = await supabase
          .from('conversations')
          .select('id')
          .eq('id', possibleConvIds[0])
          .eq('is_group', false)
          .single();

        if (conv) {
          setCurrentConversationId(conv.id);
          setLoading(false);
          return conv.id;
        }
      }
    }

    // Create new conversation
    const { data, error } = await supabase.rpc('create_conversation', {
      participant_ids: [user.id, otherUserId],
      is_group_param: false
    });

    setLoading(false);

    if (error) {
      if (import.meta.env.DEV) {
        console.error('Error creating conversation:', error);
      }
      toast.error('Failed to start conversation');
      return null;
    }

    setCurrentConversationId(data);
    // Reload conversations
    loadConversationsWithUnread();
    return data;
  };

  const sendMessage = async (content: string, attachments: string[] = []) => {
    if (!currentConversationId) return;

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      toast.error('Please log in to send messages');
      return;
    }

    // Validate message content
    const validation = messageSchema.safeParse({ content });
    if (!validation.success) {
      toast.error(validation.error.errors[0].message);
      return;
    }

    // Stop typing indicator
    if (presenceChannel) {
      await presenceChannel.track({
        user_id: user.id,
        typing: false,
      });
    }

    const { error } = await supabase.rpc('send_message', {
      conv_id: currentConversationId,
      msg_content: validation.data.content,
      msg_attachments: attachments
    });

    if (error) {
      if (import.meta.env.DEV) {
        console.error('Error sending message:', error);
      }
      toast.error('Failed to send message');
    }
  };

  const setTyping = async (isTyping: boolean) => {
    if (!presenceChannel || !currentConversationId) return;

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    await presenceChannel.track({
      user_id: user.id,
      typing: isTyping,
    });
  };

  const isOtherUserTyping = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;
    
    return Object.keys(typingUsers).some(
      (userId) => userId !== user.id && typingUsers[userId]
    );
  };



  return {
    conversations,
    messages,
    currentConversationId,
    loading,
    createOrGetConversation,
    sendMessage,
    setCurrentConversationId,
    setTyping,
    isOtherUserTyping,
    typingUsers,
  };
};
