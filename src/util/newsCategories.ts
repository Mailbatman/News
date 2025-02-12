import { NewsArticle, NewsCategory } from "@/types/news";

const categoryKeywords = {
  'Financial Results': [
    'earnings', 'revenue', 'profit', 'financial results', 'quarterly results',
    'annual report', 'fiscal', 'performance', 'financial statement', 'balance sheet'
  ],
  'M&A': [
    'acquisition', 'merger', 'takeover', 'buyout', 'consolidation',
    'deal', 'purchase', 'acquire', 'merge', 'acquisition target'
  ],
  'Leadership Changes': [
    'ceo', 'executive', 'appoints', 'leadership', 'management',
    'board', 'director', 'chief', 'president', 'resignation'
  ],
  'Product Launch': [
    'launch', 'new product', 'release', 'unveils', 'introduces',
    'announcement', 'debut', 'innovation', 'rollout', 'showcase'
  ],
  'Market Strategy': [
    'strategy', 'expansion', 'growth', 'market share', 'competitive',
    'initiative', 'plan', 'restructuring', 'transformation', 'development'
  ],
  'Regulatory': [
    'regulation', 'compliance', 'legal', 'lawsuit', 'settlement',
    'investigation', 'regulatory', 'approval', 'patent', 'license'
  ],
  'Partnerships': [
    'partnership', 'collaboration', 'alliance', 'joint venture', 'agreement',
    'deal', 'contract', 'cooperation', 'strategic partnership', 'signs'
  ],
  'Industry Trends': [
    'trend', 'industry', 'market trend', 'sector', 'outlook',
    'forecast', 'analysis', 'report', 'study', 'research'
  ]
};

export function categorizeNews(article: Partial<NewsArticle>): NewsCategory {
  const content = `${article.title} ${article.description}`.toLowerCase();
  
  for (const [category, keywords] of Object.entries(categoryKeywords)) {
    if (keywords.some(keyword => content.includes(keyword.toLowerCase()))) {
      return category as NewsCategory;
    }
  }
  
  return 'Other';
}

export function calculateRelevanceScore(article: Partial<NewsArticle>): number {
  let score = 0;
  const content = `${article.title} ${article.description}`.toLowerCase();
  
  // Base score for content completeness (30%)
  if (article.title) score += 0.15;
  if (article.description) score += 0.15;
  
  // Content quality score (20%)
  const contentLength = content.length;
  if (contentLength > 100) score += 0.05;
  if (contentLength > 200) score += 0.05;
  if (contentLength > 400) score += 0.05;
  if (contentLength > 800) score += 0.05;
  
  // Source credibility score (25%)
  const credibilityTiers = {
    tier1: ['reuters.com', 'bloomberg.com', 'wsj.com', 'ft.com'],
    tier2: ['cnbc.com', 'forbes.com', 'businesswire.com', 'marketwatch.com'],
    tier3: ['yahoo.com', 'seeking-alpha.com', 'investing.com']
  };
  
  if (article.url) {
    if (credibilityTiers.tier1.some(domain => article.url?.includes(domain))) {
      score += 0.25;
    } else if (credibilityTiers.tier2.some(domain => article.url?.includes(domain))) {
      score += 0.15;
    } else if (credibilityTiers.tier3.some(domain => article.url?.includes(domain))) {
      score += 0.10;
    }
  }
  
  // Freshness score (25%)
  if (article.publishedAt) {
    const age = Date.now() - new Date(article.publishedAt).getTime();
    const hourInMs = 60 * 60 * 1000;
    const dayInMs = 24 * hourInMs;
    
    if (age < 6 * hourInMs) score += 0.25;
    else if (age < dayInMs) score += 0.20;
    else if (age < 3 * dayInMs) score += 0.15;
    else if (age < 7 * dayInMs) score += 0.10;
  }
  
  return Math.min(1, score);
}

export function filterArticles(
  articles: NewsArticle[],
  filters: {
    categories?: NewsCategory[];
    searchTerm?: string;
  }
): NewsArticle[] {
  return articles.filter(article => {
    // Filter by categories
    if (filters.categories?.length && !filters.categories.includes(article.category)) {
      return false;
    }
    
    // Filter by search term
    if (filters.searchTerm) {
      const searchContent = `${article.title} ${article.description}`.toLowerCase();
      if (!searchContent.includes(filters.searchTerm.toLowerCase())) {
        return false;
      }
    }
    
    return true;
  });
}