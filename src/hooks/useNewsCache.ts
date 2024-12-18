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

// Cache durations
const STALE_AFTER = 5 * 60 * 1000; // Data becomes stale after 5 minutes
const EXPIRES_AFTER = 30 * 60 * 1000; // Data expires completely after 30 minutes

export function useNewsCache() {
  const [cache, setCache] = useState<NewsCache>({});

  const getCachedNews = (company: string): { 
    data: CachedNewsData | null;
    isStale: boolean;
  } => {
    const cachedData = cache[company];
    if (!cachedData) return { data: null, isStale: false };

    const now = Date.now();
    const age = now - cachedData.timestamp;
    
    // Check if cache has expired completely
    if (age > EXPIRES_AFTER) {
      const newCache = { ...cache };
      delete newCache[company];
      setCache(newCache);
      return { data: null, isStale: false };
    }

    // Return data with stale flag if age is between STALE_AFTER and EXPIRES_AFTER
    return {
      data: cachedData,
      isStale: age > STALE_AFTER
    };
  };

  const setCachedNews = (company: string, data: Omit<CachedNewsData, 'timestamp'>) => {
    setCache(prevCache => ({
      ...prevCache,
      [company]: {
        ...data,
        timestamp: Date.now(),
      },
    }));
  };

  const setRevalidating = (company: string, isRevalidating: boolean) => {
    setCache(prevCache => ({
      ...prevCache,
      [company]: {
        ...prevCache[company],
        isRevalidating,
      },
    }));
  };

  return {
    getCachedNews,
    setCachedNews,
    setRevalidating,
  };
}