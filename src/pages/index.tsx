import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Logo from "@/components/Logo";
import { AuthDialog } from "@/components/AuthDialog";
import { motion } from "framer-motion";

const fadeIn = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 }
};

const stats = [
  { label: "Active Users", value: "10,000+" },
  { label: "Companies Tracked", value: "1,000+" },
  { label: "Daily News Analysis", value: "50,000+" },
];

export default function Home() {
  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");

  const handleAuthClick = (mode: "login" | "signup") => {
    setAuthMode(mode);
    setShowAuth(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(45%_25%_at_50%_50%,var(--primary-color-alpha)_0,rgba(255,255,255,0)_100%)]" />
      
      <header className="border-b backdrop-blur-sm bg-background/30 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <Logo />
        </div>
      </header>

      <main className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto py-16 md:py-24">
          <motion.div 
            className="text-center space-y-8 mb-20"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-block mb-4 px-4 py-1 bg-primary/10 rounded-full text-primary text-sm font-medium">
              Revolutionizing Business Intelligence
            </div>
            <h1 className="text-4xl font-bold tracking-tight sm:text-6xl bg-gradient-to-r from-primary via-primary/80 to-primary/60 bg-clip-text text-transparent">
              Smart Business News Analysis
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Harness the power of AI to transform business news into actionable insights
            </p>
            <div className="flex justify-center gap-4 pt-4">
              <Button
                size="lg"
                onClick={() => handleAuthClick("signup")}
                className="w-full md:w-auto relative overflow-hidden group"
              >
                <span className="relative z-10">Start Free Trial</span>
                <div className="absolute inset-0 bg-primary-foreground/10 transform translate-y-full group-hover:translate-y-0 transition-transform duration-200" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => handleAuthClick("login")}
                className="w-full md:w-auto"
              >
                Sign In
              </Button>
            </div>
          </motion.div>

          <motion.div 
            className="grid md:grid-cols-3 gap-6 mb-20"
            initial="initial"
            animate="animate"
            variants={{
              animate: {
                transition: {
                  staggerChildren: 0.1
                }
              }
            }}
          >
            <motion.div variants={fadeIn}>
              <Card className="relative overflow-hidden group h-full transform transition-transform duration-200 hover:scale-[1.02]">
                <CardHeader>
                  <div className="mb-4 relative">
                    <div className="absolute inset-0 bg-primary/10 rounded-full" />
                    <svg className="w-8 h-8 text-primary relative" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <CardTitle>Real-time Tracking</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    Monitor multiple companies with instant updates on news and market developments
                  </p>
                </CardContent>
                <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
              </Card>
            </motion.div>
            
            <motion.div variants={fadeIn}>
              <Card className="relative overflow-hidden group h-full transform transition-transform duration-200 hover:scale-[1.02]">
                <CardHeader>
                  <div className="mb-4 relative">
                    <div className="absolute inset-0 bg-primary/10 rounded-full" />
                    <svg className="w-8 h-8 text-primary relative" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                  </div>
                  <CardTitle>AI-Powered Analysis</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    Get intelligent sentiment analysis and key insights from every news article
                  </p>
                </CardContent>
                <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
              </Card>
            </motion.div>
            
            <motion.div variants={fadeIn}>
              <Card className="relative overflow-hidden group h-full transform transition-transform duration-200 hover:scale-[1.02]">
                <CardHeader>
                  <div className="mb-4 relative">
                    <div className="absolute inset-0 bg-primary/10 rounded-full" />
                    <svg className="w-8 h-8 text-primary relative" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <CardTitle>Smart Insights</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    Discover key trends and patterns with advanced filtering and comprehensive market impact summaries
                  </p>
                </CardContent>
                <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
              </Card>
            </motion.div>
          </motion.div>

          <motion.div 
            className="grid md:grid-cols-3 gap-8 mb-20"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
          >
            {stats.map((stat, index) => (
              <Card key={index} className="text-center p-6 border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
                <CardContent>
                  <div className="text-3xl font-bold text-primary mb-2">{stat.value}</div>
                  <div className="text-muted-foreground">{stat.label}</div>
                </CardContent>
              </Card>
            ))}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.6 }}
          >
            <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-primary/10 overflow-hidden relative">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(var(--primary-rgb),0.1),transparent_70%)]" />
              <CardContent className="p-8 relative">
                <div className="text-center space-y-4">
                  <h2 className="text-2xl font-semibold">Transform Your Business Research</h2>
                  <p className="text-muted-foreground max-w-xl mx-auto">
                    Join business professionals who use our AI-powered platform for smarter market analysis
                  </p>
                  <Button
                    size="lg"
                    onClick={() => handleAuthClick("signup")}
                    className="mt-4"
                  >
                    Get Started Now
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </main>

      <AuthDialog 
        isOpen={showAuth}
        onClose={() => setShowAuth(false)}
        defaultMode={authMode}
      />
    </div>
  )
}