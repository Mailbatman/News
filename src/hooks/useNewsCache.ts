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
}

interface NewsCache {
  [key: string]: CachedNewsData;
}

const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes in milliseconds

export function useNewsCache() {
  const [cache, setCache] = useState<NewsCache>({});

  const getCachedNews = (company: string): CachedNewsData | null => {
    const cachedData = cache[company];
    if (!cachedData) return null;

    const isExpired = Date.now() - cachedData.timestamp > CACHE_DURATION;
    if (isExpired) {
      // Remove expired cache entry
      const newCache = { ...cache };
      delete newCache[company];
      setCache(newCache);
      return null;
    }

    return cachedData;
  };

  const setCachedNews = (company: string, data: CachedNewsData) => {
    setCache(prevCache => ({
      ...prevCache,
      [company]: {
        ...data,
        timestamp: Date.now(),
      },
    }));
  };

  return {
    getCachedNews,
    setCachedNews,
  };
}