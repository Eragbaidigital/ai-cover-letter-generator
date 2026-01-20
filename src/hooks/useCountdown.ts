import { useCallback, useEffect, useState } from 'react';
import { getResetTimestamp } from '@/utils/creditManager';

interface TimeRemaining {
  hours: number;
  minutes: number;
  seconds: number;
  formatted: string;
}

/**
 * Countdown until the next credit reset.
 *
 * If a server-provided reset timestamp is available, pass it in.
 * Otherwise we fall back to the legacy local timestamp.
 */
export const useCountdown = (resetTimestampOverride?: number | null): TimeRemaining => {
  const calculateTimeRemaining = useCallback((): TimeRemaining => {
    const resetTimestamp = resetTimestampOverride ?? getResetTimestamp();

    if (!resetTimestamp) {
      // No reset timestamp available (e.g., no credits used yet)
      return { hours: 24, minutes: 0, seconds: 0, formatted: '24:00:00' };
    }

    const now = Date.now();
    const diff = Math.max(0, resetTimestamp - now);

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    const formatted = `${hours.toString().padStart(2, '0')}:${minutes
      .toString()
      .padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

    return { hours, minutes, seconds, formatted };
  }, [resetTimestampOverride]);

  const [timeRemaining, setTimeRemaining] = useState<TimeRemaining>(() => calculateTimeRemaining());

  useEffect(() => {
    // Ensure UI updates immediately when reset timestamp changes
    setTimeRemaining(calculateTimeRemaining());

    const timer = setInterval(() => {
      setTimeRemaining(calculateTimeRemaining());
    }, 1000);

    return () => clearInterval(timer);
  }, [calculateTimeRemaining]);

  return timeRemaining;
};

export default useCountdown;
