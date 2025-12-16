import { useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface InteractionData {
  contentType: string;
  contentId: string;
  interactionType: string;
  metadata?: Record<string, unknown>;
}

interface UseInteractionTrackingReturn {
  trackInteraction: (data: InteractionData) => Promise<void>;
  trackView: (contentType: string, contentId: string) => Promise<void>;
  trackLike: (contentType: string, contentId: string) => Promise<void>;
  trackShare: (contentType: string, contentId: string) => Promise<void>;
  trackPurchase: (productId: string, amount: number) => Promise<void>;
}

export function useInteractionTracking(): UseInteractionTrackingReturn {
  const { user } = useAuth();

  const trackInteraction = useCallback(async (data: InteractionData) => {
    if (!user) return;

    try {
      // Calculate weight based on interaction type
      let weight = 1;
      switch (data.interactionType) {
        case 'view':
          weight = 1;
          break;
        case 'like':
          weight = 3;
          break;
        case 'comment':
          weight = 4;
          break;
        case 'share':
          weight = 5;
          break;
        case 'purchase':
          weight = 10;
          break;
        case 'save':
          weight = 2;
          break;
        default:
          weight = 1;
      }

      const { error } = await supabase
        .from('user_interactions')
        .insert({
          user_id: user.id,
          content_type: data.contentType,
          content_id: data.contentId,
          interaction_type: data.interactionType,
          weight,
          metadata: data.metadata || {},
        });

      if (error) {
        console.error('Error tracking interaction:', error);
      }
    } catch (error) {
      console.error('Error tracking interaction:', error);
    }
  }, [user]);

  const trackView = useCallback(async (contentType: string, contentId: string) => {
    await trackInteraction({
      contentType,
      contentId,
      interactionType: 'view',
    });
  }, [trackInteraction]);

  const trackLike = useCallback(async (contentType: string, contentId: string) => {
    await trackInteraction({
      contentType,
      contentId,
      interactionType: 'like',
    });
  }, [trackInteraction]);

  const trackShare = useCallback(async (contentType: string, contentId: string) => {
    await trackInteraction({
      contentType,
      contentId,
      interactionType: 'share',
    });
  }, [trackInteraction]);

  const trackPurchase = useCallback(async (productId: string, amount: number) => {
    await trackInteraction({
      contentType: 'product',
      contentId: productId,
      interactionType: 'purchase',
      metadata: { amount },
    });
  }, [trackInteraction]);

  return {
    trackInteraction,
    trackView,
    trackLike,
    trackShare,
    trackPurchase,
  };
}