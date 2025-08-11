import { useState, useEffect, useCallback } from 'react';
import { apiService } from '@/services/api';

export function useServerStatus() {
  const [isOnline, setIsOnline] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);

  const checkStatus = useCallback(async () => {
    setIsChecking(true);
    try {
      const status = await apiService.healthCheck();
      setIsOnline(status);
      setLastChecked(new Date());
    } catch (error) {
      setIsOnline(false);
    } finally {
      setIsChecking(false);
    }
  }, []);

  useEffect(() => {
    checkStatus();
    
    // Check status every 30 seconds if offline
    const interval = setInterval(() => {
      if (!isOnline) {
        checkStatus();
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [checkStatus, isOnline]);

  return {
    isOnline,
    isChecking,
    lastChecked,
    checkStatus,
  };
}