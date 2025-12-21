import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { AccountLockout } from '@/lib/mfa';

interface AccountLockoutState {
  isLocked: boolean;
  attempts: number;
  lastAttempt: Date | null;
  lockoutTimeRemaining: number;
}

export const useAccountLockout = (userId?: string) => {
  const [lockoutState, setLockoutState] = useState<AccountLockoutState>({
    isLocked: false,
    attempts: 0,
    lastAttempt: null,
    lockoutTimeRemaining: 0,
  });
  const [loading, setLoading] = useState(false);

  // Load lockout state from database
  const loadLockoutState = async () => {
    if (!userId) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('account_lockout')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error loading lockout state:', error);
        return;
      }

      if (data) {
        const isLocked = AccountLockout.shouldLockout(data.attempts, new Date(data.last_attempt));
        const lockoutTimeRemaining = AccountLockout.getRemainingLockoutTime(new Date(data.last_attempt));

        setLockoutState({
          isLocked,
          attempts: data.attempts,
          lastAttempt: new Date(data.last_attempt),
          lockoutTimeRemaining,
        });
      } else {
        // No lockout record exists, reset to default
        setLockoutState({
          isLocked: false,
          attempts: 0,
          lastAttempt: null,
          lockoutTimeRemaining: 0,
        });
      }
    } catch (error) {
      console.error('Error loading lockout state:', error);
    } finally {
      setLoading(false);
    }
  };

  // Record failed authentication attempt
  const recordFailedAttempt = async () => {
    if (!userId) return;

    try {
      const newAttempts = lockoutState.attempts + 1;
      const lastAttempt = new Date();

      const { error } = await supabase
        .from('account_lockout')
        .upsert({
          user_id: userId,
          attempts: newAttempts,
          last_attempt: lastAttempt.toISOString(),
        });

      if (error) {
        console.error('Error recording failed attempt:', error);
        return;
      }

      // Update local state
      const isLocked = AccountLockout.shouldLockout(newAttempts, lastAttempt);
      const lockoutTimeRemaining = AccountLockout.getRemainingLockoutTime(lastAttempt);

      setLockoutState({
        isLocked,
        attempts: newAttempts,
        lastAttempt,
        lockoutTimeRemaining,
      });

    } catch (error) {
      console.error('Error recording failed attempt:', error);
    }
  };

  // Reset lockout state after successful authentication
  const resetLockout = async () => {
    if (!userId) return;

    try {
      const { error } = await supabase
        .from('account_lockout')
        .delete()
        .eq('user_id', userId);

      if (error) {
        console.error('Error resetting lockout:', error);
        return;
      }

      // Reset local state
      setLockoutState({
        isLocked: false,
        attempts: 0,
        lastAttempt: null,
        lockoutTimeRemaining: 0,
      });

    } catch (error) {
      console.error('Error resetting lockout:', error);
    }
  };

  // Update countdown timer
  useEffect(() => {
    if (!lockoutState.isLocked || lockoutState.lockoutTimeRemaining <= 0) return;

    const interval = setInterval(() => {
      setLockoutState(prev => {
        const remaining = AccountLockout.getRemainingLockoutTime(prev.lastAttempt!);
        if (remaining <= 0) {
          return {
            ...prev,
            isLocked: false,
            lockoutTimeRemaining: 0,
          };
        }
        return {
          ...prev,
          lockoutTimeRemaining: remaining,
        };
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [lockoutState.isLocked, lockoutState.lastAttempt]);

  // Load lockout state when userId changes
  useEffect(() => {
    if (userId) {
      loadLockoutState();
    }
  }, [userId]);

  return {
    lockoutState,
    loading,
    recordFailedAttempt,
    resetLockout,
    reloadLockoutState: loadLockoutState,
  };
};