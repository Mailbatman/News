import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { NewsExplanation } from '@/types/news';
import { Card } from './ui/card';

interface NewsExplanationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  explanation: NewsExplanation | null;
  isLoading: boolean;
}

export function NewsExplanationDialog({
  isOpen,
  onClose,
  explanation,
  isLoading,
}: NewsExplanationDialogProps) {
  if (!explanation && !isLoading) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-[800px] h-[80vh]">
        <DialogHeader>
          <DialogTitle>Professional Market Analysis</DialogTitle>
        </DialogHeader>
        <ScrollArea className="h-full pr-4">
          {isLoading ? (
            <div className="flex items-center justify-center h-32">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
            </div>
          ) : explanation && isValidExplanation(explanation) ? (
            <div className="space-y-6">
              <Card className="p-4">
                <h3 className="font-semibold text-lg mb-3">Executive Summary</h3>
                <div className="space-y-2">
                  <p>{explanation.executiveSummary.overview}</p>
                  <p>{explanation.executiveSummary.strategicSignificance}</p>
                  <p>{explanation.executiveSummary.stakeholderImplications}</p>
                </div>
              </Card>

              <Card className="p-4">
                <h3 className="font-semibold text-lg mb-3">Analytical Breakdown</h3>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium text-green-600">Positive Developments</h4>
                    <ul className="list-disc pl-5 mt-1">
                      {explanation.analyticalBreakdown.positiveDevelopments.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-medium text-red-600">Risks & Challenges</h4>
                    <ul className="list-disc pl-5 mt-1">
                      {explanation.analyticalBreakdown.risksAndChallenges.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-600">Neutral Factors</h4>
                    <ul className="list-disc pl-5 mt-1">
                      {explanation.analyticalBreakdown.neutralFactors.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Card>

              <Card className="p-4">
                <h3 className="font-semibold text-lg mb-3">Business Impact Analysis</h3>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium">Operational Implications</h4>
                    <ul className="list-disc pl-5 mt-1">
                      {explanation.businessImpactAnalysis.operationalImplications.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-medium">Strategic Shifts</h4>
                    <ul className="list-disc pl-5 mt-1">
                      {explanation.businessImpactAnalysis.strategicShifts.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-medium">Quantifiable Outcomes</h4>
                    <ul className="list-disc pl-5 mt-1">
                      {explanation.businessImpactAnalysis.quantifiableOutcomes.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Card>

              <Card className="p-4">
                <h3 className="font-semibold text-lg mb-3">Market Context</h3>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium">Market Trends</h4>
                    <ul className="list-disc pl-5 mt-1">
                      {explanation.marketContext.marketTrends.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-medium">Competitive Implications</h4>
                    <ul className="list-disc pl-5 mt-1">
                      {explanation.marketContext.competitiveImplications.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-medium">Industry Ramifications</h4>
                    <ul className="list-disc pl-5 mt-1">
                      {explanation.marketContext.industryRamifications.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Card>

              <Card className="p-4">
                <h3 className="font-semibold text-lg mb-3">Strategic Outlook</h3>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium">Key Metrics to Monitor</h4>
                    <ul className="list-disc pl-5 mt-1">
                      {explanation.strategicOutlook.keyMetrics.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-medium">Potential Scenarios</h4>
                    <ul className="list-disc pl-5 mt-1">
                      {explanation.strategicOutlook.potentialScenarios.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-medium">Critical Factors</h4>
                    <ul className="list-disc pl-5 mt-1">
                      {explanation.strategicOutlook.criticalFactors.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Card>
            </div>
          ) : null}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}