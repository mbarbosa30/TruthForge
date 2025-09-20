import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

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
  const getProgressCircleClass = (value: number) => {
    if (value >= 80) return 'metric-high';
    if (value >= 60) return 'metric-medium';
    return 'metric-low';
  };

  const formatPercent = (value?: number) => {
    return value ? Math.round(parseFloat(value.toString())) : 0;
  };

  return (
    <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-4" data-testid="metrics-display">
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="text-center group cursor-pointer" data-testid="metric-consensus">
            <div 
              className={`progress-circle ${getProgressCircleClass(formatPercent(metrics.consensusPercent))} mx-auto mb-2`}
              data-percent={formatPercent(metrics.consensusPercent)}
            />
            <div className="text-xs font-medium text-foreground">Consensus</div>
            <div className="text-xs text-muted-foreground">{formatPercent(metrics.consensusPercent)}%</div>
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <p className="max-w-xs">{metricDescriptions.consensus}</p>
        </TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <div className="text-center group cursor-pointer" data-testid="metric-confidence">
            <div 
              className={`progress-circle ${getProgressCircleClass(formatPercent(metrics.confidencePercent))} mx-auto mb-2`}
              data-percent={formatPercent(metrics.confidencePercent)}
            />
            <div className="text-xs font-medium text-foreground">Confidence</div>
            <div className="text-xs text-muted-foreground">{formatPercent(metrics.confidencePercent)}%</div>
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <p className="max-w-xs">{metricDescriptions.confidence}</p>
        </TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <div className="text-center group cursor-pointer" data-testid="metric-bias-awareness">
            <div 
              className={`progress-circle ${getProgressCircleClass(formatPercent(metrics.biasAwarenessPercent))} mx-auto mb-2`}
              data-percent={formatPercent(metrics.biasAwarenessPercent)}
            />
            <div className="text-xs font-medium text-foreground">Bias Aware</div>
            <div className="text-xs text-muted-foreground">{formatPercent(metrics.biasAwarenessPercent)}%</div>
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <p className="max-w-xs">{metricDescriptions.biasAwareness}</p>
        </TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <div className="text-center group cursor-pointer" data-testid="metric-reliability">
            <div 
              className={`progress-circle ${getProgressCircleClass(formatPercent(metrics.reliabilityPercent))} mx-auto mb-2`}
              data-percent={formatPercent(metrics.reliabilityPercent)}
            />
            <div className="text-xs font-medium text-foreground">Reliability</div>
            <div className="text-xs text-muted-foreground">{formatPercent(metrics.reliabilityPercent)}%</div>
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <p className="max-w-xs">{metricDescriptions.reliability}</p>
        </TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <div className="text-center group cursor-pointer" data-testid="metric-clarity">
            <div 
              className={`progress-circle ${getProgressCircleClass(formatPercent(metrics.clarityPercent))} mx-auto mb-2`}
              data-percent={formatPercent(metrics.clarityPercent)}
            />
            <div className="text-xs font-medium text-foreground">Clarity</div>
            <div className="text-xs text-muted-foreground">{formatPercent(metrics.clarityPercent)}%</div>
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <p className="max-w-xs">{metricDescriptions.clarity}</p>
        </TooltipContent>
      </Tooltip>
    </div>
  );
}
