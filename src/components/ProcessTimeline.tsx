import { CheckCircle2, CircleDot, Newspaper, Brain, FileText, AlertCircle } from 'lucide-react';
import { cn } from "@/lib/utils";

export type ProcessStep = 'collecting' | 'analyzing' | 'explaining' | 'completed';

interface ProcessMetrics {
  collecting?: {
    sourcesScanned: number;
    articlesFetched: number;
  };
  analyzing?: {
    pointsAnalyzed: number;
    pointsSummarized: number;
  };
  explaining?: {
    wordsSummarized: number;
    keyAreasCovered: number;
  };
}

interface ProcessTimelineProps {
  currentStep: ProcessStep;
  errors: {
    articles?: string | null;
    analysis?: string | null;
    explanation?: string | null;
  };
  metrics?: ProcessMetrics;
}

const steps = [
  {
    id: 'collecting',
    label: 'Collecting News',
    description: 'Scanning latest sources',
    Icon: Newspaper,
  },
  {
    id: 'analyzing',
    label: 'AI Analysis',
    description: 'Processing insights',
    Icon: Brain,
  },
  {
    id: 'explaining',
    label: 'Generating Summary',
    description: 'Creating explanation',
    Icon: FileText,
  },
];

const getStepStatus = (
  stepId: string, 
  currentStep: ProcessStep, 
  errors: ProcessTimelineProps['errors']
) => {
  let status: 'completed' | 'current' | 'upcoming' | 'error' | 'cached' = 'upcoming';
  let errorMessage = '';

  const stepOrder = ['collecting', 'analyzing', 'explaining'];
  const currentStepIndex = stepOrder.indexOf(currentStep);
  const thisStepIndex = stepOrder.indexOf(stepId);

  // Check for errors first
  if (stepId === 'collecting' && errors.articles) {
    status = 'error';
    errorMessage = errors.articles;
  } else if (stepId === 'analyzing' && errors.analysis) {
    status = 'error';
    errorMessage = errors.analysis;
  } else if (stepId === 'explaining' && errors.explanation) {
    status = 'error';
    errorMessage = errors.explanation;
  }
  // If no error, determine status based on completion
  else if (currentStep === 'completed') {
    // When process is complete, all steps are marked as completed
    status = 'completed';
  } else if (thisStepIndex === currentStepIndex) {
    // Current step is in progress
    status = 'current';
  } else if (thisStepIndex < currentStepIndex) {
    // Previous steps are completed
    status = 'completed';
  }
  // Steps after current remain as upcoming

  return { status, errorMessage };
};

const getFriendlyErrorMessage = (stepId: string, errorMessage: string | null): string => {
  if (!errorMessage) return 'An unexpected error occurred. Please try again.';

  // Common network-related errors
  if (errorMessage.includes('network') || errorMessage.includes('ECONNREFUSED') || errorMessage.includes('fetch')) {
    return 'Unable to connect to the news service. Please check your internet connection and try again.';
  }

  // Timeout errors
  if (errorMessage.includes('timeout') || errorMessage.includes('ETIMEDOUT')) {
    return 'The request took too long to complete. Please try again.';
  }

  // Step-specific friendly messages
  switch (stepId) {
    case 'collecting':
      if (errorMessage.includes('rate limit') || errorMessage.includes('429')) {
        return 'We\'ve reached our news service limit. Please wait a moment and try again.';
      }
      if (errorMessage.includes('404')) {
        return 'No news articles found. Try adjusting your search criteria.';
      }
      return 'Unable to fetch news articles. Please try again.';

    case 'analyzing':
      if (errorMessage.includes('no articles') || errorMessage.includes('empty')) {
        return 'No articles available for analysis. Please try searching for different news.';
      }
      return 'Unable to analyze the news articles. Please try again.';

    case 'explaining':
      if (errorMessage.includes('no analysis') || errorMessage.includes('No analysis points available')) {
        return 'Not enough information to generate an explanation. Please wait for the analysis to complete.';
      }
      return 'Unable to generate the explanation. Please try again.';

    default:
      return 'An unexpected error occurred. Please try again.';
  }
};

const getStepDescription = (
  stepId: string,
  status: string,
  errorMessage: string | null,
  metrics?: ProcessMetrics
): string => {
  if (status === 'error') return getFriendlyErrorMessage(stepId, errorMessage);
  
  if (status === 'current' && metrics) {
    switch (stepId) {
      case 'collecting':
        if (metrics.collecting) {
          return `${metrics.collecting.sourcesScanned} sources scanned, ${metrics.collecting.articlesFetched} articles fetched`;
        }
        break;
      case 'analyzing':
        if (metrics.analyzing) {
          return `${metrics.analyzing.pointsAnalyzed} points analyzed, ${metrics.analyzing.pointsSummarized} points summarized`;
        }
        break;
      case 'explaining':
        if (metrics.explaining) {
          return `${metrics.explaining.wordsSummarized} words summarized, ${metrics.explaining.keyAreasCovered} key areas covered`;
        }
        break;
    }
  }

  // Default descriptions
  switch (stepId) {
    case 'collecting':
      return 'Scanning latest sources';
    case 'analyzing':
      return 'Processing insights';
    case 'explaining':
      return 'Creating explanation';
    default:
      return '';
  }
};

export function ProcessTimeline({ currentStep, errors, metrics }: ProcessTimelineProps) {
  return (
    <div className="w-full mb-6">
      <div className="flex justify-between">
        {steps.map((step, index) => {
          const { status, errorMessage } = getStepStatus(step.id, currentStep, errors);
          const Icon = step.Icon;

          return (
            <div key={step.id} className="flex flex-1 items-center">
              <div className={cn(
                "flex flex-col items-center flex-1",
                index !== steps.length - 1 && "relative"
              )}>
                {/* Step indicator */}
                <div className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center",
                  status === 'completed' && "bg-green-100 text-green-600",
                  status === 'current' && "bg-blue-100 text-blue-600",
                  status === 'error' && "bg-red-100 text-red-600",
                  status === 'upcoming' && "bg-gray-100 text-gray-400"
                )}>
                  {status === 'completed' && <CheckCircle2 className="w-6 h-6" />}
                  {status === 'current' && <CircleDot className="w-6 h-6 animate-pulse" />}
                  {status === 'error' && <AlertCircle className="w-6 h-6" />}
                  {status === 'upcoming' && <Icon className="w-6 h-6" />}
                </div>

                {/* Connecting line */}
                {index !== steps.length - 1 && (
                  <div className={cn(
                    "absolute top-5 left-1/2 w-full h-[2px]",
                    status === 'completed' ? "bg-green-200" : "bg-gray-200"
                  )} />
                )}

                {/* Label and description */}
                <div className="mt-3 text-center">
                  <div className={cn(
                    "font-medium",
                    status === 'completed' && "text-green-600",
                    status === 'current' && "text-blue-600",
                    status === 'error' && "text-red-600",
                    status === 'upcoming' && "text-gray-400"
                  )}>
                    {step.label}
                  </div>
                  <div className={cn(
                    "text-sm",
                    status === 'error' ? "text-red-500" : "text-gray-500"
                  )}>
                    {getStepDescription(step.id, status, errorMessage, metrics)}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}