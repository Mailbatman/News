import { useState, useEffect } from 'react';
import { NewsArticle } from '@/types/news';
import { useNewsCache } from './useNewsCache';

interface AnalysisPoint {
  positivePoints: Array<{
    impact: string;
    confidence: "High" | "Medium" | "Low";
    cause?: string;
    effect?: string;
  }>;
  negativePoints: Array<{
    impact: string;
    confidence: "High" | "Medium" | "Low";
    cause?: string;
    effect?: string;
  }>;
  neutralPoints: Array<{
    observation: string;
    confidence: "High" | "Medium" | "Low";
  }>;
  businessImpact: Array<{
    impact: string;
    confidence: "High" | "Medium" | "Low";
    cause?: string;
    effect?: string;
  }>;
  marketImpact: Array<{
    impact: string;
    confidence: "High" | "Medium" | "Low";
    cause?: string;
    effect?: string;
  }>;
}

interface NewsStreamState {
  articles: NewsArticle[];
  analysis: AnalysisPoint;
  isLoading: boolean;
  error: string | null;
  isStale?: boolean;
}

const initialAnalysis: AnalysisPoint = {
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
    isLoading: false, // Changed to false initially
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
      
      // Update cache with fresh data
      setCachedNews(company, {
        articles: data.articles,
        analysis: data.analysis,
      });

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
          articles: cachedData.articles,
          analysis: cachedData.analysis,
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

  return state;
}