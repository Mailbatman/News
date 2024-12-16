'use client';

import { useState, useEffect } from 'react';
import { Alert, AlertDescription } from "@/components/ui/alert";
import { MaterialCard } from "@/components/ui/material-card";
import { MaterialButton } from "@/components/ui/material-button";
import { Skeleton } from "@/components/ui/skeleton";
import { NewsFilters } from "@/components/NewsFilters";
import { NewsArticle, NewsFilters as NewsFiltersType } from "@/types/news";
import { filterArticles } from "@/util/newsCategories";
import { Badge } from "@/components/ui/badge";

interface AnalysisPoint {
  positivePoints: string[];
  negativePoints: string[];
  neutralPoints: string[];
  businessImpact: string[];
  marketImpact: string[];
}

interface NewsAnalysisProps {
  company: string;
  articles?: NewsArticle[];
  analysis: AnalysisPoint;
  isLoading?: boolean;
}

interface AnalysisSectionProps {
  title: string;
  icon: string;
  points: string[];
  color: "primary" | "secondary" | "error";
  bgColor: string;
  isLoading: boolean;
}

const AnalysisSection = ({ 
  title, 
  icon,
  points,
  color,
  bgColor,
  isLoading
}: AnalysisSectionProps) => (
  <MaterialCard elevation="low" className={`overflow-hidden ${bgColor}`}>
    <div className="p-4">
      <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
        <span className="text-xl">{icon}</span>
        {title}
      </h3>
      <ul className="space-y-2">
        {isLoading ? (
          <>
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-[90%]" />
            <Skeleton className="h-4 w-[80%]" />
          </>
        ) : points && points.length > 0 ? (
          points.map((point, pointIndex) => (
            <li key={pointIndex} className="text-sm flex gap-2 items-start">
              <span className="mt-1">•</span>
              {point.startsWith('http') ? (
                <div className="flex items-center gap-2">
                  <MaterialButton
                    variant="text"
                    color={color}
                    size="small"
                    onClick={() => window.open(point, '_blank')}
                  >
                    {new URL(point).hostname.replace('www.', '')}
                  </MaterialButton>
                </div>
              ) : (
                <span>{point}</span>
              )}
            </li>
          ))
        ) : (
          <li className="text-muted-foreground text-sm">No points available</li>
        )}
      </ul>
    </div>
  </MaterialCard>
);

export function NewsAnalysis({ company, articles = [], analysis, isLoading = false }: NewsAnalysisProps) {
  const [filters, setFilters] = useState<NewsFiltersType>({
    categories: [],
    dateRange: 'week',
    minRelevanceScore: 0,
    searchTerm: ''
  });

  // Apply filters to the articles
  const filteredArticles = filterArticles(articles, filters);

  // Re-fetch articles when date range changes
  useEffect(() => {
    if (company) {
      const fetchNews = async () => {
        try {
          const response = await fetch(`/api/news?company=${encodeURIComponent(company)}&dateRange=${filters.dateRange}`);
          if (!response.ok) throw new Error('Failed to fetch news');
          // The response is handled by the parent component
        } catch (error) {
          console.error('Error fetching news:', error);
        }
      };
      fetchNews();
    }
  }, [company, filters.dateRange]);

  if ((!analysis || Object.keys(analysis).length === 0) && !isLoading) {
    return (
      <MaterialCard elevation="medium" className="p-6">
        <Alert>
          <AlertDescription>
            No news articles found for the selected company. Please try a different company or check back later.
          </AlertDescription>
        </Alert>
      </MaterialCard>
    );
  }

  const safeAnalysis = {
    positivePoints: Array.isArray(analysis?.positivePoints) ? analysis.positivePoints : [],
    negativePoints: Array.isArray(analysis?.negativePoints) ? analysis.negativePoints : [],
    neutralPoints: Array.isArray(analysis?.neutralPoints) ? analysis.neutralPoints : [],
    businessImpact: Array.isArray(analysis?.businessImpact) ? analysis.businessImpact : [],
    marketImpact: Array.isArray(analysis?.marketImpact) ? analysis.marketImpact : [],
  };

  const hasNoContent = !isLoading && Object.values(safeAnalysis).every(arr => arr.length === 0);
  if (hasNoContent) {
    return (
      <MaterialCard elevation="medium" className="p-6">
        <Alert>
          <AlertDescription>
            No analysis points available. This might be due to insufficient news content or an analysis error.
          </AlertDescription>
        </Alert>
      </MaterialCard>
    );
  }

  const sentimentSections = [
    { 
      title: "Positive Sentiment",
      icon: "↗",
      points: safeAnalysis.positivePoints,
      color: "primary",
      bgColor: "bg-green-50"
    },
    { 
      title: "Negative Sentiment",
      icon: "↘", 
      points: safeAnalysis.negativePoints,
      color: "error",
      bgColor: "bg-red-50"
    },
    { 
      title: "Neutral Observations",
      icon: "→",
      points: safeAnalysis.neutralPoints,
      color: "secondary",
      bgColor: "bg-gray-50"
    },
  ];

  const impactSections = [
    { 
      title: "Business Impact",
      icon: "⚡",
      points: safeAnalysis.businessImpact,
      color: "primary",
      bgColor: "bg-blue-50"
    },
    { 
      title: "Market Impact",
      icon: "📊",
      points: safeAnalysis.marketImpact,
      color: "secondary",
      bgColor: "bg-purple-50"
    },
  ];

  return (
    <div className="space-y-6">
      <NewsFilters onFiltersChange={setFilters} />
      
      {/* News Articles */}
      <MaterialCard elevation="medium" className="p-6">
        <h2 className="text-xl font-semibold mb-4">Latest News</h2>
        <div className="space-y-4">
          {filteredArticles.map((article, index) => (
            <MaterialCard key={index} className="p-4">
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{article.category}</Badge>
                  <Badge variant="outline">
                    Score: {article.relevanceScore.toFixed(1)}
                  </Badge>
                </div>
                <h3 className="font-semibold">
                  <a href={article.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                    {article.title}
                  </a>
                </h3>
                <p className="text-sm text-gray-600">{article.description}</p>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <span>{article.source}</span>
                  <span>•</span>
                  <span>{new Date(article.publishedAt).toLocaleDateString()}</span>
                </div>
              </div>
            </MaterialCard>
          ))}
          {filteredArticles.length === 0 && (
            <Alert>
              <AlertDescription>
                No articles match the current filters. Try adjusting your filter criteria.
              </AlertDescription>
            </Alert>
          )}
        </div>
      </MaterialCard>

      {/* Analysis */}
      <MaterialCard elevation="medium" className="p-6">
        <div className="space-y-6">
          {/* Summarized News */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Summarised News</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {sentimentSections.map((section, index) => (
                <AnalysisSection 
                  key={index}
                  title={section.title}
                  icon={section.icon}
                  points={section.points}
                  color={section.color as "primary" | "secondary" | "error"}
                  bgColor={section.bgColor}
                  isLoading={isLoading}
                />
              ))}
            </div>
          </div>

          {/* Business and Market Impact */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Business and Market Impact</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {impactSections.map((section, index) => (
                <AnalysisSection 
                  key={index}
                  title={section.title}
                  icon={section.icon}
                  points={section.points}
                  color={section.color as "primary" | "secondary" | "error"}
                  bgColor={section.bgColor}
                  isLoading={isLoading}
                />
              ))}
            </div>
          </div>
        </div>
      </MaterialCard>
    </div>
  );
}