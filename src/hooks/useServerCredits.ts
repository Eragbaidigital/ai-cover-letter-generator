import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

const FREE_CREDITS_PER_DAY = 5;

export interface ServerCreditStatus {
  creditsUsed: number;
  creditsRemaining: number;
  resetTimestamp: number | null;
  isLoading: boolean;
}

export const useServerCredits = () => {
  const [status, setStatus] = useState<ServerCreditStatus>({
    creditsUsed: 0,
    creditsRemaining: FREE_CREDITS_PER_DAY,
    resetTimestamp: null,
    isLoading: true,
  });

  const fetchCredits = useCallback(async () => {
    try {
      const { data, error } = await supabase.functions.invoke('check-credits', {
        body: { action: 'get' },
      });

      if (error) {
        console.error('[useServerCredits] Error fetching credits:', error);
        return;
      }

      setStatus({
        creditsUsed: data.creditsUsed ?? 0,
        creditsRemaining: data.creditsRemaining ?? FREE_CREDITS_PER_DAY,
        resetTimestamp: data.resetTimestamp ?? null,
        isLoading: false,
      });
    } catch (err) {
      console.error('[useServerCredits] Fetch error:', err);
      setStatus((prev) => ({ ...prev, isLoading: false }));
    }
  }, []);

  const useCredit = useCallback(async (): Promise<boolean> => {
    try {
      const { data, error } = await supabase.functions.invoke('check-credits', {
        body: { action: 'use' },
      });

      if (error) {
        console.error('[useServerCredits] Error using credit:', error);
        return false;
      }

      if (data.success) {
        setStatus({
          creditsUsed: data.creditsUsed,
          creditsRemaining: data.creditsRemaining,
          resetTimestamp: data.resetTimestamp,
          isLoading: false,
        });
        return true;
      }

      // No credits left
      setStatus({
        creditsUsed: data.creditsUsed,
        creditsRemaining: data.creditsRemaining,
        resetTimestamp: data.resetTimestamp,
        isLoading: false,
      });
      return false;
    } catch (err) {
      console.error('[useServerCredits] Use credit error:', err);
      return false;
    }
  }, []);

  const refundCredit = useCallback(async () => {
    try {
      const { data, error } = await supabase.functions.invoke('check-credits', {
        body: { action: 'refund' },
      });

      if (error) {
        console.error('[useServerCredits] Error refunding credit:', error);
        return;
      }

      if (data.success) {
        setStatus((prev) => ({
          ...prev,
          creditsUsed: data.creditsUsed,
          creditsRemaining: data.creditsRemaining,
        }));
      }
    } catch (err) {
      console.error('[useServerCredits] Refund error:', err);
    }
  }, []);

  useEffect(() => {
    fetchCredits();
  }, [fetchCredits]);

  return {
    ...status,
    refreshCredits: fetchCredits,
    useCredit,
    refundCredit,
  };
};
