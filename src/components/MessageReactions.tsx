import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Smile } from 'lucide-react';

export type ReactionType = 'like' | 'love' | 'laugh' | 'wow' | 'sad' | 'angry';

export interface Reaction {
  id: string;
  message_id: string;
  user_id: string;
  reaction: ReactionType;
  created_at: string;
}

interface MessageReactionsProps {
  messageId: string;
  reactions: Reaction[];
  currentUserId?: string;
  onReactionAdd: (reaction: ReactionType) => void;
  onReactionRemove: (reactionId: string) => void;
  compact?: boolean;
}

const reactionEmojis: Record<ReactionType, string> = {
  like: '👍',
  love: '❤️',
  laugh: '😂',
  wow: '😮',
  sad: '😢',
  angry: '😠',
};

export const MessageReactions = ({
  messageId,
  reactions,
  currentUserId,
  onReactionAdd,
  onReactionRemove,
  compact = false,
}: MessageReactionsProps) => {
  const [isOpen, setIsOpen] = useState(false);

  // Group reactions by type
  const groupedReactions = reactions.reduce((acc, reaction) => {
    if (!acc[reaction.reaction]) {
      acc[reaction.reaction] = [];
    }
    acc[reaction.reaction].push(reaction);
    return acc;
  }, {} as Record<ReactionType, Reaction[]>);

  // Check if current user has reacted with a specific type
  const hasUserReacted = (type: ReactionType) => {
    return reactions.some(
      (r) => r.reaction === type && r.user_id === currentUserId
    );
  };

  const handleReactionClick = (type: ReactionType) => {
    const existingReaction = reactions.find(
      (r) => r.reaction === type && r.user_id === currentUserId
    );

    if (existingReaction) {
      onReactionRemove(existingReaction.id);
    } else {
      onReactionAdd(type);
    }
    setIsOpen(false);
  };

  return (
    <div className="flex items-center gap-1 flex-wrap">
      {/* Display existing reactions */}
      {Object.entries(groupedReactions).map(([type, typeReactions]) => (
        <Button
          key={type}
          variant={hasUserReacted(type as ReactionType) ? 'default' : 'outline'}
          size={compact ? 'sm' : 'default'}
          className={`h-7 px-2 gap-1 ${compact ? 'text-xs' : ''}`}
          onClick={() => handleReactionClick(type as ReactionType)}
        >
          <span>{reactionEmojis[type as ReactionType]}</span>
          <span className="text-xs">{typeReactions.length}</span>
        </Button>
      ))}

      {/* Add reaction button */}
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            size={compact ? 'sm' : 'default'}
            className={`h-7 ${compact ? 'w-7 p-0' : 'px-2'}`}
          >
            <Smile className={compact ? 'h-3 w-3' : 'h-4 w-4'} />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-2">
          <div className="flex gap-1">
            {(Object.entries(reactionEmojis) as [ReactionType, string][]).map(
              ([type, emoji]) => (
                <Button
                  key={type}
                  variant="ghost"
                  size="sm"
                  className="h-10 w-10 p-0 text-2xl hover:scale-125 transition-transform"
                  onClick={() => handleReactionClick(type)}
                >
                  {emoji}
                </Button>
              )
            )}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
};
