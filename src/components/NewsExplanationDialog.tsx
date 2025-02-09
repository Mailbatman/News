import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { NewsExplanation } from '@/types/news';
import { Card } from './ui/card';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, Loader2 } from 'lucide-react';
import { MaterialButton } from './ui/material-button';

const isValidExplanation = (explanation: any): explanation is NewsExplanation => {
  try {
    return (
      explanation &&
      typeof explanation === 'object' &&
      'executiveSummary' in explanation &&
      'analyticalBreakdown' in explanation &&
      'businessImpactAnalysis' in explanation &&
      'marketContext' in explanation &&
      'strategicOutlook' in explanation &&
      Array.isArray(explanation.analyticalBreakdown.positiveDevelopments) &&
      Array.isArray(explanation.analyticalBreakdown.risksAndChallenges) &&
      Array.isArray(explanation.analyticalBreakdown.neutralFactors) &&
      Array.isArray(explanation.businessImpactAnalysis.operationalImplications) &&
      Array.isArray(explanation.businessImpactAnalysis.strategicShifts) &&
      Array.isArray(explanation.businessImpactAnalysis.quantifiableOutcomes) &&
      Array.isArray(explanation.marketContext.marketTrends) &&
      Array.isArray(explanation.marketContext.competitiveImplications) &&
      Array.isArray(explanation.marketContext.industryRamifications) &&
      Array.isArray(explanation.strategicOutlook.keyMetrics) &&
      Array.isArray(explanation.strategicOutlook.potentialScenarios) &&
      Array.isArray(explanation.strategicOutlook.criticalFactors)
    );
  } catch (error) {
    return false;
  }
};

interface NewsExplanationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  explanation: NewsExplanation | null;
  isLoading: boolean;
  error: string | null;
}

const hasContent = (text?: string) => text && text.trim().length > 0;
const hasArrayContent = (arr?: any[]) => arr && arr.length > 0;

