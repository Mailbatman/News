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
  
  // Score based on content length and completeness
  if (article.title) score += 0.2;
  if (article.description) score += 0.2;
  if (content.length > 100) score += 0.1;
  if (content.length > 200) score += 0.1;
  
  // Score based on source credibility (simplified version)
  const credibleDomains = ['reuters.com', 'bloomberg.com', 'wsj.com', 'ft.com', 'cnbc.com'];
  if (article.url && credibleDomains.some(domain => article.url.includes(domain))) {
    score += 0.2;
  }
  
  // Score based on freshness
  if (article.publishedAt) {
    const age = Date.now() - new Date(article.publishedAt).getTime();
    const dayInMs = 24 * 60 * 60 * 1000;
    if (age < dayInMs) score += 0.2;
    else if (age < 3 * dayInMs) score += 0.1;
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