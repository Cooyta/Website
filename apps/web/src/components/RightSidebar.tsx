import { Flame } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { mockFeedData } from '@/data/mockData';
import { formatDistanceToNow } from 'date-fns';

const mockOnlineFriends = [
  { id: '1', name: "Alice", avatar: "https://api.dicebear.com/7.x/lorelei/svg?seed=Alice" },
  { id: '3', name: "Charlie", avatar: "https://api.dicebear.com/7.x/lorelei/svg?seed=Charlie" },
  { id: '6', name: "Frank", avatar: "https://api.dicebear.com/7.x/lorelei/svg?seed=Frank" },
];

interface ChatListItem {
  id: string;
  name: string;
  avatar: string;
  lastMessage?: string;
  unreadCount: number;
  lastMessageTime?: Date;
  userId: string;
}

export function RightSidebar() {
  const isCollapsed = false;



  return (
    <div className="w-full h-full flex flex-col">
      <div className="p-0 flex flex-col h-full overflow-hidden">
        {/* Recent Activity */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="p-4 border-b flex-shrink-0 bg-sidebar">
            <div className="flex items-center gap-2 mb-3">
              <Flame className="h-4 w-4 text-primary" />
              <h3 className="font-semibold text-sm">Recent Activity</h3>
            </div>
          </div>
          <ScrollArea className="flex-1">
            <div className="p-4 space-y-3">
              {mockFeedData.slice(0, 10).map((item) => (
                <Card key={item.id} className="p-3 hover:bg-muted/50 transition-colors">
                  <div className="flex gap-3">
                     <Avatar className="h-10 w-10 flex-shrink-0">
                       <AvatarImage src={item.userAvatar} alt={item.userName} />
                       <AvatarFallback>{item.userName[0]}</AvatarFallback>
                     </Avatar>
                     <div className="flex-1 min-w-0">
                       <p className="text-sm">
                         <span className="font-semibold">{item.userName}</span>{' '}
                         <span className="text-muted-foreground">{item.action}</span>
                       </p>
                       <p className="text-xs text-muted-foreground mt-1">
                         {item.time}
                       </p>
                     </div>
                  </div>
                </Card>
              ))}
            </div>
          </ScrollArea>
        </div>
        </div>
      </div>
  );
}
