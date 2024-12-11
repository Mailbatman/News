import { useEffect, useState } from 'react';
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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

const Dashboard = () => {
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
      // Sort companies alphabetically by name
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
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">Manage Companies</h2>
                <div className="text-xs text-muted-foreground">
                  {companies.length} {companies.length === 1 ? 'company' : 'companies'}
                </div>
              </div>
              
              <form onSubmit={addCompany} className="flex gap-2 mb-6">
                <Input
                  value={newCompany}
                  onChange={(e) => setNewCompany(e.target.value)}
                  placeholder="Add company name..."
                  className="flex-1"
                />
                <Button type="submit" size="icon">
                  <span className="text-xl">+</span>
                </Button>
              </form>

              <div className="space-y-2">
                {companies.map((company) => (
                  <button
                    key={company.id}
                    onClick={() => fetchNews(company)}
                    className={`w-full group flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors
                      ${selectedCompany?.id === company.id 
                        ? 'bg-primary text-primary-foreground' 
                        : 'hover:bg-secondary'}`}
                  >
                    <span className="truncate">{company.name}</span>
                    <span
                      onClick={(e) => {
                        e.stopPropagation();
                        removeCompany(company.id);
                      }}
                      className={`opacity-0 group-hover:opacity-100 hover:bg-secondary-foreground/10 rounded-full p-1 transition-opacity
                        ${selectedCompany?.id === company.id ? 'text-primary-foreground' : 'text-muted-foreground'}`}
                    >
                      ×
                    </span>
                  </button>
                ))}
                {companies.length === 0 && (
                  <div className="text-sm text-muted-foreground text-center py-4">
                    No companies added yet
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

        {/* News Analysis Section */}
        {selectedCompany ? (
          <div className="space-y-6">
            {loading ? (
              <Card>
                <CardContent className="p-8 text-center">
                  Loading news...
                </CardContent>
              </Card>
            ) : newsData ? (
              <>
                {/* AI Analysis */}
                <NewsAnalysis company={selectedCompany.name} analysis={newsData.analysis} />
                
                {/* News Articles */}
                <Card>
                  <CardHeader>
                    <CardTitle>Recent News Articles</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ScrollArea className="h-[500px]">
                      <div className="space-y-4 pr-4">
                        {newsData.articles.map((article, index) => (
                          <Card key={index}>
                            <CardContent className="pt-6">
                              <div className="space-y-2">
                                <h4 className="font-semibold">{article.title}</h4>
                                <p className="text-muted-foreground">{article.description}</p>
                                <div className="flex justify-between items-center text-sm text-muted-foreground">
                                  <a href={article.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                                    Read more
                                  </a>
                                  <span>{new Date(article.publishedAt).toLocaleDateString()}</span>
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
          <Card>
            <CardContent className="p-8 text-center text-muted-foreground">
              Select a company to view news analysis
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default Dashboard;