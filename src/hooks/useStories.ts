import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface Story {
  id: string;
  user_id: string;
  content?: string;
  media_type: 'image' | 'video';
  media_url: string;
  thumbnail_url?: string;
  expires_at: string;
  is_active: boolean;
  created_at: string;
  profiles?: { username: string; display_name: string; avatar_url: string | null };
  story_views?: { id: string }[];
  isViewed?: boolean;
}

export function useStories(currentUserId?: string) {
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStories = async () => {
      try {
        setLoading(true);

        // Fetch active stories that haven't expired
        const { data, error } = await supabase
          .from('stories')
          .select(`
            *,
            profiles(username, display_name, avatar_url),
            story_views(id)
          `)
          .eq('is_active', true)
          .gt('expires_at', new Date().toISOString())
          .order('created_at', { ascending: false });

        if (error) throw error;

        // Group stories by user, keep only the latest per user
        const userStoriesMap: { [userId: string]: Story } = {};
        data?.forEach(story => {
          if (!userStoriesMap[story.user_id]) {
            userStoriesMap[story.user_id] = {
              ...story,
              viewCount: story.story_views?.length || 0,
            };
          }
        });

        const uniqueStories = Object.values(userStoriesMap);

        // If current user, mark if viewed
        if (currentUserId) {
          const { data: myViews } = await supabase
            .from('story_views')
            .select('story_id')
            .eq('viewer_id', currentUserId);

          const viewedStoryIds = new Set(myViews?.map(v => v.story_id) || []);
          uniqueStories.forEach(story => {
            story.isViewed = viewedStoryIds.has(story.id);
          });
        }

        setStories(uniqueStories);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch stories');
      } finally {
        setLoading(false);
      }
    };

    fetchStories();
  }, [currentUserId]);

  return { stories, loading, error };
}