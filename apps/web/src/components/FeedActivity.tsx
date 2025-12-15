import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Card } from '@/components/ui/card';
import { UserHoverCard } from '@/components/UserHoverCard';
import { expandedSellers } from '@/data/expandedMockData';

interface FeedActivityProps {
  activity: {
    id: number;
    type: string;
    userName: string;
    userAvatar: string;
    action: string;
    time: string;
  };
}

export const FeedActivity = ({ activity }: FeedActivityProps) => {
  // Find the seller ID based on username/name
  const seller = expandedSellers.find(s => 
    s.name === activity.userName || s.username === activity.userName
  );
  const userId = seller?.id || 1;

  return (
    <Card className="p-4 animate-fade-in">
      <div className="flex items-start gap-3">
        <UserHoverCard userId={userId}>
          <Avatar className="h-10 w-10 cursor-pointer hover:opacity-80 transition-opacity">
            <AvatarImage src={activity.userAvatar} alt={activity.userName} />
            <AvatarFallback>{activity.userName[0]}</AvatarFallback>
          </Avatar>
        </UserHoverCard>
        <div className="flex-1">
          <p className="text-sm">
            <UserHoverCard userId={userId}>
              <span className="font-semibold cursor-pointer hover:underline">{activity.userName}</span>
            </UserHoverCard>{' '}
            {activity.action}
          </p>
          <p className="text-xs text-muted-foreground mt-1">{activity.time}</p>
        </div>
      </div>
    </Card>
  );
};
