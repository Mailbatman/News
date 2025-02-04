import { useState, useEffect } from 'react';
import { NewsArticle } from '@/types/news';
import { useNewsCache } from './useNewsCache';

import { NewsAnalysis } from '@/types/news';

interface NewsStreamState {
  articles: NewsArticle[];
  analysis: NewsAnalysis;
  isLoading: boolean;
  error: string | null;
  isStale?: boolean;
}

const initialAnalysis: NewsAnalysis = {
  positivePoints: [],
  negativePoints: [],
  neutralPoints: [],
  businessImpact: [],
  marketImpact: [],
};

export function useNewsStream(company: string, dateRange?: string) {
  const { getCachedNews, setCachedNews, setRevalidating } = useNewsCache();
  const [state, setState] = useState<NewsStreamState>({
    articles: [],
    analysis: initialAnalysis,
    isLoading: false,
    error: null,
  });

  const refetch = async () => {
    if (!company) return;
    
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    const controller = new AbortController();
    
    try {
      await fetchFreshData(controller.signal);
    } catch (error: any) {
      setState(prev => ({
        ...prev,
        error: error.message,
        isLoading: false,
      }));
    }
    
    return () => controller.abort();
  };

  // Function to fetch fresh data
  const fetchFreshData = async (signal: AbortSignal) => {
    if (!company?.trim()) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: 'Please enter a company name'
      }));
      return;
    }

    // Reset error state when starting a new fetch
    setState(prev => ({
      ...prev,
      isLoading: true,
      error: null
    }));

    try {
      const queryParams = new URLSearchParams({
        company: company,
        ...(dateRange && { dateRange }),
      });

      const response = await fetch(`/api/news?${queryParams}`, {
        signal,
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
          'Pragma': 'no-cache',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      // Ensure we have arrays even if the API returns null/undefined
      const articles = Array.isArray(data.articles) ? data.articles : [];
      const analysis = data.analysis || initialAnalysis;
      
      // Update cache with fresh data
      setCachedNews(company, {
        articles,
        analysis,
      });

      setState({
        articles,
        analysis,
        isLoading: false,
        error: null,
        isStale: false,
      });
    } catch (error: any) {
      if (error.name === 'AbortError') {
        return; // Request was aborted, ignore
      }
      setState(prev => ({
        ...prev,
        error: error.message,
        isLoading: false,
      }));
    } finally {
      setRevalidating(company, false);
    }
  };

  useEffect(() => {
    if (!company) return;

    const controller = new AbortController();
    const { signal } = controller;

    const loadData = async () => {
      // Try to get data from cache
      const { data: cachedData, isStale } = getCachedNews(company);

      if (cachedData) {
        // Immediately return cached data
        setState({
          articles: cachedData.articles || [],
          analysis: cachedData.analysis || initialAnalysis,
          isLoading: false,
          error: null,
          isStale,
        });

        // If data is stale, revalidate in the background
        if (isStale && !cachedData.isRevalidating) {
          setRevalidating(company, true);
          fetchFreshData(signal);
        }
      } else {
        // No cache available, fetch fresh data
        setState(prev => ({ ...prev, isLoading: true, error: null }));
        await fetchFreshData(signal);
      }
    };

    loadData();

    return () => {
      controller.abort();
    };
  }, [company, dateRange]);

  return {
    ...state,
    refetch
  };
}