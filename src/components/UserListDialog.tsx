import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "./ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "./ui/avatar";
import { Link } from "react-router-dom";
import { UserPlus, UserCheck, Loader2 } from "lucide-react";
import { useUser } from "@/contexts/UserContext";

export interface UserProfile {
  id: string;
  display_name: string;
  username: string;
  avatar_url: string;
}

interface UserListDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  users: UserProfile[];
  loading: boolean;
}

export const UserListDialog = ({ open, onOpenChange, title, users, loading }: UserListDialogProps) => {
    const { isFollowing, toggleFollow } = useUser();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto">
          {loading ? (
            <div className="flex justify-center items-center h-24">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : users.length === 0 ? (
            <p className="text-center text-muted-foreground">No users to display.</p>
          ) : (
            users.map((user) => (
              <div key={user.id} className="flex items-center gap-4">
                <Link to={`/${user.username}`} className="flex-1 flex items-center gap-4" onClick={() => onOpenChange(false)}>
                  <Avatar>
                    <AvatarImage src={user.avatar_url} />
                    <AvatarFallback>{user.display_name?.[0]}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="font-semibold hover:underline">{user.display_name}</p>
                    <p className="text-sm text-muted-foreground">@{user.username}</p>
                  </div>
                </Link>
                <Button
                    variant={isFollowing(user.id) ? "secondary" : "default"}
                    size="sm"
                    onClick={() => toggleFollow(user.id)}
                >
                    {isFollowing(user.id) ? <UserCheck className="h-4 w-4 mr-2" /> : <UserPlus className="h-4 w-4 mr-2" />}
                    <span>{isFollowing(user.id) ? "Following" : "Follow"}</span>
                </Button>
              </div>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
