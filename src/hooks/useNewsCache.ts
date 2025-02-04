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

// Cache is temporarily disabled for troubleshooting
export function useNewsCache() {
  const getCachedNews = (company: string) => {
    // Always return null to disable caching
    return { data: null, isStale: false };
  };

  const setCachedNews = (company: string, data: Omit<CachedNewsData, 'timestamp'>) => {
    // No-op while caching is disabled
    return;
  };

  const setRevalidating = (company: string, isRevalidating: boolean) => {
    // No-op while caching is disabled
    return;
  };

  return {
    getCachedNews,
    setCachedNews,
    setRevalidating,
  };
}