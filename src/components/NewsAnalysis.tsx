import { useState } from 'react';
import { PDFDownloadLink } from '@react-pdf/renderer';
import { NewsExplanationSection } from './NewsExplanationSection';
import { NewsPDFDocument } from './NewsPDF';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { MaterialCard } from "@/components/ui/material-card";
import { MaterialButton } from "@/components/ui/material-button";
import { Skeleton } from "@/components/ui/skeleton";
import { NewsFilters } from "@/components/NewsFilters";
import { NewsArticle, NewsFilters as NewsFiltersType } from "@/types/news";
import { filterArticles } from "@/util/newsCategories";
import { Badge } from "@/components/ui/badge";
import { useNewsStream } from "@/hooks/useNewsStream";
import { AlertCircle, RefreshCcw, FileDown, BookOpen } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface NewsAnalysisProps {
  company: string;
  dateRange?: string;
}

interface AnalysisPoint {
  impact?: string;
  observation?: string;
  confidence: "High" | "Medium" | "Low";
  cause?: string;
  effect?: string;
}

interface AnalysisSectionProps {
  title: string;
  icon: string;
  points: AnalysisPoint[];
  color: "primary" | "secondary" | "error" | "warning" | "success";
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
  <MaterialCard elevation="low" className={`overflow-hidden ${bgColor} transition-all duration-200 hover:shadow-md`}>
    <div className="p-4">
      <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
        <span className="text-xl">{icon}</span>
        {title}
      </h3>
      <ul className="space-y-4">
        {isLoading ? (
          <>
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-[90%]" />
            <Skeleton className="h-4 w-[80%]" />
          </>
        ) : points && points.length > 0 ? (
          points.map((point, pointIndex) => (
            <li key={pointIndex} className="space-y-2 transition-all duration-200 hover:bg-white/50 p-2 rounded-md">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">
                  {point.impact || point.observation}
                </span>
                <Badge variant="outline" className={
                  point.confidence === 'High' ? 'bg-green-100 text-green-800' :
                  point.confidence === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-gray-100 text-gray-800'
                }>
                  {point.confidence}
                </Badge>
              </div>
              {(point.cause || point.effect) && (
                <div className="text-sm text-gray-600 pl-4 border-l-2 border-gray-200">
                  {point.cause && (
                    <div className="flex gap-2">
                      <span className="font-medium">Cause:</span>
                      <span>{point.cause}</span>
                    </div>
                  )}
                  {point.effect && (
                    <div className="flex gap-2">
                      <span className="font-medium">Effect:</span>
                      <span>{point.effect}</span>
                    </div>
                  )}
                </div>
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

export function NewsAnalysis({ company, dateRange }: NewsAnalysisProps) {
  const { articles, analysis, isLoading, error, isStale, refetch } = useNewsStream(company, dateRange);
  const [filters, setFilters] = useState<NewsFiltersType>({
    categories: [],
    searchTerm: ''
  });
  const [explanation, setExplanation] = useState<any | null>(null);
  const [isExplaining, setIsExplaining] = useState(false);
  const [explanationError, setExplanationError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("analysis");

  const handleExplainClick = async () => {
    if (explanation) {
      setActiveTab("explanation");
      return;
    }

    setIsExplaining(true);
    setExplanationError(null);
    
    try {
      const response = await fetch('/api/explain-news', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ analysis: safeAnalysis }),
      });
      
      if (!response.ok) {
        throw new Error(response.statusText || 'Failed to get explanation');
      }
      
      const data = await response.json();
      if (!data) {
        throw new Error('No explanation data received');
      }
      setExplanation(data);
      setActiveTab("explanation");
    } catch (error) {
      console.error('Error getting explanation:', error);
      setExplanationError(error instanceof Error ? error.message : 'Failed to generate explanation');
      setExplanation(null);
    } finally {
      setIsExplaining(false);
    }
  };

  const handleRetry = () => {
    refetch();
  };

  if (error) {
    return (
      <MaterialCard elevation="medium" className="p-6">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error Loading News</AlertTitle>
          <AlertDescription className="mt-2">
            <p>{error}</p>
            <MaterialButton
              variant="outlined"
              color="primary"
              className="mt-4"
              onClick={handleRetry}
            >
              <RefreshCcw className="mr-2 h-4 w-4" />
              Retry
            </MaterialButton>
          </AlertDescription>
        </Alert>
      </MaterialCard>
    );
  }

  if (isLoading && !articles?.length) {
    return (
      <MaterialCard elevation="medium" className="p-6">
        <div className="space-y-4">
          <Skeleton className="h-8 w-1/3" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-[90%]" />
                <Skeleton className="h-4 w-[80%]" />
              </div>
            ))}
          </div>
        </div>
      </MaterialCard>
    );
  }

  // Apply filters to the articles
  const filteredArticles = filterArticles(articles, filters);

  // Only show "No News Found" if there are no articles
  if (!articles?.length && !isLoading) {
    return (
      <MaterialCard elevation="medium" className="p-6">
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>No News Found</AlertTitle>
          <AlertDescription>
            No news articles found for {company}. Please try a different company or check back later.
            <MaterialButton
              variant="outlined"
              color="primary"
              className="mt-4"
              onClick={handleRetry}
            >
              <RefreshCcw className="mr-2 h-4 w-4" />
              Retry
            </MaterialButton>
          </AlertDescription>
        </Alert>
      </MaterialCard>
    );
  }

  const safeAnalysis = {
    positivePoints: (analysis?.positivePoints || []).map(point => ({
      impact: point.impact || '',
      confidence: point.confidence || 'Low',
      cause: point.cause,
      effect: point.effect
    })),
    negativePoints: (analysis?.negativePoints || []).map(point => ({
      impact: point.impact || '',
      confidence: point.confidence || 'Low',
      cause: point.cause,
      effect: point.effect
    })),
    neutralPoints: (analysis?.neutralPoints || []).map(point => ({
      observation: point.observation || '',
      confidence: point.confidence || 'Low'
    })),
    businessImpact: (analysis?.businessImpact || []).map(point => ({
      impact: point.impact || '',
      confidence: point.confidence || 'Low',
      cause: point.cause,
      effect: point.effect
    })),
    marketImpact: (analysis?.marketImpact || []).map(point => ({
      impact: point.impact || '',
      confidence: point.confidence || 'Low',
      cause: point.cause,
      effect: point.effect
    }))
  };

  const hasNoContent = !isLoading && Object.values(safeAnalysis).every(arr => arr.length === 0);
  if (hasNoContent) {
    return (
      <MaterialCard elevation="medium" className="p-6">
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>No Analysis Available</AlertTitle>
          <AlertDescription>
            No analysis points available. This might be due to insufficient news content or an analysis error.
            <MaterialButton
              variant="outlined"
              color="primary"
              className="mt-4"
              onClick={handleRetry}
            >
              <RefreshCcw className="mr-2 h-4 w-4" />
              Retry Analysis
            </MaterialButton>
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
      color: "success",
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
      <MaterialCard elevation="medium" className="p-6">
        {isStale && (
          <div className="mb-4">
            <Alert>
              <RefreshCcw className="h-4 w-4 animate-spin" />
              <AlertDescription className="flex items-center gap-2">
                Refreshing data in the background...
              </AlertDescription>
            </Alert>
          </div>
        )}

        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-semibold">News Analysis</h2>
            <p className="text-sm text-muted-foreground mt-1">Analysis of news from the last 24 hours</p>
          </div>
          <div className="flex items-center gap-2">
            <MaterialButton
              variant="outlined"
              color="primary"
              onClick={handleExplainClick}
              disabled={isLoading || isExplaining}
              className="flex items-center"
            >
              {isExplaining ? (
                <>
                  <RefreshCcw className="mr-2 h-4 w-4 animate-spin" />
                  Explaining...
                </>
              ) : (
                <>
                  <BookOpen className="mr-2 h-4 w-4" />
                  {explanation ? "View Explanation" : "Explain the News"}
                </>
              )}
            </MaterialButton>
            <PDFDownloadLink
              document={
                <NewsPDFDocument
                  companyName={company}
                  news={articles}
                  analysis={safeAnalysis}
                />
              }
              fileName={`${company}-news-analysis.pdf`}
            >
              {({ loading }) => (
                <MaterialButton
                  variant="outlined"
                  color="primary"
                  disabled={loading || isLoading}
                  className="flex items-center"
                >
                  {loading ? (
                    <>
                      <RefreshCcw className="mr-2 h-4 w-4 animate-spin" />
                      Generating PDF...
                    </>
                  ) : (
                    <>
                      <FileDown className="mr-2 h-4 w-4" />
                      Export to PDF
                    </>
                  )}
                </MaterialButton>
              )}
            </PDFDownloadLink>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="mb-4">
            <TabsTrigger value="analysis">News Analysis</TabsTrigger>
            <TabsTrigger 
              value="explanation" 
              disabled={!explanation && !isExplaining}
              onClick={() => {
                if (!explanation && !isExplaining) {
                  handleExplainClick();
                }
              }}
            >
              Explain the News
            </TabsTrigger>
          </TabsList>

          <TabsContent value="analysis" className="space-y-6">
            {/* Summarized News */}
            <div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {sentimentSections.map((section, index) => (
                  <AnalysisSection 
                    key={index}
                    title={section.title}
                    icon={section.icon}
                    points={section.points}
                    color={section.color as "primary" | "secondary" | "error" | "success"}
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
          </TabsContent>

          <TabsContent value="explanation">
            <NewsExplanationSection
              explanation={explanation}
              isLoading={isExplaining}
              error={explanationError}
              onRetry={handleExplainClick}
            />
          </TabsContent>
        </Tabs>
      </MaterialCard>

      {/* Recent News Articles */}
      <MaterialCard elevation="medium" className="p-6">
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Recent News Articles</h2>
          <NewsFilters
            filters={filters}
            onFiltersChange={setFilters}
            articles={articles}
          />
          <div className="space-y-4">
            {filteredArticles.length > 0 ? (
              filteredArticles
                .sort((a, b) => {
                  if (a.sentiment !== b.sentiment) {
                    return (b.sentiment || 0) - (a.sentiment || 0);
                  }
                  try {
                    const dateA = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
                    const dateB = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
                    
                    if (isNaN(dateA) || isNaN(dateB)) {
                      console.warn('Invalid date found:', { articleA: a.publishedAt, articleB: b.publishedAt });
                      return 0;
                    }
                    
                    return dateB - dateA;
                  } catch (error) {
                    console.error('Error sorting dates:', error);
                    return 0;
                  }
                })
                .map((article, index) => (
                <div 
                  key={index} 
                  className="p-4 border rounded-lg transition-all duration-200 hover:bg-gray-50 hover:shadow-md"
                >
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <h3 className="font-medium">
                        <a 
                          href={article.url} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="hover:text-blue-600 transition-colors duration-200"
                        >
                          {article.title}
                        </a>
                      </h3>
                      <p className="text-sm text-gray-600">{article.description}</p>
                      <div className="flex flex-wrap items-center gap-2 text-sm text-gray-500 mt-2">
                        <span className="font-medium">Source:</span> 
                        <span>{article.source}</span>
                        
                        {article.industry && (
                          <>
                            <span className="mx-1">•</span>
                            <span className="font-medium">Industry:</span>
                            <Badge variant="outline">{article.industry}</Badge>
                          </>
                        )}
                        
                        {article.category && article.category !== 'Other' && (
                          <>
                            <span className="mx-1">•</span>
                            <span className="font-medium">Category:</span>
                            <Badge variant="outline">{article.category}</Badge>
                          </>
                        )}
                        
                        {article.location && typeof article.location === 'string' && (
                          <>
                            <span className="mx-1">•</span>
                            <span className="font-medium">Location:</span>
                            <Badge variant="outline">{article.location}</Badge>
                          </>
                        )}
                        
                        <span className="mx-1">•</span>
                        <span className="font-medium">Sentiment:</span>
                        <Badge 
                          variant={article.sentiment > 0 ? "success" : article.sentiment < 0 ? "destructive" : "outline"}
                          className="transition-colors duration-200"
                        >
                          {article.sentiment > 0 ? "Positive" : article.sentiment < 0 ? "Negative" : "Neutral"}
                        </Badge>
                        
                        <span className="mx-1">•</span>
                        <span>
                          {(() => {
                            try {
                              const date = article.publishedAt ? new Date(article.publishedAt) : null;
                              return date && !isNaN(date.getTime()) 
                                ? date.toLocaleDateString() 
                                : 'Invalid date';
                            } catch (error) {
                              console.error('Error formatting date:', error);
                              return 'Invalid date';
                            }
                          })()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>No Articles Found</AlertTitle>
                <AlertDescription>
                  No articles match the selected filters. Try adjusting your filter criteria.
                </AlertDescription>
              </Alert>
            )}
          </div>
        </div>
      </MaterialCard>
    </div>
  );
}