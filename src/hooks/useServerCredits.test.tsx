import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useServerCredits } from '@/hooks/useServerCredits';
import { supabase } from '@/integrations/supabase/client';

vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    functions: {
      invoke: vi.fn(),
    },
  },
}));

describe('useServerCredits', () => {
  const invokeMock = vi.mocked(supabase.functions.invoke);

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    invokeMock.mockReset();
    window.history.replaceState({}, '', '/');
  });

  it('falls back to local credits when the initial server check fails', async () => {
    localStorage.setItem('lettergen_credits_used', '2');
    localStorage.setItem('lettergen_first_credit_timestamp', String(Date.now()));
    invokeMock.mockResolvedValue({ data: null, error: { message: 'server unavailable' } } as never);

    const { result } = renderHook(() => useServerCredits());

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.creditsUsed).toBe(2);
    expect(result.current.creditsRemaining).toBe(3);
  });

  it('uses the local fallback when using a credit fails on the server', async () => {
    invokeMock
      .mockResolvedValueOnce({ data: null, error: { message: 'server unavailable' } } as never)
      .mockResolvedValueOnce({ data: null, error: { message: 'server unavailable' } } as never);

    const { result } = renderHook(() => useServerCredits());

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    let usedCredit = false;
    await act(async () => {
      usedCredit = await result.current.useCredit();
    });

    expect(usedCredit).toBe(true);
    expect(result.current.creditsUsed).toBe(1);
    expect(result.current.creditsRemaining).toBe(4);
    expect(localStorage.getItem('lettergen_credits_used')).toBe('1');
  });
});
