import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useStories } from '@/hooks/useStories';
import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Plus, Camera } from 'lucide-react';

interface StoriesBarProps {
  onStoryClick: (userId: string) => void;
}

export const StoriesBar = ({ onStoryClick }: StoriesBarProps) => {
  const { user } = useAuth();
  const { stories, loading } = useStories(user?.id);
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  if (loading || stories.length === 0) return null;

  return (
    <>
      <div className="flex gap-4 p-4 overflow-x-auto bg-background border-b">
        {/* Create Story Button */}
        {user && (
          <div className="flex flex-col items-center">
            <Button
              variant="outline"
              size="sm"
              className="h-14 w-14 rounded-full p-0 border-2 border-dashed"
              onClick={() => setShowCreateDialog(true)}
            >
              <Plus className="h-6 w-6" />
            </Button>
            <span className="text-xs mt-1 text-center">Your Story</span>
          </div>
        )}

        {stories.map((story) => (
          <div
            key={story.user_id}
            className="flex flex-col items-center cursor-pointer hover:opacity-80 transition-opacity"
            onClick={() => onStoryClick(story.user_id)}
          >
            <div className={`p-0.5 rounded-full ${story.isViewed ? 'bg-gray-300' : 'bg-gradient-to-r from-purple-500 to-pink-500'}`}>
              <Avatar className="h-14 w-14">
                <AvatarImage src={story.profiles?.avatar_url || undefined} alt={story.profiles?.display_name} />
                <AvatarFallback>{story.profiles?.display_name?.[0]}</AvatarFallback>
              </Avatar>
            </div>
            <span className="text-xs mt-1 text-center max-w-16 truncate">
              {story.profiles?.display_name || 'User'}
            </span>
          </div>
        ))}
      </div>

      {/* Create Story Dialog */}
      {showCreateDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-background rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Create Story</h3>
            <div className="space-y-4">
              <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center">
                <Camera className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground mb-4">Upload a photo or video for your story</p>
                <input
                  type="file"
                  accept="image/*,video/*"
                  className="hidden"
                  id="story-upload"
                  onChange={(e) => {
                    // Handle file upload here
                    setShowCreateDialog(false);
                  }}
                />
                <Button asChild>
                  <label htmlFor="story-upload" className="cursor-pointer">
                    Choose File
                  </label>
                </Button>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setShowCreateDialog(false)} className="flex-1">
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};