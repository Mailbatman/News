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

export function useNewsCache() {
  const [cache, setCache] = useState<NewsCache>({});

  const getCachedNews = (company: string) => {
    const cachedData = cache[company];
    if (!cachedData) {
      return { data: null, isStale: false };
    }

    const age = Date.now() - cachedData.timestamp;
    const isStale = age > CACHE_DURATION;

    return {
      data: cachedData,
      isStale,
    };
  };

  const setCachedNews = (company: string, data: Omit<CachedNewsData, 'timestamp'>) => {
    setCache((prevCache) => ({
      ...prevCache,
      [company]: {
        ...data,
        timestamp: Date.now(),
      },
    }));
  };

  const setRevalidating = (company: string, isRevalidating: boolean) => {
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
  };

  return {
    getCachedNews,
    setCachedNews,
    setRevalidating,
  };
}