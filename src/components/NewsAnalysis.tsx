import { Card } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";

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

interface AnalysisSectionProps {
  title: string;
  icon: string;
  points: string[];
  bgColor: string;
  borderColor: string;
  textColor: string;
}

export function NewsAnalysis({ company, analysis }: NewsAnalysisProps) {
  // Debug logging
  console.log('Analysis data received:', JSON.stringify(analysis, null, 2));

  // Check if analysis is undefined or null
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

  // Ensure all required arrays exist with fallbacks
  const safeAnalysis = {
    positivePoints: Array.isArray(analysis.positivePoints) ? analysis.positivePoints : [],
    negativePoints: Array.isArray(analysis.negativePoints) ? analysis.negativePoints : [],
    neutralPoints: Array.isArray(analysis.neutralPoints) ? analysis.neutralPoints : [],
    businessImpact: Array.isArray(analysis.businessImpact) ? analysis.businessImpact : [],
    marketImpact: Array.isArray(analysis.marketImpact) ? analysis.marketImpact : [],
  };

  // Check if all arrays are empty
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

  // Sentiment Analysis Section
  const sentimentSections = [
    { 
      title: "Positive Points", 
      points: safeAnalysis.positivePoints,
      bgColor: "bg-green-50",
      borderColor: "border-green-200"
    },
    { 
      title: "Negative Points", 
      points: safeAnalysis.negativePoints,
      bgColor: "bg-red-50",
      borderColor: "border-red-200"
    },
    { 
      title: "Neutral Points", 
      points: safeAnalysis.neutralPoints,
      bgColor: "bg-gray-50",
      borderColor: "border-gray-200"
    },
  ];

  // Impact Analysis Section
  const impactSections = [
    { 
      title: "Business Impact", 
      points: safeAnalysis.businessImpact,
      bgColor: "bg-blue-50",
      borderColor: "border-blue-200"
    },
    { 
      title: "Market Impact", 
      points: safeAnalysis.marketImpact,
      bgColor: "bg-purple-50",
      borderColor: "border-purple-200"
    },
  ];

  const AnalysisSection = ({ title, points, bgColor, borderColor }: { 
    title: string; 
    points: string[]; 
    bgColor: string; 
    borderColor: string; 
  }) => (
    <div className={`p-4 rounded-lg border ${bgColor} ${borderColor}`}>
      <h3 className="text-lg font-semibold mb-3">{title}</h3>
      <ul className="space-y-2">
        {points && points.length > 0 ? (
          points.map((point, pointIndex) => (
            <li key={pointIndex} className="text-sm">
              • {point}
            </li>
          ))
        ) : (
          <li className="text-gray-500 text-sm">No points available</li>
        )}
      </ul>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Sentiment Analysis Card */}
      <Card className="p-6">
        <h3 className="text-xl font-semibold mb-4">Sentiment Analysis</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {sentimentSections.map((section, index) => (
            <AnalysisSection key={index} {...section} />
          ))}
        </div>
      </Card>

      {/* Impact Analysis Card */}
      <Card className="p-6">
        <h3 className="text-xl font-semibold mb-4">Impact Analysis</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {impactSections.map((section, index) => (
            <AnalysisSection key={index} {...section} />
          ))}
        </div>
      </Card>
    </div>
  );
}