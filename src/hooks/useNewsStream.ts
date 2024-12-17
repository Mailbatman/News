import { useState, useEffect } from 'react';
import { NewsArticle } from '@/types/news';

interface AnalysisPoint {
  positivePoints: string[];
  negativePoints: string[];
  neutralPoints: string[];
  businessImpact: string[];
  marketImpact: string[];
}

interface NewsStreamState {
  articles: NewsArticle[];
  analysis: AnalysisPoint;
  isLoading: boolean;
  error: string | null;
}

const initialAnalysis: AnalysisPoint = {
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
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    if (!company) return;

    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    const controller = new AbortController();
    const { signal } = controller;

    const fetchNews = async () => {
    if (!company.trim()) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: 'Please enter a company name'
      }));
      return;
    }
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

    fetchNews();

    return () => {
      controller.abort();
    };
  }, [company, dateRange]);

  return state;
}