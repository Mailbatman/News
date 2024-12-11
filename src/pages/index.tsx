import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Logo from "@/components/Logo";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Logo />
          <div className="flex gap-4">
            <Button
              variant="ghost"
              onClick={() => router.push('/login')}
            >
              Login
            </Button>
            <Button
              onClick={() => router.push('/signup')}
            >
              Sign Up
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto py-16 md:py-24">
          <div className="text-center space-y-8 mb-16">
            <h1 className="text-4xl font-bold tracking-tight sm:text-6xl bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Business News Analysis Platform
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Track and analyze news for your favorite companies with AI-powered sentiment analysis
            </p>
            <div className="flex justify-center gap-4 pt-4">
              <Button
                size="lg"
                onClick={() => router.push('/signup')}
                className="w-full md:w-auto"
              >
                Get Started
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => router.push('/login')}
                className="w-full md:w-auto"
              >
                Login to Your Account
              </Button>
            </div>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6 mb-16">
            <Card className="relative overflow-hidden group">
              <CardHeader>
                <div className="mb-2 text-2xl">📊</div>
                <CardTitle>Company Tracking</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Add and monitor multiple companies to stay updated with their latest news and market trends
                </p>
              </CardContent>
              <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
            </Card>
            
            <Card className="relative overflow-hidden group">
              <CardHeader>
                <div className="mb-2 text-2xl">🤖</div>
                <CardTitle>AI Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Get AI-powered sentiment analysis of news articles to understand market perception and trends
                </p>
              </CardContent>
              <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
            </Card>
            
            <Card className="relative overflow-hidden group">
              <CardHeader>
                <div className="mb-2 text-2xl">⚡</div>
                <CardTitle>Real-time Updates</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Stay informed with the latest business news and insights from reliable sources
                </p>
              </CardContent>
              <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
            </Card>
          </div>

          <Card className="border-primary/20 bg-primary/5">
            <CardContent className="p-8">
              <div className="text-center space-y-4">
                <h2 className="text-2xl font-semibold">Ready to get started?</h2>
                <p className="text-muted-foreground max-w-xl mx-auto">
                  Join thousands of business professionals who use our platform to make informed decisions
                </p>
                <Button
                  size="lg"
                  onClick={() => router.push('/signup')}
                  className="mt-4"
                >
                  Create Free Account
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}