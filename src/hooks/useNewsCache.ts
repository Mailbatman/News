import { useState, useEffect } from 'react';
import { NewsArticle } from '@/types/news';
import { useOfflineStatus } from './useOfflineStatus';

interface CachedNewsData {
  articles: NewsArticle[];
  analysis: {
    positivePoints: string[];
    negativePoints: string[];
    neutralPoints: string[];
    businessImpact: string[];
    marketImpact: string[];
  };
  timestamp: number;
  isRevalidating?: boolean;
  lastError?: string;
}

interface NewsCache {
  [key: string]: CachedNewsData;
}

const CACHE_DURATION = 30 * 60 * 1000; // 30 minutes in milliseconds
const MAX_CACHE_ENTRIES = 50; // Maximum number of companies to cache
const CLEANUP_INTERVAL = 5 * 60 * 1000; // Run cleanup every 5 minutes
const MAX_ARTICLES_PER_COMPANY = 20; // Maximum number of articles to cache per company
const OFFLINE_CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours for offline mode

export function useNewsCache() {
  const [cache, setCache] = useState<NewsCache>({});
  const { isOnline, addFailedRequest } = useOfflineStatus();

  // Cleanup old cache entries
  useEffect(() => {
    const cleanup = () => {
      setCache((prevCache) => {
        const now = Date.now();
        const newCache: NewsCache = {};
        
        // Keep entries based on online status
        const maxAge = isOnline ? CACHE_DURATION : OFFLINE_CACHE_DURATION;
        
        Object.entries(prevCache)
          .filter(([_, data]) => now - data.timestamp <= maxAge)
          .forEach(([key, data]) => {
            newCache[key] = data;
          });
        
        return newCache;
      });
    };

    const interval = setInterval(cleanup, CLEANUP_INTERVAL);
    return () => clearInterval(interval);
  }, [isOnline]);

  const getCachedNews = (company: string) => {
    try {
      const cachedData = cache[company];
      if (!cachedData) {
        return { data: null, isStale: false };
      }

      // Validate cached data structure
      if (!cachedData.articles || !Array.isArray(cachedData.articles) || 
          !cachedData.analysis || !cachedData.timestamp) {
        console.error('Invalid cache data structure for company:', company);
        return { data: null, isStale: false };
      }

      const age = Date.now() - cachedData.timestamp;
      // Use different cache duration based on online status
      const maxAge = isOnline ? CACHE_DURATION : OFFLINE_CACHE_DURATION;
      const isStale = age > maxAge;

      return {
        data: cachedData,
        isStale,
        lastError: cachedData.lastError,
      };
    } catch (error) {
      console.error('Error reading from news cache:', error);
      return { data: null, isStale: false };
    }
  };

  const setCachedNews = (company: string, data: Omit<CachedNewsData, 'timestamp'>, requestUrl?: string) => {
    try {
      if (!isOnline && requestUrl) {
        addFailedRequest(requestUrl);
        return;
      }

      setCache((prevCache) => {
        // Check cache size limit
        if (Object.keys(prevCache).length >= MAX_CACHE_ENTRIES) {
          // Remove oldest entry
          const entries = Object.entries(prevCache);
          entries.sort(([, a], [, b]) => a.timestamp - b.timestamp);
          const [oldestKey] = entries[0];
          const { [oldestKey]: _, ...rest } = prevCache;
          return {
            ...rest,
            [company]: {
              ...data,
              timestamp: Date.now(),
            },
          };
        }

        return {
          ...prevCache,
          [company]: {
            ...data,
            timestamp: Date.now(),
          },
        };
      });

      // Store in browser cache for offline access
      if ('caches' in window) {
        caches.open('news-cache').then(cache => {
          const cacheData = {
            company,
            data: {
              ...data,
              timestamp: Date.now(),
            },
          };
          cache.put(`/api/news/${company}`, new Response(JSON.stringify(cacheData)));
        });
      }
    } catch (error) {
      console.error('Error setting news cache:', error);
      if (requestUrl) {
        addFailedRequest(requestUrl);
      }
    }
  };

  const setRevalidating = (company: string, isRevalidating: boolean, error?: string) => {
    try {
      setCache((prevCache) => {
        if (!prevCache[company]) return prevCache;

        return {
          ...prevCache,
          [company]: {
            ...prevCache[company],
            isRevalidating,
            lastError: error,
          },
        };
      });
    } catch (error) {
      console.error('Error setting revalidation status:', error);
    }
  };

  return {
    getCachedNews,
    setCachedNews,
    setRevalidating,
    isOnline,
  };
}