import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export type InteractionType = 'view' | 'like' | 'share' | 'purchase' | 'cart_add' | 'follow' | 'comment' | 'save';
export type ContentType = 'product' | 'post' | 'user' | 'category' | 'search';

interface TrackInteractionOptions {
  contentType: ContentType;
  contentId: string;
  interactionType: InteractionType;
  weight?: number;
  sessionId?: string;
  metadata?: Record<string, unknown>;
}

export function useTrackInteraction() {
  const { user } = useAuth();

  const trackInteraction = async (options: TrackInteractionOptions) => {
    if (!user) return;

    try {
      const { contentType, contentId, interactionType, weight = 1, sessionId, metadata } = options;

      await supabase
        .from('user_interactions')
        .insert({
          user_id: user.id,
          content_type: contentType,
          content_id: contentId,
          interaction_type: interactionType,
          weight,
          session_id: sessionId,
          metadata,
        });
    } catch (error) {
      // Error tracking interaction
    }
  };

  return { trackInteraction };
}

// Utility function for tracking without hook
export const trackInteraction = async (userId: string, options: Omit<TrackInteractionOptions, 'sessionId'> & { sessionId?: string }) => {
  try {
    const { contentType, contentId, interactionType, weight = 1, sessionId, metadata } = options;

    await supabase
      .from('user_interactions')
      .insert({
        user_id: userId,
        content_type: contentType,
        content_id: contentId,
        interaction_type: interactionType,
        weight,
        session_id: sessionId,
        metadata,
      });
  } catch (error) {
    // Error tracking interaction
  }
};