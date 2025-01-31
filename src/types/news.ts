export interface NewsArticle {
  title: string;
  description: string;
  url: string;
  publishedAt: string;
  source: string;
  category: NewsCategory;
  relevanceScore: number;
  sentiment?: number;
  location?: string | null;
  industry?: string | null;
}

export type NewsCategory = 
  | 'Financial Results'
  | 'M&A'
  | 'Leadership Changes'
  | 'Product Launch'
  | 'Market Strategy'
  | 'Regulatory'
  | 'Partnerships'
  | 'Industry Trends'
  | 'Other';

export interface NewsFilters {
  categories: NewsCategory[];
  searchTerm: string;
  industry?: string;
  sentiment?: 'positive' | 'negative' | 'neutral';
  location?: string;
}

export interface BaseAnalysisPoint {
  confidence: "High" | "Medium" | "Low";
  cause?: string;
  effect?: string;
}

export interface ImpactAnalysisPoint extends BaseAnalysisPoint {
  impact: string;
}

export interface ObservationAnalysisPoint extends BaseAnalysisPoint {
  observation: string;
}

export type AnalysisPoint = ImpactAnalysisPoint | ObservationAnalysisPoint;

export interface NewsAnalysis {
  positivePoints: AnalysisPoint[];
  negativePoints: AnalysisPoint[];
  neutralPoints: AnalysisPoint[];
  businessImpact: AnalysisPoint[];
  marketImpact: AnalysisPoint[];
}

export interface NewsExplanation {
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