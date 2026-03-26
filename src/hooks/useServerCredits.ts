import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import {
  FREE_CREDITS_PER_DAY,
  getCreditStatus as getLocalCreditStatus,
  refundCredit as refundLocalCredit,
  useCredit as useLocalCredit,
} from '@/utils/creditManager';

// Check for admin key in URL params and persist to sessionStorage
const getAdminKey = (): string | null => {
  if (typeof window === 'undefined') return null;
  
  // Check URL params first
  const urlParams = new URLSearchParams(window.location.search);
  const adminFromUrl = urlParams.get('admin');
  
  if (adminFromUrl) {
    // Store in sessionStorage for this session
    sessionStorage.setItem('lettergen_admin_key', adminFromUrl);
    // Clean URL without reloading
    const newUrl = window.location.pathname;
    window.history.replaceState({}, '', newUrl);
    return adminFromUrl;
  }
  
  // Check sessionStorage
  return sessionStorage.getItem('lettergen_admin_key');
};

export interface ServerCreditStatus {
  creditsUsed: number;
  creditsRemaining: number;
  resetTimestamp: number | null;
  isLoading: boolean;
  isAdmin: boolean;
}

export const useServerCredits = () => {
  const [status, setStatus] = useState<ServerCreditStatus>({
    creditsUsed: 0,
    creditsRemaining: FREE_CREDITS_PER_DAY,
    resetTimestamp: null,
    isLoading: true,
    isAdmin: false,
  });

  const adminKey = getAdminKey();

  const syncLocalStatus = useCallback(() => {
    const localStatus = getLocalCreditStatus();

    setStatus({
      creditsUsed: localStatus.creditsUsed,
      creditsRemaining: localStatus.creditsRemaining,
      resetTimestamp: localStatus.resetTimestamp,
      isLoading: false,
      isAdmin: false,
    });
  }, []);

  const fetchCredits = useCallback(async () => {
    try {
      const { data, error } = await supabase.functions.invoke('check-credits', {
        body: { action: 'get', adminKey },
      });

      if (error) {
        console.error('[useServerCredits] Error fetching credits:', error);
        syncLocalStatus();
        return;
      }

      setStatus({
        creditsUsed: data.creditsUsed ?? 0,
        creditsRemaining: data.creditsRemaining ?? FREE_CREDITS_PER_DAY,
        resetTimestamp: data.resetTimestamp ?? null,
        isLoading: false,
        isAdmin: data.isAdmin ?? false,
      });
    } catch (err) {
      console.error('[useServerCredits] Fetch error:', err);
      syncLocalStatus();
    }
  }, [adminKey, syncLocalStatus]);

  const useCredit = useCallback(async (): Promise<boolean> => {
    try {
      const { data, error } = await supabase.functions.invoke('check-credits', {
        body: { action: 'use', adminKey },
      });

      if (error) {
        console.error('[useServerCredits] Error using credit:', error);
        const usedLocalCredit = useLocalCredit();
        syncLocalStatus();
        return usedLocalCredit;
      }

      if (data.success) {
        setStatus({
          creditsUsed: data.creditsUsed,
          creditsRemaining: data.creditsRemaining,
          resetTimestamp: data.resetTimestamp,
          isLoading: false,
          isAdmin: data.isAdmin ?? false,
        });
        return true;
      }

      // No credits left
      setStatus({
        creditsUsed: data.creditsUsed,
        creditsRemaining: data.creditsRemaining,
        resetTimestamp: data.resetTimestamp,
        isLoading: false,
        isAdmin: data.isAdmin ?? false,
      });
      return false;
    } catch (err) {
      console.error('[useServerCredits] Use credit error:', err);
      const usedLocalCredit = useLocalCredit();
      syncLocalStatus();
      return usedLocalCredit;
    }
  }, [adminKey, syncLocalStatus]);

  const refundCredit = useCallback(async () => {
    try {
      const { data, error } = await supabase.functions.invoke('check-credits', {
        body: { action: 'refund', adminKey },
      });

      if (error) {
        console.error('[useServerCredits] Error refunding credit:', error);
        refundLocalCredit();
        syncLocalStatus();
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
      refundLocalCredit();
      syncLocalStatus();
    }
  }, [adminKey, syncLocalStatus]);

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
