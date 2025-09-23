import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Progress } from "@/components/ui/progress";

interface MetricsDisplayProps {
  metrics: {
    consensusPercent?: number;
    confidencePercent?: number;
    biasAwarenessPercent?: number;
    reliabilityPercent?: number;
    clarityPercent?: number;
  };
}

const metricDescriptions = {
  consensus: "Fact-weighted agreement across LLMs to counter propaganda and groupthink",
  confidence: "Average self-assessed confidence adjusted for verifiable axioms vs unsubstantiated claims",
  biasAwareness: "Percentage of responses free from opinionated language and media-like phrases",
  reliability: "Percentage of claims that are cross-verifiable with empirical evidence",
  clarity: "Overall simplicity and readability with bonus for logical flow"
};

export default function MetricsDisplay({ metrics }: MetricsDisplayProps) {
  const getProgressColor = (value: number) => {
    if (value >= 80) return 'bg-green-500';
    if (value >= 60) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const formatPercent = (value?: number) => {
    return value ? Math.round(parseFloat(value.toString())) : 0;
  };

  return (
    <div className="space-y-3 mb-4" data-testid="metrics-display">
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="group cursor-pointer py-3" data-testid="metric-consensus">
            <div className="flex justify-between items-center mb-1">
              <div className="text-sm font-medium text-foreground">Consensus</div>
              <div className="text-sm text-muted-foreground">{formatPercent(metrics.consensusPercent)}%</div>
            </div>
            <Progress 
              value={formatPercent(metrics.consensusPercent)} 
              className="h-2"
            />
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <p className="max-w-xs">{metricDescriptions.consensus}</p>
        </TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <div className="group cursor-pointer py-3" data-testid="metric-confidence">
            <div className="flex justify-between items-center mb-1">
              <div className="text-sm font-medium text-foreground">Confidence</div>
              <div className="text-sm text-muted-foreground">{formatPercent(metrics.confidencePercent)}%</div>
            </div>
            <Progress 
              value={formatPercent(metrics.confidencePercent)} 
              className="h-2"
            />
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <p className="max-w-xs">{metricDescriptions.confidence}</p>
        </TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <div className="group cursor-pointer py-3" data-testid="metric-bias-awareness">
            <div className="flex justify-between items-center mb-1">
              <div className="text-sm font-medium text-foreground">Bias Aware</div>
              <div className="text-sm text-muted-foreground">{formatPercent(metrics.biasAwarenessPercent)}%</div>
            </div>
            <Progress 
              value={formatPercent(metrics.biasAwarenessPercent)} 
              className="h-2"
            />
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <p className="max-w-xs">{metricDescriptions.biasAwareness}</p>
        </TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <div className="group cursor-pointer py-3" data-testid="metric-reliability">
            <div className="flex justify-between items-center mb-1">
              <div className="text-sm font-medium text-foreground">Reliability</div>
              <div className="text-sm text-muted-foreground">{formatPercent(metrics.reliabilityPercent)}%</div>
            </div>
            <Progress 
              value={formatPercent(metrics.reliabilityPercent)} 
              className="h-2"
            />
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <p className="max-w-xs">{metricDescriptions.reliability}</p>
        </TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <div className="group cursor-pointer py-3" data-testid="metric-clarity">
            <div className="flex justify-between items-center mb-1">
              <div className="text-sm font-medium text-foreground">Clarity</div>
              <div className="text-sm text-muted-foreground">{formatPercent(metrics.clarityPercent)}%</div>
            </div>
            <Progress 
              value={formatPercent(metrics.clarityPercent)} 
              className="h-2"
            />
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <p className="max-w-xs">{metricDescriptions.clarity}</p>
        </TooltipContent>
      </Tooltip>
    </div>
  );
}
