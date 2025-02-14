import { useState, useEffect } from 'react';

export interface OfflineState {
  isOnline: boolean;
  hasCachedContent: boolean;
  lastOnlineTimestamp: number | null;
  failedRequests: {
    url: string;
    timestamp: number;
    retryCount: number;
  }[];
}

export function useOfflineStatus() {
  const [state, setState] = useState<OfflineState>({
    isOnline: true,
    hasCachedContent: false,
    lastOnlineTimestamp: Date.now(),
    failedRequests: [],
  });

  useEffect(() => {
    const updateOnlineStatus = () => {
      setState(prev => ({
        ...prev,
        isOnline: navigator.onLine,
        lastOnlineTimestamp: navigator.onLine ? Date.now() : prev.lastOnlineTimestamp,
      }));
    };

    const checkCachedContent = async () => {
      if ('caches' in window) {
        try {
          const hasCache = await Promise.all([
            caches.has('next-data'),
            caches.has('news-cache'),
            caches.has('company-cache'),
          ]);
          setState(prev => ({
            ...prev,
            hasCachedContent: hasCache.some(Boolean),
          }));
        } catch (error) {
          console.error('Error checking cache:', error);
        }
      }
    };

    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);
    
    updateOnlineStatus();
    checkCachedContent();

    return () => {
      window.removeEventListener('online', updateOnlineStatus);
      window.removeEventListener('offline', updateOnlineStatus);
    };
  }, []);

  const addFailedRequest = (url: string) => {
    setState(prev => ({
      ...prev,
      failedRequests: [
        ...prev.failedRequests,
        { url, timestamp: Date.now(), retryCount: 0 },
      ],
    }));
  };

  const removeFailedRequest = (url: string) => {
    setState(prev => ({
      ...prev,
      failedRequests: prev.failedRequests.filter(req => req.url !== url),
    }));
  };

  const incrementRetryCount = (url: string) => {
    setState(prev => ({
      ...prev,
      failedRequests: prev.failedRequests.map(req =>
        req.url === url ? { ...req, retryCount: req.retryCount + 1 } : req
      ),
    }));
  };

  return {
    ...state,
    addFailedRequest,
    removeFailedRequest,
    incrementRetryCount,
  };
}