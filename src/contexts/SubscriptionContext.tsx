import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/supabase/types';

export interface SubscriptionPlan {
  id: string;
  name: string;
  display_name: string;
  description: string | null;
  price_monthly: number;
  price_yearly: number;
  features: string[]; // Array of feature strings
  max_products: number | null;
  max_storage_gb: number | null;
  analytics_level: string | null;
  support_level: string | null;
  custom_domain: boolean | null;
  api_access: boolean | null;
  team_accounts: number | null;
}

export interface UserSubscription {
  id: string;
  plan_id: string;
  status: 'active' | 'canceled' | 'past_due' | 'incomplete';
  current_period_start: string | null;
  current_period_end: string | null;
  cancel_at_period_end: boolean | null;
  plan: SubscriptionPlan;
}

interface SubscriptionContextType {
  plans: SubscriptionPlan[];
  currentSubscription: UserSubscription | null;
  loading: boolean;
  error: string | null;
  loadPlans: () => Promise<void>;
  loadCurrentSubscription: () => Promise<void>;
  subscribeToPlan: (planId: string, paymentMethodId?: string) => Promise<{ error: string | null }>;
  cancelSubscription: () => Promise<{ error: string | null }>;
  checkFeatureAccess: (feature: string) => boolean;
  getPlanLimits: () => { maxProducts: number; storageGb: number; analyticsLevel: string };
}

const SubscriptionContext = createContext<SubscriptionContextType | undefined>(undefined);

export const useSubscription = () => {
  const context = useContext(SubscriptionContext);
  if (!context) {
    throw new Error('useSubscription must be used within a SubscriptionProvider');
  }
  return context;
};

interface SubscriptionProviderProps {
  children: ReactNode;
}

export const SubscriptionProvider: React.FC<SubscriptionProviderProps> = ({ children }) => {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [currentSubscription, setCurrentSubscription] = useState<UserSubscription | null>(null);
  const [loading, setLoading] = useState(false); // Start false - load on mount with timeout
  const [error, setError] = useState<string | null>(null);

  const loadPlans = async () => {
    try {
      const { data, error } = await supabase
        .from('subscription_plans')
        .select('*')
        .eq('is_active', true)
        .order('price_monthly');

      if (error) {
        // Table may not exist - don't spam errors
        if (error.code !== '42P01') {
          console.warn('Error loading plans:', error.message);
        }
        return;
      }
      setPlans((data as SubscriptionPlan[]) || []);
    } catch (err) {
      console.error('Error loading plans:', err);
    }
  };

  const loadCurrentSubscription = async () => {
    try {
      const user = await supabase.auth.getUser();
      if (!user.data.user?.id) {
        setCurrentSubscription(null);
        setLoading(false);
        return;
      }

      // Get user subscription
      const { data: subscriptionData, error: subError } = await supabase
        .from('user_subscriptions')
        .select('*')
        .eq('user_id', user.data.user.id)
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (subError && subError.code !== 'PGRST116') throw subError; // PGRST116 is "not found"

      if (subscriptionData) {
        // Get full plan details
        const { data: planData, error: planError } = await supabase
          .from('subscription_plans')
          .select('*')
          .eq('id', subscriptionData.plan_id)
          .single();

        if (planError) throw planError;

        setCurrentSubscription({
          id: subscriptionData.id,
          plan_id: subscriptionData.plan_id,
          status: subscriptionData.status as UserSubscription['status'],
          current_period_start: subscriptionData.current_period_start,
          current_period_end: subscriptionData.current_period_end,
          cancel_at_period_end: subscriptionData.cancel_at_period_end,
          plan: planData as SubscriptionPlan
        });
      } else {
        setCurrentSubscription(null);
      }
    } catch (err) {
      console.error('Error loading subscription:', err);
      setError('Failed to load subscription');
    } finally {
      setLoading(false);
    }
  };

  const subscribeToPlan = async (planId: string, paymentMethodId?: string) => {
    try {
      const user = await supabase.auth.getUser();
      if (!user.data.user?.id) {
        return { error: 'User not authenticated' };
      }

      // This would integrate with Stripe in production
      // For now, we'll create a mock subscription
      const { error } = await supabase
        .from('user_subscriptions')
        .insert({
          user_id: user.data.user.id,
          plan_id: planId,
          status: 'active',
          current_period_start: new Date().toISOString(),
          current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30 days from now
        });

      if (error) throw error;

      // Reload subscription
      await loadCurrentSubscription();
      return { error: null };
    } catch (err) {
      console.error('Error subscribing to plan:', err);
      return { error: err instanceof Error ? err.message : 'Unknown error' };
    }
  };

  const cancelSubscription = async () => {
    try {
      const user = await supabase.auth.getUser();
      if (!user.data.user?.id) {
        return { error: 'User not authenticated' };
      }

      const { error } = await supabase
        .from('user_subscriptions')
        .update({
          cancel_at_period_end: true,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', user.data.user.id)
        .eq('status', 'active');

      if (error) throw error;

      // Reload subscription
      await loadCurrentSubscription();
      return { error: null };
    } catch (err) {
      console.error('Error canceling subscription:', err);
      return { error: err instanceof Error ? err.message : 'Unknown error' };
    }
  };

  const checkFeatureAccess = (feature: string): boolean => {
    if (!currentSubscription) {
      // Check if it's a free feature
      const freePlan = plans.find(p => p.name === 'free');
      return freePlan?.features.includes(feature) || false;
    }

    return currentSubscription.plan.features.includes(feature);
  };

  const getPlanLimits = () => {
    if (!currentSubscription) {
      const freePlan = plans.find(p => p.name === 'free');
      return {
        maxProducts: freePlan?.max_products || 50,
        storageGb: freePlan?.max_storage_gb || 5,
        analyticsLevel: freePlan?.analytics_level || 'basic'
      };
    }

    return {
      maxProducts: currentSubscription.plan.max_products || 50,
      storageGb: currentSubscription.plan.max_storage_gb || 5,
      analyticsLevel: currentSubscription.plan.analytics_level || 'basic'
    };
  };

  // Load subscription data on mount with timeout protection
  useEffect(() => {
    let mounted = true;
    
    const loadData = async () => {
      setLoading(true);
      
      // Timeout protection
      const timeoutId = setTimeout(() => {
        if (mounted) {
          console.warn('[SubscriptionContext] Load timeout, stopping');
          setLoading(false);
        }
      }, 10000);
      
      try {
        await Promise.all([loadPlans(), loadCurrentSubscription()]);
      } finally {
        clearTimeout(timeoutId);
        if (mounted) {
          setLoading(false);
        }
      }
    };
    
    loadData();
    
    return () => {
      mounted = false;
    };
  }, []);

  const value: SubscriptionContextType = {
    plans,
    currentSubscription,
    loading,
    error,
    loadPlans,
    loadCurrentSubscription,
    subscribeToPlan,
    cancelSubscription,
    checkFeatureAccess,
    getPlanLimits
  };

  return (
    <SubscriptionContext.Provider value={value}>
      {children}
    </SubscriptionContext.Provider>
  );
};