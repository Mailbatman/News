import { useState } from 'react';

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

export function useExplanationCache() {
  const [cache, setCache] = useState<ExplanationCache>({});

  const getCachedExplanation = (cacheKey: string) => {
    const cachedData = cache[cacheKey];
    if (!cachedData) {
      return { data: null, isStale: false };
    }

    const age = Date.now() - cachedData.timestamp;
    const isStale = age > CACHE_DURATION;

    return {
      data: cachedData,
      isStale,
    };
  };

  const setCachedExplanation = (cacheKey: string, data: Omit<CachedExplanationData, 'timestamp'>) => {
    setCache((prevCache) => ({
      ...prevCache,
      [cacheKey]: {
        ...data,
        timestamp: Date.now(),
      },
    }));
  };

  const setRevalidating = (cacheKey: string, isRevalidating: boolean) => {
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
  };

  return {
    getCachedExplanation,
    setCachedExplanation,
    setRevalidating,
  };
}