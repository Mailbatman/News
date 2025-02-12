import { useState, useEffect } from 'react';

interface ExplanationData {
  executiveSummary: {
    overview: string;
    strategicSignificance: string;
    stakeholderImplications: string;
  };
  analyticalBreakdown: {
    positiveDevelopments: string[];
    risksAndChallenges: string[];
    neutralFactors: string[];
  };
  businessImpactAnalysis: {
    operationalImplications: string[];
    strategicShifts: string[];
    quantifiableOutcomes: string[];
  };
  marketContext: {
    marketTrends: string[];
    competitiveImplications: string[];
    industryRamifications: string[];
  };
  strategicOutlook: {
    keyMetrics: string[];
    potentialScenarios: string[];
    criticalFactors: string[];
  };
}

interface CachedExplanationData {
  explanation: ExplanationData;
  timestamp: number;
  isRevalidating?: boolean;
}

interface ExplanationCache {
  [key: string]: CachedExplanationData;
}

const CACHE_DURATION = 30 * 60 * 1000; // 30 minutes in milliseconds
const MAX_CACHE_ENTRIES = 50; // Maximum number of explanations to cache

export function useExplanationCache() {
  const [cache, setCache] = useState<ExplanationCache>({});

  // Cleanup old cache entries
  useEffect(() => {
    const cleanup = () => {
      setCache((prevCache) => {
        const now = Date.now();
        const newCache: ExplanationCache = {};
        
        // Keep only non-stale entries
        Object.entries(prevCache)
          .filter(([_, data]) => now - data.timestamp <= CACHE_DURATION)
          .forEach(([key, data]) => {
            newCache[key] = data;
          });
        
        return newCache;
      });
    };

    const interval = setInterval(cleanup, CACHE_DURATION);
    return () => clearInterval(interval);
  }, []);

  const validateExplanationData = (data: ExplanationData): boolean => {
    try {
      const { executiveSummary, analyticalBreakdown, businessImpactAnalysis, marketContext, strategicOutlook } = data;
      
      // Check if all required sections exist
      if (!executiveSummary || !analyticalBreakdown || !businessImpactAnalysis || 
          !marketContext || !strategicOutlook) {
        return false;
      }

      // Check if arrays are actually arrays
      const arrays = [
        analyticalBreakdown.positiveDevelopments,
        analyticalBreakdown.risksAndChallenges,
        analyticalBreakdown.neutralFactors,
        businessImpactAnalysis.operationalImplications,
        businessImpactAnalysis.strategicShifts,
        businessImpactAnalysis.quantifiableOutcomes,
        marketContext.marketTrends,
        marketContext.competitiveImplications,
        marketContext.industryRamifications,
        strategicOutlook.keyMetrics,
        strategicOutlook.potentialScenarios,
        strategicOutlook.criticalFactors
      ];

      return arrays.every(arr => Array.isArray(arr));
    } catch (error) {
      console.error('Error validating explanation data:', error);
      return false;
    }
  };

  const getCachedExplanation = (cacheKey: string) => {
    try {
      const cachedData = cache[cacheKey];
      if (!cachedData) {
        return { data: null, isStale: false };
      }

      // Validate cached data structure
      if (!cachedData.explanation || !validateExplanationData(cachedData.explanation)) {
        console.error('Invalid cache data structure for key:', cacheKey);
        return { data: null, isStale: false };
      }

      const age = Date.now() - cachedData.timestamp;
      const isStale = age > CACHE_DURATION;

      return {
        data: cachedData,
        isStale,
      };
    } catch (error) {
      console.error('Error reading from explanation cache:', error);
      return { data: null, isStale: false };
    }
  };

  const setCachedExplanation = (cacheKey: string, data: Omit<CachedExplanationData, 'timestamp'>) => {
    try {
      if (!validateExplanationData(data.explanation)) {
        console.error('Invalid explanation data structure');
        return;
      }

      setCache((prevCache) => {
        // Check cache size limit
        if (Object.keys(prevCache).length >= MAX_CACHE_ENTRIES) {
          // Remove oldest entry
          const entries = Object.entries(prevCache);
          entries.sort(([, a], [, b]) => a.timestamp - b.timestamp);
          const [oldestKey] = entries[0];
          const { [oldestKey]: _, ...rest } = prevCache;
          return {
            ...rest,
            [cacheKey]: {
              ...data,
              timestamp: Date.now(),
            },
          };
        }

        return {
          ...prevCache,
          [cacheKey]: {
            ...data,
            timestamp: Date.now(),
          },
        };
      });
    } catch (error) {
      console.error('Error setting explanation cache:', error);
    }
  };

  const setRevalidating = (cacheKey: string, isRevalidating: boolean) => {
    try {
      setCache((prevCache) => {
        if (!prevCache[cacheKey]) return prevCache;

        return {
          ...prevCache,
          [cacheKey]: {
            ...prevCache[cacheKey],
            isRevalidating,
          },
        };
      });
    } catch (error) {
      console.error('Error setting revalidation status:', error);
    }
  };

  return {
    getCachedExplanation,
    setCachedExplanation,
    setRevalidating,
  };
}