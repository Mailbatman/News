import { useEffect, useState } from 'react';
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";
import { NewsAnalysis } from "@/components/NewsAnalysis";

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
  const { user } = useAuth();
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
        // Handle 404 gracefully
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
    try {
      const response = await fetch(`/api/news?company=${encodeURIComponent(company.name)}`);
      const data = await response.json();
      setNewsData(data);
    } catch (error) {
      console.error('Error fetching news:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to fetch news",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50/50">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold">Business News Dashboard</h1>
          <div className="flex items-center gap-4">
            {selectedCompany && (
              <div className="text-sm text-muted-foreground">
                Currently analyzing: <span className="font-medium text-foreground">{selectedCompany.name}</span>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
          {/* Left Sidebar - Companies Management */}
          <Card className="xl:col-span-1">
            <CardContent className="pt-6">
              <h2 className="text-2xl font-semibold mb-6">Manage Companies</h2>
              
              <form onSubmit={addCompany} className="flex gap-2 mb-8">
                <Input
                  value={newCompany}
                  onChange={(e) => setNewCompany(e.target.value)}
                  placeholder="Add company name..."
                  className="flex-1 h-12 text-base"
                />
                <Button 
                  type="submit" 
                  className="h-12 px-6 text-base font-medium"
                >
                  <span className="mr-2">+</span>
                  Add Company
                </Button>
              </form>

              <div className="flex flex-wrap gap-2">
                {companies.map((company) => (
                  <Button
                    key={company.id}
                    variant="ghost"
                    className={`
                      group h-auto inline-flex items-center gap-2 px-4 py-2 rounded-full
                      border transition-all duration-200 touch-manipulation
                      ${selectedCompany?.id === company.id 
                        ? 'bg-primary/10 border-primary text-primary' 
                        : 'hover:border-primary/50 hover:bg-primary/5 active:bg-primary/10'
                      }
                    `}
                    onClick={() => fetchNews(company)}
                    onTouchStart={() => {}}
                  >
                    <span className="text-sm font-medium">{company.name}</span>
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        removeCompany(company.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 md:group-hover:opacity-0 md:group-hover:pointer-events-none active:opacity-100 focus:opacity-100 transition-opacity text-sm hover:text-primary ml-1"
                      aria-label={`Remove ${company.name}`}
                    >
                      ×
                    </button>
                  </Button>
                ))}
                {companies.length === 0 && (
                  <div className="text-sm text-muted-foreground py-4">
                    No companies added yet
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Main Content Area */}
          <div className="xl:col-span-3">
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
                    <NewsAnalysis company={selectedCompany.name} analysis={newsData.analysis} />
                    
                    {/* News Articles */}
                    <Card>
                      <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle>Recent News Articles</CardTitle>
                        <div className="text-sm text-muted-foreground">
                          {newsData.articles.length} articles found
                        </div>
                      </CardHeader>
                      <CardContent>
                        <ScrollArea className="h-[600px]">
                          <div className="grid gap-4 pr-4">
                            {newsData.articles.map((article, index) => (
                              <Card key={index} className="overflow-hidden hover:shadow-md transition-shadow">
                                <CardContent className="p-4">
                                  <div className="space-y-2">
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
                                      <time dateTime={article.publishedAt}>
                                        {new Date(article.publishedAt).toLocaleDateString(undefined, {
                                          year: 'numeric',
                                          month: 'short',
                                          day: 'numeric',
                                          hour: '2-digit',
                                          minute: '2-digit'
                                        })}
                                      </time>
                                      <a 
                                        href={article.url} 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 hover:text-primary transition-colors"
                                      >
                                        Read full article
                                        <span className="text-xs">→</span>
                                      </a>
                                    </div>
                                  </div>
                                </CardContent>
                              </Card>
                            ))}
                          </div>
                        </ScrollArea>
                      </CardContent>
                    </Card>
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