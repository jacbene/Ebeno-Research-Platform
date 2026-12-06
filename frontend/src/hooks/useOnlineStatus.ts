// frontend/src/hooks/useOnlineStatus.ts
import { useState, useEffect } from 'react';

export interface OnlineStatus {
  isOnline: boolean;
  wasOffline: boolean;
}

/**
 * Hook centralisé pour détecter l'état online/offline.
 * - isOnline : true si navigator.onLine est true
 * - wasOffline : true si l'utilisateur a été offline puis reconnecté (pour afficher un toast "Reconnecté")
 */
export const useOnlineStatus = (): OnlineStatus => {
  const [isOnline, setIsOnline] = useState(() => navigator.onLine);
  const [wasOffline, setWasOffline] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setWasOffline(true);
    };
    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Reset wasOffline après 5s
  useEffect(() => {
    if (wasOffline && isOnline) {
      const timer = setTimeout(() => setWasOffline(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [wasOffline, isOnline]);

  return { isOnline, wasOffline };
};
