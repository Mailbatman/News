import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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

      <main className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl mb-6">
            Business News Analysis Platform
          </h1>
          <p className="text-xl text-muted-foreground mb-12">
            Track and analyze news for your favorite companies with AI-powered sentiment analysis
          </p>
          
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-2">Company Tracking</h3>
              <p className="text-muted-foreground">
                Add and monitor multiple companies to stay updated with their latest news
              </p>
            </Card>
            
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-2">AI Analysis</h3>
              <p className="text-muted-foreground">
                Get AI-powered sentiment analysis of news articles to understand market perception
              </p>
            </Card>
            
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-2">Real-time Updates</h3>
              <p className="text-muted-foreground">
                Stay informed with the latest business news from reliable sources
              </p>
            </Card>
          </div>

          <Button
            size="lg"
            onClick={() => router.push('/signup')}
            className="w-full md:w-auto"
          >
            Get Started
          </Button>
        </div>
      </main>
    </div>
  )
}