import { Alert, AlertDescription } from "@/components/ui/alert";
import { MaterialCard } from "@/components/ui/material-card";
import { MaterialButton } from "@/components/ui/material-button";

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
      <MaterialCard elevation="medium" className="p-6">
        <Alert variant="destructive">
          <AlertDescription>
            No analysis data available. Please try again.
          </AlertDescription>
        </Alert>
      </MaterialCard>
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
      <MaterialCard elevation="medium" className="p-6">
        <Alert>
          <AlertDescription>
            No analysis points available. This might be due to insufficient news content or an analysis error.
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
      color: "primary",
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

  const AnalysisSection = ({ 
    title, 
    icon,
    points,
    color,
    bgColor
  }: { 
    title: string;
    icon: string;
    points: string[];
    color: "primary" | "secondary" | "error";
    bgColor: string;
  }) => (
    <MaterialCard elevation="low" className={`overflow-hidden ${bgColor}`}>
      <div className="p-4">
        <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
          <span className="text-xl animate-slide-right">{icon}</span>
          {title}
        </h3>
        <ul className="space-y-2">
          {points && points.length > 0 ? (
            points.map((point, pointIndex) => (
              <li key={pointIndex} className="text-sm flex gap-2 items-start">
                <span className="mt-1">•</span>
                {point.startsWith('http') ? (
                  <MaterialButton
                    variant="text"
                    color={color}
                    size="small"
                    onClick={() => window.open(point, '_blank')}
                  >
                    {point}
                  </MaterialButton>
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
    </MaterialCard>
  );

  return (
    <MaterialCard elevation="medium" className="p-6">
      <div className="space-y-6">
        {/* Summarized News */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Summarised News</h2>
            <div className="text-sm flex items-center gap-2">
              <span className="text-green-600 font-medium">Recent</span>
              <span className="text-yellow-600 font-medium">•</span>
              <span className="text-blue-600 font-medium">Live</span>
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
    </MaterialCard>
  );
}