import { useState, useEffect } from 'react';
import { getResetTimestamp } from '@/utils/creditManager';

interface TimeRemaining {
  hours: number;
  minutes: number;
  seconds: number;
  formatted: string;
}

export const useCountdown = (): TimeRemaining => {
  const calculateTimeRemaining = (): TimeRemaining => {
    const resetTimestamp = getResetTimestamp();
    
    if (!resetTimestamp) {
      // No credits used yet, show 24:00:00
      return { hours: 24, minutes: 0, seconds: 0, formatted: '24:00:00' };
    }
    
    const now = Date.now();
    const diff = Math.max(0, resetTimestamp - now);
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);
    
    const formatted = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    
    return { hours, minutes, seconds, formatted };
  };

  const [timeRemaining, setTimeRemaining] = useState<TimeRemaining>(calculateTimeRemaining);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeRemaining(calculateTimeRemaining());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return timeRemaining;
};

export default useCountdown;
