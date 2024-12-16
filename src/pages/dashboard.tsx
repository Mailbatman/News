import { useEffect, useState } from 'react';
import { useAuth } from "@/contexts/AuthContext";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";
import { NewsAnalysis } from "@/components/NewsAnalysis";
import { MaterialCard } from '@/components/ui/material-card';
import { MaterialButton } from '@/components/ui/material-button';
import { Badge } from "@/components/ui/badge";

interface Company {
  id: string;
  name: string;
}

interface NewsArticle {
  title: string;
  description: string;
  url: string;
  publishedAt: string;
}

interface NewsAnalysisData {
  articles: NewsArticle[];
  analysis: {
    positivePoints: string[];
    negativePoints: string[];
    neutralPoints: string[];
    businessImpact: string[];
    marketImpact: string[];
  };
}

export default function Dashboard() {
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [newCompany, setNewCompany] = useState('');
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [newsData, setNewsData] = useState<NewsAnalysisData | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchCompanies();
  }, [user]);

  const fetchCompanies = async () => {
    try {
      const response = await fetch('/api/companies');
      const data = await response.json();
      const sortedCompanies = data.sort((a: Company, b: Company) => 
        a.name.localeCompare(b.name)
      );
      setCompanies(sortedCompanies);
    } catch (error) {
      console.error('Error fetching companies:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to fetch companies",
      });
    }
  };

  const addCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompany.trim()) return;

    try {
      const response = await fetch('/api/companies', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name: newCompany }),
      });

      if (response.ok) {
        await fetchCompanies();
        setNewCompany('');
        toast({
          title: "Success",
          description: "Company added successfully",
        });
      }
    } catch (error) {
      console.error('Error adding company:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to add company",
      });
    }
  };

  const removeCompany = async (companyId: string) => {
    try {
      const response = await fetch(`/api/companies?id=${companyId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        if (selectedCompany?.id === companyId) {
          setSelectedCompany(null);
          setNewsData(null);
        }
        await fetchCompanies();
        toast({
          title: "Success",
          description: "Company removed successfully",
        });
      } else if (response.status === 404) {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Company not found. The list will be refreshed.",
        });
        await fetchCompanies();
      } else {
        throw new Error('Failed to remove company');
      }
    } catch (error) {
      console.error('Error removing company:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to remove company",
      });
    }
  };

  const fetchNews = async (company: Company) => {
    setLoading(true);
    setSelectedCompany(company);
    setNewsData(null);

    try {
      const eventSource = new EventSource(`/api/news?company=${encodeURIComponent(company.name)}`);
      let currentAnalysis = {
        positivePoints: [],
        negativePoints: [],
        neutralPoints: [],
        businessImpact: [],
        marketImpact: []
      };
      let articles = [];

      eventSource.onmessage = (event) => {
        const data = JSON.parse(event.data);
        
        if (data.type === 'articles') {
          articles = data.data;
          setNewsData(prev => ({
            ...prev,
            articles: data.data
          }));
        } else if (data.type === 'analysis') {
          currentAnalysis = {
            ...currentAnalysis,
            ...data.data
          };
          setNewsData(prev => ({
            ...prev,
            articles,
            analysis: currentAnalysis
          }));
        } else if (data.type === 'done') {
          eventSource.close();
          setLoading(false);
        } else if (data.type === 'error') {
          toast({
            variant: "destructive",
            title: "Error",
            description: data.error || "An error occurred during analysis",
          });
          eventSource.close();
          setLoading(false);
        }
      };

      eventSource.onerror = (error) => {
        console.error('EventSource error:', error);
        eventSource.close();
        setLoading(false);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to fetch news updates",
        });
      };
    } catch (error) {
      console.error('Error setting up news stream:', error);
      setLoading(false);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to fetch news",
      });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold">Business News Dashboard</h1>
          <div className="flex items-center gap-4">
            {selectedCompany && (
              <div className="text-sm text-muted-foreground">
                Currently analyzing: <span className="font-medium text-foreground">{selectedCompany.name}</span>
              </div>
            )}
            <MaterialButton
              variant="outlined"
              color="secondary"
              onClick={() => signOut()}
            >
              Logout
            </MaterialButton>
          </div>
        </div>

        <div className="space-y-6">
          {/* Companies Management */}
          <MaterialCard elevation="medium">
            <div className="p-6">
              <h2 className="text-2xl font-semibold mb-6">Manage Companies</h2>
              
              <form onSubmit={addCompany} className="flex gap-2 mb-8">
                <Input
                  value={newCompany}
                  onChange={(e) => setNewCompany(e.target.value)}
                  placeholder="Add company name..."
                  className="flex-1 h-12 text-base transition-shadow duration-200 hover:shadow-sm focus:shadow-md"
                />
                <MaterialButton 
                  type="submit"
                  size="large"
                >
                  <span className="mr-2">+</span>
                  Add Company
                </MaterialButton>
              </form>

              <div className="flex flex-wrap gap-2">
                {companies.map((company) => (
                  <MaterialButton
                    key={company.id}
                    variant={selectedCompany?.id === company.id ? "filled" : "outlined"}
                    color={selectedCompany?.id === company.id ? "primary" : "secondary"}
                    onClick={() => fetchNews(company)}
                    className="group h-auto"
                  >
                    <span className="text-sm font-medium">{company.name}</span>
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        removeCompany(company.id);
                      }}
                      className="ml-2 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity text-sm"
                      aria-label={`Remove ${company.name}`}
                    >
                      ×
                    </button>
                  </MaterialButton>
                ))}
                {companies.length === 0 && (
                  <div className="text-sm text-muted-foreground py-2">
                    No companies added yet
                  </div>
                )}
              </div>
            </div>
          </MaterialCard>

          {/* Main Content Area */}
          <div>
            {selectedCompany ? (
              <div className="space-y-6">
                {loading ? (
                  <div className="grid place-items-center h-[60vh]">
                    <div className="text-center space-y-4">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                      <p className="text-muted-foreground">Analyzing news for {selectedCompany.name}...</p>
                    </div>
                  </div>
                ) : newsData ? (
                  <>
                    {/* AI Analysis */}
                    <NewsAnalysis 
                      company={selectedCompany.name}
                      articles={newsData.articles}
                      analysis={newsData.analysis}
                      isLoading={loading}
                    />
                    
                    {/* News Articles */}
                    <MaterialCard elevation="medium">
                      <div className="p-6">
                        <div className="flex flex-row items-center justify-between mb-6">
                          <h3 className="text-2xl font-semibold">Recent News Articles</h3>
                          <div className="text-sm text-muted-foreground">
                            {newsData.articles.length} articles found
                          </div>
                        </div>
                        <ScrollArea className="h-[600px]">
                          <div className="grid gap-4 pr-4">
                            {newsData.articles.map((article: any, index) => (
                              <MaterialCard key={index} elevation="low" className="overflow-hidden">
                                <div className="p-4">
                                  <div className="space-y-2">
                                    <div className="flex items-center gap-2 mb-2">
                                      <Badge variant="secondary">{article.category}</Badge>
                                      <Badge variant="outline">
                                        Score: {article.relevanceScore?.toFixed(1)}
                                      </Badge>
                                    </div>
                                    <a 
                                      href={article.url} 
                                      target="_blank" 
                                      rel="noopener noreferrer"
                                      className="block group"
                                    >
                                      <h4 className="font-semibold group-hover:text-primary transition-colors">
                                        {article.title}
                                      </h4>
                                    </a>
                                    <p className="text-muted-foreground text-sm">
                                      {article.description}
                                    </p>
                                    <div className="flex items-center justify-between text-xs text-muted-foreground pt-2">
                                      <div className="flex items-center gap-2">
                                        <span>{article.source}</span>
                                        <span>•</span>
                                        <time dateTime={article.publishedAt}>
                                          {new Date(article.publishedAt).toLocaleDateString(undefined, {
                                            year: 'numeric',
                                            month: 'short',
                                            day: 'numeric',
                                            hour: '2-digit',
                                            minute: '2-digit'
                                          })}
                                        </time>
                                      </div>
                                      <MaterialButton
                                        variant="text"
                                        size="small"
                                        onClick={() => window.open(article.url, '_blank')}
                                      >
                                        Read full article
                                        <span className="ml-1">→</span>
                                      </MaterialButton>
                                    </div>
                                  </div>
                                </div>
                              </MaterialCard>
                            ))}
                          </div>
                        </ScrollArea>
                      </div>
                    </MaterialCard>
                  </>
                ) : null}
              </div>
            ) : (
              <div className="grid place-items-center h-[60vh]">
                <div className="text-center space-y-4">
                  <div className="text-4xl">👈</div>
                  <div className="text-xl font-semibold">Select a Company</div>
                  <p className="text-muted-foreground max-w-sm">
                    Choose a company from the list to view its news analysis and recent articles
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}