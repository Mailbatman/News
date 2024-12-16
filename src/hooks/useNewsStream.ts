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
      try {
        const queryParams = new URLSearchParams({
          company: company,
          ...(dateRange && { dateRange }),
        });

        const response = await fetch(`/api/news?${queryParams}`, {
          signal,
          headers: {
            'Accept': 'text/event-stream',
            'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
            'Pragma': 'no-cache',
            'Connection': 'keep-alive',
          },
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const reader = response.body?.getReader();
        if (!reader) {
          throw new Error('ReadableStream not supported');
        }

        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          
          // Process all complete lines
          buffer = lines.pop() || ''; // Keep the last incomplete line in the buffer
          
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const data = JSON.parse(line.slice(6));
                
                if (data.type === 'articles') {
                  setState(prev => ({
                    ...prev,
                    articles: data.data,
                  }));
                } else if (data.type === 'analysis') {
                  setState(prev => ({
                    ...prev,
                    analysis: {
                      positivePoints: [...prev.analysis.positivePoints, ...(data.data.positivePoints || [])],
                      negativePoints: [...prev.analysis.negativePoints, ...(data.data.negativePoints || [])],
                      neutralPoints: [...prev.analysis.neutralPoints, ...(data.data.neutralPoints || [])],
                      businessImpact: [...prev.analysis.businessImpact, ...(data.data.businessImpact || [])],
                      marketImpact: [...prev.analysis.marketImpact, ...(data.data.marketImpact || [])],
                    }
                  }));
                } else if (data.type === 'done') {
                  setState(prev => ({ ...prev, isLoading: false }));
                }
              } catch (e) {
                console.error('Error parsing SSE data:', e);
              }
            }
          }
        }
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