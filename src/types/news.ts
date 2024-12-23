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

export interface AnalysisPoint {
  positivePoints: string[];
  negativePoints: string[];
  neutralPoints: string[];
  businessImpact: string[];
  marketImpact: string[];
}