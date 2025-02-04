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
  const [state, setState] = useState<NewsStreamState>({
    articles: [],
    analysis: initialAnalysis,
    isLoading: false,
    error: null,
  });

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

      setState({
        articles: data.articles,
        analysis: data.analysis,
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
    }
  };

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

  useEffect(() => {
    if (!company) return;

    const controller = new AbortController();
    const { signal } = controller;

    // Always fetch fresh data
    fetchFreshData(signal);

    return () => {
      controller.abort();
    };
  }, [company, dateRange]);

  return {
    ...state,
    refetch
  };
}