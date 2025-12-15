import { Link } from 'react-router-dom';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Card } from '@/components/ui/card';
import { Button } from './ui/button';
import { UserPlus } from 'lucide-react';
import { UserProfile } from '@/hooks/useUserProfile'; // Import the UserProfile interface

interface UserCardProps {
  userProfile: UserProfile;
}

export const UserCard = ({ userProfile }: UserCardProps) => {
  return (
    <Card className="p-4 flex flex-col items-center text-center">
      <Link to={`/${userProfile.username}`}>
        <Avatar className="h-20 w-20 mb-4">
          <AvatarImage src={userProfile.avatar_url || ''} alt={userProfile.display_name} />
          <AvatarFallback>{userProfile.display_name?.[0]}</AvatarFallback>
        </Avatar>
      </Link>
      <Link to={`/${userProfile.username}`}>
        <h3 className="font-semibold text-lg hover:underline">{userProfile.display_name}</h3>
      </Link>
      {userProfile.username && <p className="text-sm text-muted-foreground">@{userProfile.username}</p>}
      <p className="text-sm text-muted-foreground mt-2 line-clamp-3">
        {userProfile.bio}
      </p>
      <Button variant="outline" size="sm" className="mt-4 w-full">
        <UserPlus className="h-4 w-4 mr-2" />
        Follow
      </Button>
    </Card>
  );
};
