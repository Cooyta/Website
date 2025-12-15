import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface TwoFAStatus {
  enabled: boolean;
  hasSecret: boolean;
}

export const use2FA = () => {
  const [status, setStatus] = useState<TwoFAStatus>({ enabled: false, hasSecret: false });
  const [loading, setLoading] = useState(false);

  const checkStatus = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from('user_2fa')
      .select('enabled')
      .eq('user_id', user.id)
      .single();

    if (error && error.code !== 'PGRST116') {
      console.error('Error checking 2FA status:', error);
      return;
    }

    setStatus({
      enabled: data?.enabled || false,
      hasSecret: !!data,
    });
  };

  useEffect(() => {
    checkStatus();
  }, []);

  const generateSecret = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('generate-2fa-secret');

      if (error) throw error;

      return data;
    } catch (error) {
      console.error('Error generating 2FA secret:', error);
      toast.error('Failed to generate 2FA secret');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const verifyToken = async (token: string, isSetup = false) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('verify-2fa-token', {
        body: { token, isSetup },
      });

      if (error) throw error;

      if (data.verified) {
        if (isSetup) {
          toast.success('2FA enabled successfully!');
          await checkStatus();
        }
        return true;
      }

      toast.error(data.error || 'Invalid token');
      return false;
    } catch (error) {
      console.error('Error verifying 2FA token:', error);
      toast.error('Failed to verify token');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const disable2FA = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { error } = await supabase
        .from('user_2fa')
        .delete()
        .eq('user_id', user.id);

      if (error) throw error;

      toast.success('2FA disabled successfully');
      await checkStatus();
    } catch (error) {
      console.error('Error disabling 2FA:', error);
      toast.error('Failed to disable 2FA');
    } finally {
      setLoading(false);
    }
  };

  return {
    status,
    loading,
    generateSecret,
    verifyToken,
    disable2FA,
    checkStatus,
  };
};