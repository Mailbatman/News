import { useState, useEffect } from 'react';
import { NewsArticle } from '@/types/news';
import { useNewsCache } from './useNewsCache';

import { NewsAnalysis } from '@/types/news';

interface NewsStreamState {
  articles: NewsArticle[];
  analysis: NewsAnalysis;
  isLoadingArticles: boolean;
  isLoadingAnalysis: boolean;
  articlesError: string | null;
  analysisError: string | null;
  isStale?: boolean;
}

const initialAnalysis: NewsAnalysis = {
  positivePoints: [],
  negativePoints: [],
  neutralPoints: [],
  businessImpact: [],
  marketImpact: [],
};

// Debounce utility
const debounce = (func: Function, wait: number) => {
  let timeout: NodeJS.Timeout;
  return (...args: any[]) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

export function useNewsStream(company: string, dateRange?: string) {
  // Add request tracking
  const [pendingRequest, setPendingRequest] = useState<AbortController | null>(null);
  const { getCachedNews, setCachedNews, setRevalidating } = useNewsCache();
  const [state, setState] = useState<NewsStreamState>({
    articles: [],
    analysis: initialAnalysis,
    isLoadingArticles: false,
    isLoadingAnalysis: false,
    articlesError: null,
    analysisError: null,
  });

  const fetchArticles = async () => {
    if (!company) return null;
    
    const queryParams = new URLSearchParams({
      company: company,
      ...(dateRange && { dateRange }),
    });

    const response = await fetch(`/api/news?${queryParams}`, {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
        'Pragma': 'no-cache',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch articles: ${response.statusText}`);
    }

    const data = await response.json();
    return Array.isArray(data.articles) ? data.articles : [];
  };

  const fetchAnalysis = async (articles: NewsArticle[]) => {
    if (!company || !articles.length) return null;

    const response = await fetch(`/api/news/analysis`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        company,
        articles,
      }),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch analysis: ${response.statusText}`);
    }

    const data = await response.json();
    return data.analysis || initialAnalysis;
  };

  const refetchAnalysis = async () => {
    if (!company || !state.articles.length) return;
    
    setState(prev => ({ ...prev, isLoadingAnalysis: true, analysisError: null }));
    
    try {
      const analysis = await fetchAnalysis(state.articles);
      
      setState(prev => ({
        ...prev,
        analysis,
        isLoadingAnalysis: false,
        analysisError: null,
      }));

      // Update cache with new analysis
      setCachedNews(company, {
        articles: state.articles,
        analysis,
      });
    } catch (error: any) {
      setState(prev => ({
        ...prev,
        analysisError: error.message,
        isLoadingAnalysis: false,
      }));
    }
  };

  const refetchArticles = async () => {
    if (!company) return;
    
    setState(prev => ({ 
      ...prev, 
      isLoadingArticles: true, 
      articlesError: null,
      isLoadingAnalysis: true,
      analysisError: null 
    }));
    
    try {
      // Fetch articles and analysis in parallel
      const articlesPromise = fetchArticles();
      
      // Wait for articles first
      const articles = await articlesPromise;
      
      if (!articles) {
        throw new Error('No articles received');
      }

      // Update state with articles immediately
      setState(prev => ({
        ...prev,
        articles,
        isLoadingArticles: false,
        articlesError: null,
      }));

      // Then fetch analysis
      try {
        const analysis = await fetchAnalysis(articles);
        
        setState(prev => ({
          ...prev,
          analysis: analysis || initialAnalysis,
          isLoadingAnalysis: false,
          analysisError: null,
          isStale: false,
        }));

        setCachedNews(company, {
          articles,
          analysis: analysis || initialAnalysis,
        });
      } catch (analysisError: any) {
        setState(prev => ({
          ...prev,
          analysisError: analysisError.message,
          isLoadingAnalysis: false,
        }));
      }

    } catch (error: any) {
      setState(prev => ({
        ...prev,
        articlesError: error.message,
        isLoadingArticles: false,
        isLoadingAnalysis: false,
      }));
    } finally {
      setRevalidating(company, false);
    }
  };

  useEffect(() => {
    if (!company) return;

    const loadData = async () => {
      // Try to get data from cache
      const { data: cachedData, isStale } = getCachedNews(company);

      if (cachedData) {
        // Set initial state with cached data
        setState({
          articles: cachedData.articles || [],
          analysis: cachedData.analysis || initialAnalysis,
          isLoadingArticles: isStale,
          isLoadingAnalysis: isStale,
          articlesError: null,
          analysisError: null,
          isStale,
        });

        // Only revalidate if data is stale and not already revalidating
        if (isStale && !cachedData.isRevalidating) {
          setRevalidating(company, true);
          await refetchArticles();
        }
        // If data is not stale, we don't need to do anything else
        return;
      }

      // No cache available, fetch fresh data
      setState(prev => ({
        ...prev,
        isLoadingArticles: true,
        isLoadingAnalysis: true,
      }));
      await refetchArticles();
    };

    loadData();
  }, [company, dateRange]);

  return {
    ...state,
    refetchArticles,
    refetchAnalysis,
  };
}