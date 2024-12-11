import { Card } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Skeleton } from "@/components/ui/skeleton";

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
    { title: "Positive Points", points: analysis.positivePoints },
    { title: "Negative Points", points: analysis.negativePoints },
    { title: "Neutral Points", points: analysis.neutralPoints },
    { title: "Business Impact", points: analysis.businessImpact },
    { title: "Market Impact", points: analysis.marketImpact },
  ];

  return (
    <Card className="p-4 mb-6">
      <h2 className="text-2xl font-bold mb-4">AI Analysis for {company}</h2>
      <Accordion type="single" collapsible className="w-full">
        {sections.map((section, index) => (
          <AccordionItem key={index} value={`item-${index}`}>
            <AccordionTrigger className="text-lg font-semibold">
              {section.title}
            </AccordionTrigger>
            <AccordionContent>
              <ul className="list-disc pl-6">
                {section.points.map((point, pointIndex) => (
                  <li key={pointIndex} className="mb-2">
                    {point}
                  </li>
                ))}
                {section.points.length === 0 && (
                  <li className="text-gray-500">No points available</li>
                )}
              </ul>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </Card>
  );
}