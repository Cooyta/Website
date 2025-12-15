import { useState, useEffect, useRef, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useStories, Story } from '@/hooks/useStories';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { X, ChevronLeft, ChevronRight, Heart, MessageCircle, Send, MoreHorizontal } from 'lucide-react';
import { toast } from 'sonner';

interface StoryViewerProps {
  userId: string;
  onClose: () => void;
  currentUserId?: string;
}

export const StoryViewer = ({ userId, onClose, currentUserId }: StoryViewerProps) => {
  const { stories } = useStories(currentUserId);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userStories, setUserStories] = useState<Story[]>([]);
  const [progress, setProgress] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [showReplyInput, setShowReplyInput] = useState(false);
  const progressRef = useRef<NodeJS.Timeout>();
  const storyDuration = 5000; // 5 seconds per story

  useEffect(() => {
    const filtered = stories.filter(story => story.user_id === userId);
    setUserStories(filtered);
    setCurrentIndex(0);
  }, [stories, userId]);

  const nextStory = useCallback(() => {
    if (currentIndex < userStories.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      onClose();
    }
  }, [currentIndex, userStories.length, onClose]);

  // Progress tracking and auto-advance
  useEffect(() => {
    if (userStories.length > 0) {
      setProgress(0);
      const startTime = Date.now();

      progressRef.current = setInterval(() => {
        const elapsed = Date.now() - startTime;
        const newProgress = (elapsed / storyDuration) * 100;

        if (newProgress >= 100) {
          nextStory();
        } else {
          setProgress(newProgress);
        }
      }, 50);

      return () => {
        if (progressRef.current) {
          clearInterval(progressRef.current);
        }
      };
    }
  }, [currentIndex, userStories, nextStory]);

  useEffect(() => {
    if (userStories.length > 0 && currentUserId) {
      // Mark as viewed
      const currentStory = userStories[currentIndex];
      if (currentStory) {
        supabase
          .from('story_views')
          .upsert({
            story_id: currentStory.id,
            viewer_id: currentUserId,
          });
      }

      // Check if user liked this story
      const checkLike = async () => {
        const { data } = await supabase
          .from('story_likes')
          .select('id')
          .eq('story_id', currentStory.id)
          .eq('user_id', currentUserId)
          .single();

        setIsLiked(!!data);
      };

      checkLike();
    }
  }, [currentIndex, userStories, currentUserId]);

  const prevStory = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleLike = async () => {
    if (!currentUserId || !userStories[currentIndex]) return;

    const currentStory = userStories[currentIndex];
    const newLikedState = !isLiked;
    setIsLiked(newLikedState);

    try {
      if (newLikedState) {
        await supabase
          .from('story_likes')
          .insert({
            story_id: currentStory.id,
            user_id: currentUserId,
          });
        toast.success('Story liked!');
      } else {
        await supabase
          .from('story_likes')
          .delete()
          .eq('story_id', currentStory.id)
          .eq('user_id', currentUserId);
        toast.success('Like removed');
      }
    } catch (error) {
      setIsLiked(!newLikedState); // Revert on error
    }
  };

  const handleReply = async () => {
    if (!currentUserId || !userStories[currentIndex] || !replyText.trim()) return;

    const currentStory = userStories[currentIndex];

    try {
      await supabase
        .from('story_replies')
        .insert({
          story_id: currentStory.id,
          user_id: currentUserId,
          content: replyText.trim(),
        });

      setReplyText('');
      setShowReplyInput(false);
      toast.success('Reply sent!');
    } catch (error) {
      toast.error('Failed to send reply');
    }
  };

  const handleShare = () => {
    const currentStory = userStories[currentIndex];
    if (navigator.share && currentStory) {
      navigator.share({
        title: 'Check out this story',
        url: `${window.location.origin}/story/${currentStory.id}`,
      });
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(`${window.location.origin}/story/${currentStory.id}`);
      toast.success('Story link copied to clipboard!');
    }
  };

  if (userStories.length === 0) return null;

  const currentStory = userStories[currentIndex];

  return (
    <div className="fixed inset-0 bg-black z-50 flex items-center justify-center">
      <div className="relative w-full h-full max-w-md mx-auto bg-black">
        {/* Header */}
        <div className="absolute top-0 left-0 right-0 z-10 p-4 bg-gradient-to-b from-black/50 to-transparent">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Avatar className="h-8 w-8">
                <AvatarImage src={currentStory.profiles?.avatar_url || undefined} />
                <AvatarFallback>{currentStory.profiles?.display_name?.[0]}</AvatarFallback>
              </Avatar>
              <span className="text-white font-semibold">
                {currentStory.profiles?.display_name}
              </span>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-6 w-6 text-white" />
            </Button>
          </div>
        </div>

        {/* Progress bars */}
        <div className="absolute top-2 left-4 right-4 z-10 flex gap-1">
          {userStories.map((_, idx) => (
            <div key={idx} className="h-1 flex-1 rounded-full bg-white/30 relative overflow-hidden">
              <div
                className="h-full bg-white transition-all duration-100 ease-linear"
                style={{
                  width: idx < currentIndex ? '100%' : idx === currentIndex ? `${progress}%` : '0%'
                }}
              />
            </div>
          ))}
        </div>

        {/* Media */}
        <div className="w-full h-full flex items-center justify-center">
          {currentStory.media_type === 'image' ? (
            <img
              src={currentStory.media_url}
              alt="Story"
              className="max-w-full max-h-full object-contain"
            />
          ) : (
            <video
              src={currentStory.media_url}
              controls
              autoPlay
              className="max-w-full max-h-full object-contain"
            />
          )}
        </div>

        {/* Navigation */}
        <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
          <Button variant="ghost" size="sm" onClick={prevStory} disabled={currentIndex === 0}>
            <ChevronLeft className="h-8 w-8 text-white" />
          </Button>
        </div>
        <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
          <Button variant="ghost" size="sm" onClick={nextStory}>
            <ChevronRight className="h-8 w-8 text-white" />
          </Button>
        </div>

        {/* Interactive buttons */}
        <div className="absolute bottom-0 left-0 right-0 z-10 p-4 bg-gradient-to-t from-black/50 to-transparent">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLike}
                className={`text-white hover:text-red-500 ${isLiked ? 'text-red-500' : ''}`}
              >
                <Heart className={`h-6 w-6 ${isLiked ? 'fill-current' : ''}`} />
              </Button>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowReplyInput(!showReplyInput)}
                className="text-white hover:text-blue-500"
              >
                <MessageCircle className="h-6 w-6" />
              </Button>

              <Button
                variant="ghost"
                size="sm"
                onClick={handleShare}
                className="text-white hover:text-green-500"
              >
                <Send className="h-6 w-6" />
              </Button>
            </div>

            <Button variant="ghost" size="sm" className="text-white">
              <MoreHorizontal className="h-6 w-6" />
            </Button>
          </div>

          {/* Reply input */}
          {showReplyInput && (
            <div className="mt-4 flex gap-2">
              <Input
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Reply to story..."
                className="flex-1 bg-white/20 border-white/30 text-white placeholder:text-white/70"
                onKeyPress={(e) => e.key === 'Enter' && handleReply()}
              />
              <Button
                onClick={handleReply}
                size="sm"
                className="bg-blue-500 hover:bg-blue-600"
                disabled={!replyText.trim()}
              >
                Send
              </Button>
            </div>
          )}
        </div>

        {/* Auto advance */}
        <div
          className="absolute inset-0 cursor-pointer"
          onClick={(e) => {
            // Prevent click when interacting with buttons
            if ((e.target as HTMLElement).closest('button')) return;
            nextStory();
          }}
        />
      </div>
    </div>
  );
};
