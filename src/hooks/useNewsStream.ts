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

export function useNewsStream(company: string, dateRange?: string) {
  const { getCachedNews, setCachedNews, setRevalidating } = useNewsCache();
  const [state, setState] = useState<NewsStreamState>({
    articles: [],
    analysis: initialAnalysis,
    isLoadingArticles: false,
    isLoadingAnalysis: false,
    articlesError: null,
    analysisError: null,
  });

  const refetchAnalysis = async () => {
    if (!company || !state.articles.length) return;
    
    setState(prev => ({ ...prev, isLoadingAnalysis: true, analysisError: null }));
    
    try {
      const response = await fetch(`/api/news/analysis`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          company,
          articles: state.articles,
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch analysis: ${response.statusText}`);
      }

      const data = await response.json();
      const analysis = data.analysis || initialAnalysis;
      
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
      const articles = Array.isArray(data.articles) ? data.articles : [];
      const analysis = data.analysis || initialAnalysis;
      
      setCachedNews(company, {
        articles,
        analysis,
      });

      setState(prev => ({
        ...prev,
        articles,
        analysis,
        isLoadingArticles: false,
        isLoadingAnalysis: false,
        articlesError: null,
        analysisError: null,
        isStale: false,
      }));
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
        // Immediately return cached data
        setState({
          articles: cachedData.articles || [],
          analysis: cachedData.analysis || initialAnalysis,
          isLoadingArticles: false,
          isLoadingAnalysis: false,
          articlesError: null,
          analysisError: null,
          isStale,
        });

        // If data is stale, revalidate in the background
        if (isStale && !cachedData.isRevalidating) {
          setRevalidating(company, true);
          refetchArticles();
        }
      } else {
        // No cache available, fetch fresh data
        refetchArticles();
      }
    };

    loadData();
  }, [company, dateRange]);

  return {
    ...state,
    refetchArticles,
    refetchAnalysis,
  };
}