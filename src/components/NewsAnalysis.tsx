import { Alert, AlertDescription } from "@/components/ui/alert";
import { MaterialCard } from "@/components/ui/material-card";

interface AnalysisPoint {
  positivePoints: string[];
  negativePoints: string[];
  neutralPoints: string[];
  businessImpact: string[];
  marketImpact: string[];
}

interface NewsAnalysisProps {
  company: string;
  analysis: AnalysisPoint;
}

export function NewsAnalysis({ company, analysis }: NewsAnalysisProps) {
  if (!analysis) {
    return (
      <Card className="p-6">
        <Alert variant="destructive">
          <AlertDescription>
            No analysis data available. Please try again.
          </AlertDescription>
        </Alert>
      </Card>
    );
  }

  const safeAnalysis = {
    positivePoints: Array.isArray(analysis.positivePoints) ? analysis.positivePoints : [],
    negativePoints: Array.isArray(analysis.negativePoints) ? analysis.negativePoints : [],
    neutralPoints: Array.isArray(analysis.neutralPoints) ? analysis.neutralPoints : [],
    businessImpact: Array.isArray(analysis.businessImpact) ? analysis.businessImpact : [],
    marketImpact: Array.isArray(analysis.marketImpact) ? analysis.marketImpact : [],
  };

  const hasNoContent = Object.values(safeAnalysis).every(arr => arr.length === 0);
  if (hasNoContent) {
    return (
      <Card className="p-6">
        <Alert>
          <AlertDescription>
            No analysis points available. This might be due to insufficient news content or an analysis error.
          </AlertDescription>
        </Alert>
      </Card>
    );
  }

  const sentimentSections = [
    { 
      title: "Positive Sentiment",
      icon: "↗",
      points: safeAnalysis.positivePoints,
      bgColor: "bg-green-50 dark:bg-green-950/30",
      borderColor: "border-green-200 dark:border-green-900",
      textColor: "text-green-700 dark:text-green-300"
    },
    { 
      title: "Negative Sentiment",
      icon: "↘", 
      points: safeAnalysis.negativePoints,
      bgColor: "bg-red-50 dark:bg-red-950/30",
      borderColor: "border-red-200 dark:border-red-900",
      textColor: "text-red-700 dark:text-red-300"
    },
    { 
      title: "Neutral Observations",
      icon: "→",
      points: safeAnalysis.neutralPoints,
      bgColor: "bg-gray-50 dark:bg-gray-900/30",
      borderColor: "border-gray-200 dark:border-gray-800",
      textColor: "text-gray-700 dark:text-gray-300"
    },
  ];

  const impactSections = [
    { 
      title: "Business Impact",
      icon: "⚡",
      points: safeAnalysis.businessImpact,
      bgColor: "bg-blue-50 dark:bg-blue-950/30",
      borderColor: "border-blue-200 dark:border-blue-900",
      textColor: "text-blue-700 dark:text-blue-300"
    },
    { 
      title: "Market Impact",
      icon: "📊",
      points: safeAnalysis.marketImpact,
      bgColor: "bg-purple-50 dark:bg-purple-950/30",
      borderColor: "border-purple-200 dark:border-purple-900",
      textColor: "text-purple-700 dark:text-purple-300"
    },
  ];

  const AnalysisSection = ({ 
    title, 
    icon,
    points, 
    bgColor, 
    borderColor,
    textColor
  }: { 
    title: string;
    icon: string;
    points: string[]; 
    bgColor: string; 
    borderColor: string;
    textColor: string;
  }) => (
    <div className={`relative overflow-hidden rounded-xl border ${borderColor} ${bgColor} transition-all duration-200 hover:shadow-md`}>
      <div className="p-4">
        <h3 className={`text-lg font-semibold mb-3 flex items-center gap-2 ${textColor}`}>
          <span className="text-xl animate-slide-right">{icon}</span>
          {title}
        </h3>
        <ul className="space-y-2">
          {points && points.length > 0 ? (
            points.map((point, pointIndex) => (
              <li key={pointIndex} className="text-sm flex gap-2 items-start">
                <span className="mt-1">•</span>
                {point.startsWith('http') ? (
                  <a href={point} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 underline">
                    {point}
                  </a>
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
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Summarized News */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Summarised News</h2>
          <div className="text-sm text-muted-foreground">
            Based on recent coverage
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {sentimentSections.map((section, index) => (
            <AnalysisSection key={index} {...section} />
          ))}
        </div>
      </div>

      {/* Business and Market Impact */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Business and Market Impact</h2>
          <div className="text-sm text-muted-foreground">
            Potential effects on business and market
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {impactSections.map((section, index) => (
            <AnalysisSection key={index} {...section} />
          ))}
        </div>
      </div>
    </div>
  );
}