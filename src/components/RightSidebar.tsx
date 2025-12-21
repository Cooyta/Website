// src/components/RightSidebar.tsx

import { Link } from "react-router-dom";
import { useUser } from "@/contexts/UserContext";
import { useNotifications } from "@/contexts/NotificationsContext";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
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
  icon: any;
}

interface Chat {
  id: string;
  name: string;
  message: string;
  time: string;
  online?: boolean;
  unread?: number;
}

export function RightSidebar() {
  const { profile } = useUser();
  const { notifications } = useNotifications();
  const { user } = useAuth();
  const [activityTimeframe, setActivityTimeframe] = useState<'24h' | '7d' | '30d'>('24h');
  const [activities, setActivities] = useState<Activity[]>([]);
  const [recentChats, setRecentChats] = useState<Chat[]>([]);
  const [loadingActivities, setLoadingActivities] = useState(true);
  const [loadingChats, setLoadingChats] = useState(true);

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
            const otherParticipant = conversation.participants?.find((p: any) => p.user_id !== user.id);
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

  return (
    <div className="hidden lg:block w-80 h-full border-l bg-background flex flex-col">
      <div className="flex flex-col h-full">

        {/* Top Panel (Activity Stream) - Fixed height with scrollbar */}
        <div className="h-[calc(50vh-32px)] p-4 border-b flex flex-col overflow-hidden">
          <Tabs defaultValue="activity" className="flex flex-col h-full">
            <TabsList className="grid w-full grid-cols-2 mb-2 flex-shrink-0">
              <TabsTrigger value="activity">Activity</TabsTrigger>
              <TabsTrigger value="mentions">Mentions</TabsTrigger>
            </TabsList>

            <TabsContent value="activity" className="h-full overflow-hidden flex flex-col">
              {/* Time Filters */}
              <div className="flex gap-2 mb-2 flex-shrink-0">
                {(['24h', '7d', '30d'] as const).map((timeframe) => (
                  <Button
                    key={timeframe}
                    variant={activityTimeframe === timeframe ? "default" : "outline"}
                    size="sm"
                    onClick={() => setActivityTimeframe(timeframe)}
                  >
                    {timeframe}
                  </Button>
                ))}
              </div>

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
                    <p className="text-sm">No recent activity</p>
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

            <TabsContent value="mentions" className="space-y-4">
              <div className="text-center text-muted-foreground py-8">
                <AtSign className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No mentions yet</p>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Bottom Panel (Chat Interface) - Fixed height with scrollbar */}
        <div className="h-[calc(50vh-32px)] p-4 flex flex-col overflow-hidden">
          <Tabs defaultValue="recent" className="flex flex-col h-full">
            <TabsList className="grid w-full grid-cols-3 mb-2 flex-shrink-0">
              <TabsTrigger value="recent" className="text-xs">Recent</TabsTrigger>
              <TabsTrigger value="online" className="text-xs">Online</TabsTrigger>
              <TabsTrigger value="groups" className="text-xs">Groups</TabsTrigger>
            </TabsList>

            <TabsContent value="recent" className="h-full overflow-hidden flex flex-col">
              <div className="custom-scrollbar overflow-y-auto flex-1 space-y-2">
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
              </div>
            </TabsContent>

            <TabsContent value="online" className="h-full overflow-hidden flex flex-col">
              <div className="custom-scrollbar overflow-y-auto flex-1">
                <div className="text-center text-muted-foreground py-8">
                  <Users className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">3 friends online</p>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="groups" className="h-full overflow-hidden flex flex-col">
              <div className="custom-scrollbar overflow-y-auto flex-1">
                <div className="text-center text-muted-foreground py-8">
                  <MessageCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">Join group chats</p>
                </div>
              </div>
            </TabsContent>
          </Tabs>

          {/* Quick Message Button */}
          <Button className="w-8 h-8 p-0 mt-2" size="sm">
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
