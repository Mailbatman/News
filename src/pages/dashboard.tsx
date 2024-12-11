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
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Business News Dashboard</h1>

      <div className="space-y-6">
        {/* Companies Management Section */}
        <div className="space-y-6">
          {/* Add Company Card */}
          <Card>
            <CardHeader>
              <CardTitle>Add Company</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={addCompany} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="company">Company Name</Label>
                  <Input
                    id="company"
                    value={newCompany}
                    onChange={(e) => setNewCompany(e.target.value)}
                    placeholder="Enter company name"
                  />
                </div>
                <Button type="submit" className="w-full">Add Company</Button>
              </form>
            </CardContent>
          </Card>

          {/* Your Companies Card */}
          <Card>
            <CardHeader>
              <CardTitle>Your Companies</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[200px]">
                <div className="space-y-2">
                  {companies.map((company) => (
                    <div key={company.id} className="flex items-center space-x-2">
                      <Button
                        variant={selectedCompany?.id === company.id ? "default" : "outline"}
                        className="flex-1 justify-start"
                        onClick={() => fetchNews(company)}
                      >
                        {company.name}
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => removeCompany(company.id)}
                      >
                        Remove
                      </Button>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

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