// src/components/RightSidebar.tsx

import { Link } from "react-router-dom";
import { useUser } from "@/contexts/UserContext";
import { useNotifications } from "@/contexts/NotificationsContext";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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

export function RightSidebar() {
  const { profile } = useUser();
  const { notifications } = useNotifications();
  const [activityTimeframe, setActivityTimeframe] = useState<'24h' | '7d' | '30d'>('24h');

  // Mock activity data - in production, this would come from user activity tracking
  const mockActivities = [
    { id: 1, type: 'comment', message: 'You commented on a post', time: '2h ago', icon: MessageSquare },
    { id: 2, type: 'like', message: 'Your post got 5 likes', time: '4h ago', icon: Heart },
    { id: 3, type: 'mention', message: '@username mentioned you', time: '6h ago', icon: AtSign },
    { id: 4, type: 'follow', message: '3 new followers', time: '8h ago', icon: UserPlus },
    { id: 5, type: 'share', message: 'Your post was shared', time: '12h ago', icon: Share },
  ];

  // Mock chat data
  const mockChats = [
    { id: 1, name: 'John Doe', message: 'Hey, about that product...', time: '5m ago', online: true },
    { id: 2, name: 'Artisan Group', message: 'New order received!', time: '1h ago', unread: 2 },
    { id: 3, name: 'Sarah Smith', message: 'Thanks for the review!', time: '2h ago', online: false },
  ];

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
                {mockActivities.map((activity) => {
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
                })}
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
                {mockChats.map((chat) => (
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
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium truncate">{chat.name}</p>
                      <p className="text-xs text-muted-foreground">{chat.time}</p>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-muted-foreground truncate">{chat.message}</p>
                      {chat.unread && (
                        <Badge variant="destructive" className="h-4 w-4 p-0 flex items-center justify-center text-xs">
                          {chat.unread}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
                ))}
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