export function NewsExplanationDialog({
  isOpen,
  onClose,
  explanation,
  isLoading,
  error
}: NewsExplanationDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-[800px] h-[80vh]">
        <DialogHeader>
          <DialogTitle>Professional Market Analysis</DialogTitle>
          {isLoading && (
            <DialogDescription>
              Analyzing news data and generating insights...
            </DialogDescription>
          )}
        </DialogHeader>
        <ScrollArea className="h-full pr-4">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-32 space-y-4">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">
                Generating comprehensive market analysis...
              </p>
            </div>
          ) : error ? (
            <Alert variant="destructive" className="mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Analysis Generation Failed</AlertTitle>
              <AlertDescription className="mt-2">
                <p>{error}</p>
                <MaterialButton
                  variant="outlined"
                  color="primary"
                  className="mt-4"
                  onClick={onClose}
                >
                  Close
                </MaterialButton>
              </AlertDescription>
            </Alert>
          ) : explanation && isValidExplanation(explanation) ? (
            <div className="space-y-6">
              {(hasContent(explanation.executiveSummary.overview) ||
                hasContent(explanation.executiveSummary.strategicSignificance) ||
                hasContent(explanation.executiveSummary.stakeholderImplications)) && (
                <Card className="p-4 transition-all duration-200 hover:shadow-md">
                  <h3 className="font-semibold text-lg mb-3 text-primary">Executive Summary</h3>
                  <div className="space-y-2">
                    {hasContent(explanation.executiveSummary.overview) && (
                      <p className="text-sm leading-relaxed">{explanation.executiveSummary.overview}</p>
                    )}
                    {hasContent(explanation.executiveSummary.strategicSignificance) && (
                      <p className="text-sm leading-relaxed">{explanation.executiveSummary.strategicSignificance}</p>
                    )}
                    {hasContent(explanation.executiveSummary.stakeholderImplications) && (
                      <p className="text-sm leading-relaxed">{explanation.executiveSummary.stakeholderImplications}</p>
                    )}
                  </div>
                </Card>
              )}

              {(hasArrayContent(explanation.analyticalBreakdown.positiveDevelopments) ||
                hasArrayContent(explanation.analyticalBreakdown.risksAndChallenges) ||
                hasArrayContent(explanation.analyticalBreakdown.neutralFactors)) && (
                <Card className="p-4 transition-all duration-200 hover:shadow-md">
                  <h3 className="font-semibold text-lg mb-3 text-primary">Analytical Breakdown</h3>
                  <div className="space-y-4">
                    {hasArrayContent(explanation.analyticalBreakdown.positiveDevelopments) && (
                      <div>
                        <h4 className="font-medium text-green-600">Positive Developments</h4>
                        <ul className="list-disc pl-5 mt-1 space-y-1">
                          {explanation.analyticalBreakdown.positiveDevelopments.map((item, i) => (
                            <li key={i} className="text-sm leading-relaxed">{item}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {hasArrayContent(explanation.analyticalBreakdown.risksAndChallenges) && (
                      <div>
                        <h4 className="font-medium text-red-600">Risks & Challenges</h4>
                        <ul className="list-disc pl-5 mt-1 space-y-1">
                          {explanation.analyticalBreakdown.risksAndChallenges.map((item, i) => (
                            <li key={i} className="text-sm leading-relaxed">{item}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {hasArrayContent(explanation.analyticalBreakdown.neutralFactors) && (
                      <div>
                        <h4 className="font-medium text-gray-600">Neutral Factors</h4>
                        <ul className="list-disc pl-5 mt-1 space-y-1">
                          {explanation.analyticalBreakdown.neutralFactors.map((item, i) => (
                            <li key={i} className="text-sm leading-relaxed">{item}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </Card>
              )}

              {(hasArrayContent(explanation.businessImpactAnalysis.operationalImplications) ||
                hasArrayContent(explanation.businessImpactAnalysis.strategicShifts) ||
                hasArrayContent(explanation.businessImpactAnalysis.quantifiableOutcomes)) && (
                <Card className="p-4 transition-all duration-200 hover:shadow-md">
                  <h3 className="font-semibold text-lg mb-3 text-primary">Business Impact Analysis</h3>
                  <div className="space-y-4">
                    {hasArrayContent(explanation.businessImpactAnalysis.operationalImplications) && (
                      <div>
                        <h4 className="font-medium text-blue-600">Operational Implications</h4>
                        <ul className="list-disc pl-5 mt-1 space-y-1">
                          {explanation.businessImpactAnalysis.operationalImplications.map((item, i) => (
                            <li key={i} className="text-sm leading-relaxed">{item}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {hasArrayContent(explanation.businessImpactAnalysis.strategicShifts) && (
                      <div>
                        <h4 className="font-medium text-blue-600">Strategic Shifts</h4>
                        <ul className="list-disc pl-5 mt-1 space-y-1">
                          {explanation.businessImpactAnalysis.strategicShifts.map((item, i) => (
                            <li key={i} className="text-sm leading-relaxed">{item}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {hasArrayContent(explanation.businessImpactAnalysis.quantifiableOutcomes) && (
                      <div>
                        <h4 className="font-medium text-blue-600">Quantifiable Outcomes</h4>
                        <ul className="list-disc pl-5 mt-1 space-y-1">
                          {explanation.businessImpactAnalysis.quantifiableOutcomes.map((item, i) => (
                            <li key={i} className="text-sm leading-relaxed">{item}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </Card>
              )}

              {(hasArrayContent(explanation.marketContext.marketTrends) ||
                hasArrayContent(explanation.marketContext.competitiveImplications) ||
                hasArrayContent(explanation.marketContext.industryRamifications)) && (
                <Card className="p-4 transition-all duration-200 hover:shadow-md">
                  <h3 className="font-semibold text-lg mb-3 text-primary">Market Context</h3>
                  <div className="space-y-4">
                    {hasArrayContent(explanation.marketContext.marketTrends) && (
                      <div>
                        <h4 className="font-medium text-purple-600">Market Trends</h4>
                        <ul className="list-disc pl-5 mt-1 space-y-1">
                          {explanation.marketContext.marketTrends.map((item, i) => (
                            <li key={i} className="text-sm leading-relaxed">{item}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {hasArrayContent(explanation.marketContext.competitiveImplications) && (
                      <div>
                        <h4 className="font-medium text-purple-600">Competitive Implications</h4>
                        <ul className="list-disc pl-5 mt-1 space-y-1">
                          {explanation.marketContext.competitiveImplications.map((item, i) => (
                            <li key={i} className="text-sm leading-relaxed">{item}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {hasArrayContent(explanation.marketContext.industryRamifications) && (
                      <div>
                        <h4 className="font-medium text-purple-600">Industry Ramifications</h4>
                        <ul className="list-disc pl-5 mt-1 space-y-1">
                          {explanation.marketContext.industryRamifications.map((item, i) => (
                            <li key={i} className="text-sm leading-relaxed">{item}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </Card>
              )}

              {(hasArrayContent(explanation.strategicOutlook.keyMetrics) ||
                hasArrayContent(explanation.strategicOutlook.potentialScenarios) ||
                hasArrayContent(explanation.strategicOutlook.criticalFactors)) && (
                <Card className="p-4 transition-all duration-200 hover:shadow-md">
                  <h3 className="font-semibold text-lg mb-3 text-primary">Strategic Outlook</h3>
                  <div className="space-y-4">
                    {hasArrayContent(explanation.strategicOutlook.keyMetrics) && (
                      <div>
                        <h4 className="font-medium text-orange-600">Key Metrics to Monitor</h4>
                        <ul className="list-disc pl-5 mt-1 space-y-1">
                          {explanation.strategicOutlook.keyMetrics.map((item, i) => (
                            <li key={i} className="text-sm leading-relaxed">{item}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {hasArrayContent(explanation.strategicOutlook.potentialScenarios) && (
                      <div>
                        <h4 className="font-medium text-orange-600">Potential Scenarios</h4>
                        <ul className="list-disc pl-5 mt-1 space-y-1">
                          {explanation.strategicOutlook.potentialScenarios.map((item, i) => (
                            <li key={i} className="text-sm leading-relaxed">{item}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {hasArrayContent(explanation.strategicOutlook.criticalFactors) && (
                      <div>
                        <h4 className="font-medium text-orange-600">Critical Factors</h4>
                        <ul className="list-disc pl-5 mt-1 space-y-1">
                          {explanation.strategicOutlook.criticalFactors.map((item, i) => (
                            <li key={i} className="text-sm leading-relaxed">{item}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </Card>
              )}
            </div>
          ) : (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Invalid Analysis Data</AlertTitle>
              <AlertDescription>
                The analysis data is not in the expected format. Please try again.
                <MaterialButton
                  variant="outlined"
                  color="primary"
                  className="mt-4"
                  onClick={onClose}
                >
                  Close
                </MaterialButton>
              </AlertDescription>
            </Alert>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}