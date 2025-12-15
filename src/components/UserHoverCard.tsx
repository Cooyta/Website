import { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageCircle, MapPin, Star, Calendar, UserPlus, UserCheck } from 'lucide-react';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useUser } from '@/contexts/UserContext';
import { getProfileUrl } from '@/lib/utils';

interface UserData {
  id: string;
  name: string;
  username: string;
  avatar: string;
  rating: number;
  followers: number;
  verified: boolean;
  badges: string[];
  bio: string;
  joinedDate: string;
  totalSales: number;
  responseTime: string;
  location: string;
  distance: number;
  sellerType: string;
}

interface UserHoverCardProps {
  userId: string;
  userData?: UserData;
  children: ReactNode;
  onChatClick?: () => void;
}

export const UserHoverCard = ({ userId, userData, children, onChatClick }: UserHoverCardProps) => {
  const navigate = useNavigate();
  const { isFollowing, toggleFollow } = useUser();

  const user = userData;

  if (!user) return <>{children}</>;

  const handleChatClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onChatClick) {
      onChatClick();
    }
  };

  const handleProfileClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigate(`/${user.username}`);
  };

  const handleFollowClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await toggleFollow(userId);
  };

  const getBadgeColor = (badge: string) => {
    const colors: Record<string, string> = {
      verified: 'bg-blue-500',
      industry: 'bg-purple-500',
      artisan: 'bg-amber-500',
      'eco-friendly': 'bg-green-500',
      'top-seller': 'bg-orange-500'
    };
    return colors[badge] || 'bg-gray-500';
  };

  return (
    <HoverCard openDelay={200}>
      <HoverCardTrigger asChild>
        {children}
      </HoverCardTrigger>
      <HoverCardContent className="w-80 p-0" align="start">
        <div className="space-y-4 p-4">
          {/* Header */}
          <div className="flex items-start gap-4">
            <Avatar 
              className="h-16 w-16 cursor-pointer border-2 border-primary/20"
              onClick={handleProfileClick}
            >
              <AvatarImage src={user.avatar} alt={user.name} />
              <AvatarFallback>{user.name[0]}</AvatarFallback>
            </Avatar>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h4 
                  className="font-semibold truncate cursor-pointer hover:underline"
                  onClick={handleProfileClick}
                >
                  {user.name}
                </h4>
                {user.verified && (
                  <Badge variant="secondary" className="h-5 px-1.5 bg-blue-500/10 text-blue-500">
                    ✓
                  </Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground truncate">{user.username}</p>
              <Badge 
                variant="outline" 
                className="mt-1 text-xs capitalize"
              >
                {user.sellerType}
              </Badge>
            </div>
          </div>

          {/* Bio */}
          <p className="text-sm text-muted-foreground line-clamp-2">{user.bio}</p>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 py-2 border-y">
            <div className="text-center">
              <div className="font-semibold text-lg">{user.totalSales.toLocaleString()}</div>
              <div className="text-xs text-muted-foreground">Sales</div>
            </div>
            <div className="text-center">
              <div className="font-semibold text-lg">{user.followers.toLocaleString()}</div>
              <div className="text-xs text-muted-foreground">Followers</div>
            </div>
            <div className="text-center flex flex-col items-center justify-center">
              <div className="flex items-center gap-1">
                <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                <span className="font-semibold text-lg">{user.rating.toFixed(1)}</span>
              </div>
              <div className="text-xs text-muted-foreground">Rating</div>
            </div>
          </div>

          {/* Additional Info */}
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <MapPin className="h-4 w-4" />
              <span>{user.location}</span>
              <span className="text-xs">({user.distance}mi)</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar className="h-4 w-4" />
              <span>Joined {user.joinedDate}</span>
            </div>
          </div>

          {/* Badges */}
          {user.badges.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {user.badges.map((badge) => (
                <Badge 
                  key={badge} 
                  variant="secondary" 
                  className={`text-xs ${getBadgeColor(badge)} text-white`}
                >
                  {badge.replace('-', ' ')}
                </Badge>
              ))}
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2">
            <Button 
              size="sm" 
              className="flex-1"
              onClick={handleFollowClick}
               variant={isFollowing(userId) ? "secondary" : "default"}
            >
              {isFollowing(userId.toString()) ? (
                <>
                  <UserCheck className="h-4 w-4 mr-1" />
                  Following
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4 mr-1" />
                  Follow
                </>
              )}
            </Button>
            <Button 
              size="sm" 
              variant="outline" 
              className="flex-1"
              onClick={handleChatClick}
            >
              <MessageCircle className="h-4 w-4 mr-1" />
              Message
            </Button>
          </div>
        </div>
      </HoverCardContent>
    </HoverCard>
  );
};
