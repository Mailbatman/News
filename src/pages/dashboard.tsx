import { useEffect, useState } from 'react';
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/use-toast";
import { Separator } from "@/components/ui/separator";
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
      setCompanies(data);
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

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive':
        return 'bg-green-500';
      case 'negative':
        return 'bg-red-500';
      default:
        return 'bg-yellow-500';
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Business News Dashboard</h1>

      <div className="grid md:grid-cols-[300px_1fr] gap-8">
        <div className="space-y-6">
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

          <Card>
            <CardHeader>
              <CardTitle>Your Companies</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {companies.map((company) => (
                  <Button
                    key={company.id}
                    variant={selectedCompany?.id === company.id ? "default" : "outline"}
                    className="w-full justify-start"
                    onClick={() => fetchNews(company)}
                  >
                    {company.name}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          {selectedCompany ? (
            <Card>
              <CardHeader>
                <CardTitle>News Analysis for {selectedCompany.name}</CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <p>Loading news...</p>
                ) : (
                  <Tabs defaultValue="all">
                    <TabsList>
                      <TabsTrigger value="all">All News</TabsTrigger>
                      <TabsTrigger value="positive">Positive</TabsTrigger>
                      <TabsTrigger value="neutral">Neutral</TabsTrigger>
                      <TabsTrigger value="negative">Negative</TabsTrigger>
                    </TabsList>

                    <TabsContent value="all" className="space-y-4">
                      {news
                        .sort((a, b) => {
                          const sentimentOrder = { positive: 0, negative: 1, neutral: 2 };
                          return sentimentOrder[a.sentiment] - sentimentOrder[b.sentiment];
                        })
                        .map((article, index) => (
                        <div key={index} className="p-4 border rounded-lg">
                          <div className="flex justify-between items-start mb-2">
                            <h3 className="font-semibold">{article.title}</h3>
                            <Badge variant="outline" className={getSentimentColor(article.sentiment)}>
                              {article.sentiment}
                            </Badge>
                          </div>
                          <p className="text-muted-foreground mb-2">{article.description}</p>
                          <div className="flex justify-between items-center text-sm text-muted-foreground">
                            <a href={article.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                              Read more
                            </a>
                            <span>{new Date(article.publishedAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                      ))}
                    </TabsContent>

                    {['positive', 'neutral', 'negative'].map((sentiment) => (
                      <TabsContent key={sentiment} value={sentiment} className="space-y-4">
                        {news
                          .filter((article) => article.sentiment === sentiment)
                          .map((article, index) => (
                            <div key={index} className="p-4 border rounded-lg">
                              <div className="flex justify-between items-start mb-2">
                                <h3 className="font-semibold">{article.title}</h3>
                                <Badge variant="outline" className={getSentimentColor(article.sentiment)}>
                                  {article.sentiment}
                                </Badge>
                              </div>
                              <p className="text-muted-foreground mb-2">{article.description}</p>
                              <div className="flex justify-between items-center text-sm text-muted-foreground">
                                <a href={article.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                                  Read more
                                </a>
                                <span>{new Date(article.publishedAt).toLocaleDateString()}</span>
                              </div>
                            </div>
                          ))}
                      </TabsContent>
                    ))}
                  </Tabs>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-8 text-center text-muted-foreground">
                Select a company to view news analysis
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;