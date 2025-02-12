import { useState, useEffect } from 'react';
import { NewsArticle } from '@/types/news';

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
}

interface NewsCache {
  [key: string]: CachedNewsData;
}

const CACHE_DURATION = 30 * 60 * 1000; // 30 minutes in milliseconds
const MAX_CACHE_ENTRIES = 50; // Maximum number of companies to cache
const CLEANUP_INTERVAL = 5 * 60 * 1000; // Run cleanup every 5 minutes
const MAX_ARTICLES_PER_COMPANY = 20; // Maximum number of articles to cache per company

export function useNewsCache() {
  const [cache, setCache] = useState<NewsCache>({});

  // Cleanup old cache entries
  useEffect(() => {
    const cleanup = () => {
      setCache((prevCache) => {
        const now = Date.now();
        const newCache: NewsCache = {};
        
        // Keep only non-stale entries
        Object.entries(prevCache)
          .filter(([_, data]) => now - data.timestamp <= CACHE_DURATION)
          .forEach(([key, data]) => {
            newCache[key] = data;
          });
        
        return newCache;
      });
    };

    const interval = setInterval(cleanup, CACHE_DURATION);
    return () => clearInterval(interval);
  }, []);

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
      const isStale = age > CACHE_DURATION;

      return {
        data: cachedData,
        isStale,
      };
    } catch (error) {
      console.error('Error reading from news cache:', error);
      return { data: null, isStale: false };
    }
  };

  const setCachedNews = (company: string, data: Omit<CachedNewsData, 'timestamp'>) => {
    try {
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
    } catch (error) {
      console.error('Error setting news cache:', error);
    }
  };

  const setRevalidating = (company: string, isRevalidating: boolean) => {
    try {
      setCache((prevCache) => {
        if (!prevCache[company]) return prevCache;

        return {
          ...prevCache,
          [company]: {
            ...prevCache[company],
            isRevalidating,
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
  };
}