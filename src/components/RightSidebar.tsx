// src/components/RightSidebar.tsx

import { Link } from "react-router-dom";
import { useUser } from "@/contexts/UserContext";
import { useNotifications } from "@/contexts/NotificationsContext";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Search, Plus, ChevronDown } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  MessageSquare,
  Heart,
  AtSign,
  UserPlus,
  Share,
  Clock,
  Users,
  MessageCircle,
  Send
} from 'lucide-react';

interface Activity {
  id: string;
  type: string;
  message: string;
  time: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface Chat {
  id: string;
  name: string;
  message: string;
  time: string;
  online?: boolean;
  unread?: number;
}

interface SearchResult {
  id: string;
  username: string | null;
  display_name: string | null;
  avatar_url?: string | null;
}

interface ConversationParticipant {
  user_id: string;
  profiles: {
    username: string | null;
    display_name: string | null;
  } | null;
}

export function RightSidebar() {
  const { profile } = useUser();
  const { notifications } = useNotifications();
  const { user } = useAuth();
  const [activityTimeframe, setActivityTimeframe] = useState<'24h' | '7d' | '30d'>('24h');
  const [activities, setActivities] = useState<Activity[]>([]);
  const [recentChats, setRecentChats] = useState<Chat[]>([]);
  const [loadingActivities, setLoadingActivities] = useState(false);
  const [loadingChats, setLoadingChats] = useState(false);
  const [showNewChatDialog, setShowNewChatDialog] = useState(false);
  const [chatSearchQuery, setChatSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);

  // Fetch user activities from notifications
  useEffect(() => {
    const fetchActivities = async () => {
      if (!user?.id) return;

      setLoadingActivities(true);
      try {
        // Get recent notifications and convert to activities
        const { data: recentNotifications } = await supabase
          .from('notifications')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(10);

        if (recentNotifications && recentNotifications.length > 0) {
          const activityData = recentNotifications.map(notification => {
            let icon = MessageSquare;
            let message = notification.title || notification.description || 'New notification';

            // Map notification types to icons and messages
            switch (notification.type) {
              case 'like':
                icon = Heart;
                message = 'Your post received a like';
                break;
              case 'comment':
                icon = MessageSquare;
                message = 'Someone commented on your post';
                break;
              case 'follow':
                icon = UserPlus;
                message = 'You have a new follower';
                break;
              case 'mention':
                icon = AtSign;
                message = 'You were mentioned in a post';
                break;
              case 'share':
                icon = Share;
                message = 'Your post was shared';
                break;
            }

            return {
              id: notification.id,
              type: notification.type,
              message,
              time: notification.created_at ? new Date(notification.created_at).toLocaleDateString() : 'Unknown',
              icon,
            } as Activity;
          });

          setActivities(activityData);
        } else {
          setActivities([]);
        }
      } catch (error) {
        console.error('Error fetching activities:', error);
        setActivities([]);
      } finally {
        setLoadingActivities(false);
      }
    };

    fetchActivities();
  }, [user?.id]);

  // Fetch recent chats from conversations
  useEffect(() => {
    const fetchRecentChats = async () => {
      if (!user?.id) return;

      setLoadingChats(true);
      try {
        // Get recent conversations
        const { data: conversations } = await supabase
          .from('conversations')
          .select(`
            id,
            participants:conversation_participants(
              user_id,
              profiles(username, display_name)
            ),
            last_message:messages(
              content,
              created_at,
              sender_id
            )
          `)
          .or(`participant1.eq.${user.id},participant2.eq.${user.id}`)
          .order('updated_at', { ascending: false })
          .limit(5);

        if (conversations && conversations.length > 0) {
          const chatData = conversations.map(conversation => {
            const otherParticipant = (conversation.participants as ConversationParticipant[])?.find((p) => p.user_id !== user.id);
            const lastMessage = conversation.last_message?.[0];

            return {
              id: conversation.id,
              name: otherParticipant?.profiles?.display_name || otherParticipant?.profiles?.username || 'Unknown User',
              message: lastMessage?.content || 'No messages yet',
              time: lastMessage?.created_at ? new Date(lastMessage.created_at).toLocaleDateString() : 'Never',
              online: false, // TODO: Implement online status
              unread: 0, // TODO: Implement unread count
            };
          });

          setRecentChats(chatData);
        } else {
          setRecentChats([]);
        }
      } catch (error) {
        console.error('Error fetching chats:', error);
        setRecentChats([]);
      } finally {
        setLoadingChats(false);
      }
    };

    fetchRecentChats();
  }, [user?.id]);

  // Search for users to start new conversations
  const searchUsers = async (query: string) => {
    if (!query.trim() || !user?.id) return;

    setSearching(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, username, display_name, avatar_url')
        .neq('id', user.id) // Exclude current user
        .or(`username.ilike.%${query}%,display_name.ilike.%${query}%`)
        .limit(10);

      if (error) throw error;
      setSearchResults(data || []);
    } catch (error) {
      console.error('Error searching users:', error);
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  };

  const handleSearchChange = (query: string) => {
    setChatSearchQuery(query);
    if (query.trim().length > 0) {
      searchUsers(query);
    } else {
      setSearchResults([]);
    }
  };

  const startNewConversation = async (otherUserId: string) => {
    if (!user?.id) return;

    try {
      // Check if conversation already exists between these two users
      const { data: existingParticipants } = await supabase
        .from('conversation_participants')
        .select('conversation_id')
        .in('user_id', [user.id, otherUserId]);

      // Group by conversation and check for pairs
      const conversationCounts: { [key: string]: number } = {};
      existingParticipants?.forEach(participant => {
        conversationCounts[participant.conversation_id] = (conversationCounts[participant.conversation_id] || 0) + 1;
      });

      // Find conversation with exactly 2 participants (both users)
      const existingConversationId = Object.keys(conversationCounts).find(
        convId => conversationCounts[convId] === 2
      );

      if (existingConversationId) {
        // Conversation exists, navigate to it
        console.log('Conversation already exists:', existingConversationId);
        // TODO: Navigate to conversation
      } else {
        // Create new conversation
        const { data: newConversation, error: convError } = await supabase
          .from('conversations')
          .insert({ is_group: false })
          .select()
          .single();

        if (convError) throw convError;

        // Add participants
        const { error: partError } = await supabase
          .from('conversation_participants')
          .insert([
            { conversation_id: newConversation.id, user_id: user.id },
            { conversation_id: newConversation.id, user_id: otherUserId }
          ]);

        if (partError) throw partError;

        console.log('New conversation created:', newConversation.id);
        // TODO: Navigate to new conversation
      }

      setShowNewChatDialog(false);
      setChatSearchQuery("");
      setSearchResults([]);
    } catch (error) {
      console.error('Error starting conversation:', error);
    }
  };

  return (
    <div className="hidden lg:block h-full border-l bg-background flex flex-col">
      <div className="flex flex-col h-full">

        {/* Activity Panel - Equal height (1/3) */}
        <div className="flex-1 p-4 border-b flex flex-col overflow-hidden">
          <Tabs defaultValue="activity" className="flex flex-col h-full">
              <TabsList className="grid w-full grid-cols-1 mb-2 flex-shrink-0">
                <div className="flex items-center justify-between w-full px-3">
                  <TabsTrigger value="activity" className="flex-1 text-left data-[state=active]:bg-transparent data-[state=active]:shadow-none">
                    Activity
                  </TabsTrigger>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                        <ChevronDown className="h-3 w-3" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {(['24h', '7d', '30d'] as const).map((timeframe) => (
                        <DropdownMenuItem
                          key={timeframe}
                          onClick={() => setActivityTimeframe(timeframe)}
                          className={activityTimeframe === timeframe ? "bg-accent" : ""}
                        >
                          {timeframe}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </TabsList>

              <TabsContent value="activity" className="flex-1 overflow-hidden flex flex-col">
              {/* Activity Stream with custom scrollbar - takes remaining space */}
              <div className="custom-scrollbar overflow-y-auto flex-1 space-y-3">
                {loadingActivities ? (
                  <div className="text-center text-muted-foreground py-4">
                    <Clock className="h-6 w-6 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">Loading activities...</p>
                  </div>
                ) : activities.length === 0 ? (
                  <div className="text-center text-muted-foreground py-4">
                    <MessageSquare className="h-6 w-6 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No recent activities</p>
                  </div>
                ) : (
                  activities.map((activity: Activity) => {
                    const Icon = activity.icon;
                    return (
                      <div key={activity.id} className="flex items-start gap-3 p-2 rounded-lg hover:bg-accent/50 transition-colors">
                        <div className="p-1.5 rounded-full bg-primary/10">
                          <Icon className="h-3 w-3 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm">{activity.message}</p>
                          <p className="text-xs text-muted-foreground">{activity.time}</p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Chat Panel - Equal height (1/3) */}
        <div className="flex-1 flex flex-col border-b overflow-hidden">
          <div className="flex-1 min-h-0 flex flex-col p-4">
            <Tabs defaultValue="recent" className="flex flex-col min-h-0 flex-1">
              <TabsList className="grid w-full grid-cols-3 mb-2 flex-shrink-0">
                <TabsTrigger value="recent" className="text-xs">Recent</TabsTrigger>
                <TabsTrigger value="online" className="text-xs">Online</TabsTrigger>
                <TabsTrigger value="groups" className="text-xs">Groups</TabsTrigger>
              </TabsList>

              <TabsContent value="recent" className="flex-1 overflow-y-auto custom-scrollbar space-y-2 pr-1">
                {loadingChats ? (
                  <div className="text-center text-muted-foreground py-4">
                    <MessageCircle className="h-6 w-6 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">Loading chats...</p>
                  </div>
                ) : recentChats.length === 0 ? (
                  <div className="text-center text-muted-foreground py-4">
                    <MessageCircle className="h-6 w-6 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No recent conversations</p>
                  </div>
                ) : (
                  recentChats.map((chat: Chat) => (
                    <div key={chat.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-accent/50 transition-colors cursor-pointer">
                      <div className="relative">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src="" />
                          <AvatarFallback>{chat.name[0]}</AvatarFallback>
                        </Avatar>
                        {chat.online && (
                          <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 bg-green-500 rounded-full border-2 border-background" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{chat.name}</p>
                        <p className="text-xs text-muted-foreground truncate">{chat.message}</p>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <p className="text-xs text-muted-foreground">{chat.time}</p>
                        {chat.unread && chat.unread > 0 && (
                          <Badge variant="destructive" className="h-5 w-5 p-0 flex items-center justify-center text-xs">
                            {chat.unread}
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </TabsContent>

              <TabsContent value="online" className="flex-1 overflow-y-auto custom-scrollbar pr-1">
                <div className="text-center text-muted-foreground py-8">
                  <Users className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">There are no friends online at this point</p>
                </div>
              </TabsContent>

              <TabsContent value="groups" className="flex-1 overflow-y-auto custom-scrollbar pr-1">
                <div className="text-center text-muted-foreground py-8">
                  <MessageCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">There are no group chats at this point</p>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>

        {/* New Chat Button Panel - Equal height (1/3) */}
        <div className="flex-1 flex flex-col justify-center p-4">
          <div className="w-full">
            <Dialog open={showNewChatDialog} onOpenChange={setShowNewChatDialog}>
              <DialogTrigger asChild>
                <Button variant="default" size="sm" className="w-full h-12">
                  <Plus className="h-5 w-5 mr-2" />
                  New Chat
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Start New Conversation</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="relative">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search for friends or users..."
                      value={chatSearchQuery}
                      onChange={(e) => handleSearchChange(e.target.value)}
                      className="pl-8"
                    />
                  </div>

                  <div className="max-h-60 overflow-y-auto space-y-2">
                    {searching ? (
                      <div className="text-center text-muted-foreground py-4">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto mb-2"></div>
                        <p className="text-sm">Searching...</p>
                      </div>
                    ) : searchResults.length === 0 && chatSearchQuery.trim() ? (
                      <div className="text-center text-muted-foreground py-4">
                        <Users className="h-8 w-8 mx-auto mb-2 opacity-50" />
                        <p className="text-sm">No users found</p>
                      </div>
                    ) : searchResults.length === 0 ? (
                      <div className="text-center text-muted-foreground py-4">
                        <Users className="h-8 w-8 mx-auto mb-2 opacity-50" />
                        <p className="text-sm">Start typing to search for users</p>
                      </div>
                    ) : (
                      searchResults.map((user) => (
                        <div
                          key={user.id}
                          className="flex items-center gap-3 p-2 rounded-lg hover:bg-accent cursor-pointer"
                          onClick={() => startNewConversation(user.id)}
                        >
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={user.avatar_url || undefined} />
                            <AvatarFallback>{user.display_name?.[0] || user.username?.[0]}</AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">
                              {user.display_name || user.username}
                            </p>
                            {user.username && user.display_name && (
                              <p className="text-xs text-muted-foreground truncate">@{user.username}</p>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
               </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>
    </div>
  );
}
