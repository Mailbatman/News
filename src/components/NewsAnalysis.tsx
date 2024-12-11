import { Card } from "@/components/ui/card";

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
  const sections = [
    { 
      title: "Positive Points", 
      points: analysis.positivePoints,
      bgColor: "bg-green-50",
      borderColor: "border-green-200"
    },
    { 
      title: "Negative Points", 
      points: analysis.negativePoints,
      bgColor: "bg-red-50",
      borderColor: "border-red-200"
    },
    { 
      title: "Neutral Points", 
      points: analysis.neutralPoints,
      bgColor: "bg-gray-50",
      borderColor: "border-gray-200"
    },
    { 
      title: "Business Impact", 
      points: analysis.businessImpact,
      bgColor: "bg-blue-50",
      borderColor: "border-blue-200"
    },
    { 
      title: "Market Impact", 
      points: analysis.marketImpact,
      bgColor: "bg-purple-50",
      borderColor: "border-purple-200"
    },
  ];

  return (
    <Card className="p-6">
      <h2 className="text-2xl font-bold mb-6">AI Analysis for {company}</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sections.map((section, index) => (
          <div 
            key={index} 
            className={`p-4 rounded-lg border ${section.bgColor} ${section.borderColor}`}
          >
            <h3 className="text-lg font-semibold mb-3">{section.title}</h3>
            <ul className="space-y-2">
              {section.points.map((point, pointIndex) => (
                <li key={pointIndex} className="text-sm">
                  • {point}
                </li>
              ))}
              {section.points.length === 0 && (
                <li className="text-gray-500 text-sm">No points available</li>
              )}
            </ul>
          </div>
        ))}
      </div>
    </Card>
  );
}