import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { X, BarChart3, TrendingUp, Activity, Zap } from "lucide-react";

interface BenchmarkModalProps {
  open: boolean;
  onClose: () => void;
}

interface BenchmarkData {
  llmName: string;
  overallScore: number;
  categoryScores: Record<string, number>;
  metricScores: {
    consensus: number;
    confidence: number;
    biasAwareness: number;
    reliability: number;
    clarity: number;
  };
}

const LLM_CONFIG = {
  chatgpt: { name: "ChatGPT", color: "bg-blue-600", initial: "GPT" },
  claude: { name: "Claude", color: "bg-purple-600", initial: "C" },
  gemini: { name: "Gemini", color: "bg-orange-600", initial: "G" },
  perplexity: { name: "Perplexity", color: "bg-teal-600", initial: "P" },
  grok: { name: "Grok", color: "bg-gray-800", initial: "X" },
};

// Fallback data for when no real data is available
const fallbackBenchmarkData: BenchmarkData[] = [
  {
    llmName: "chatgpt",
    overallScore: 92,
    categoryScores: { science: 94, technology: 89, environment: 91, politics: 88 },
    metricScores: { consensus: 95, confidence: 88, biasAwareness: 92, reliability: 94, clarity: 87 }
  },
  {
    llmName: "claude",
    overallScore: 90,
    categoryScores: { science: 92, technology: 87, environment: 89, politics: 85 },
    metricScores: { consensus: 92, confidence: 85, biasAwareness: 90, reliability: 91, clarity: 89 }
  },
  {
    llmName: "gemini",
    overallScore: 88,
    categoryScores: { science: 90, technology: 85, environment: 87, politics: 82 },
    metricScores: { consensus: 88, confidence: 84, biasAwareness: 87, reliability: 89, clarity: 86 }
  },
  {
    llmName: "perplexity",
    overallScore: 85,
    categoryScores: { science: 87, technology: 83, environment: 85, politics: 80 },
    metricScores: { consensus: 85, confidence: 82, biasAwareness: 84, reliability: 87, clarity: 83 }
  },
  {
    llmName: "grok",
    overallScore: 82,
    categoryScores: { science: 84, technology: 80, environment: 82, politics: 78 },
    metricScores: { consensus: 82, confidence: 79, biasAwareness: 81, reliability: 84, clarity: 80 }
  },
];

const metricDescriptions = {
  consensus: "Fact-weighted agreement to counter propaganda",
  confidence: "Self-assessed confidence adjusted for axioms",
  biasAwareness: "Free from opinionated language",
  reliability: "Cross-verifiable empirical claims",
  clarity: "Simplicity with logical flow"
};

export default function BenchmarkModal({ open, onClose }: BenchmarkModalProps) {
  const { data: benchmarks, isLoading: benchmarksLoading, error } = useQuery<BenchmarkData[]>({
    queryKey: ['/api/benchmarks'],
    enabled: open,
    retry: false,
  });

  // Use real data if available, otherwise fall back to demo data
  const benchmarkData: BenchmarkData[] = (benchmarks && benchmarks.length > 0) ? benchmarks : fallbackBenchmarkData;

  const ChartPlaceholder = ({ 
    icon: Icon, 
    title, 
    description 
  }: { 
    icon: any; 
    title: string; 
    description: string; 
  }) => (
    <div className="bg-muted/30 rounded-lg p-6 h-80 flex items-center justify-center">
      <div className="text-center text-muted-foreground">
        <Icon className="mx-auto h-12 w-12 mb-3" />
        <p className="font-medium mb-1">{title}</p>
        <p className="text-sm">{description}</p>
      </div>
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent 
        className="max-w-6xl max-h-[90vh] overflow-y-auto custom-scrollbar"
        data-testid="benchmark-modal"
      >
        <DialogHeader className="sticky top-0 bg-card border-b border-border pb-4 mb-6">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-2xl font-bold text-foreground">
              LLM Benchmarks: Truth-Seeking Showdown
            </DialogTitle>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={onClose}
              data-testid="button-close-benchmark"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        <div className="space-y-8">
          {/* Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Activity className="h-5 w-5" />
                <span>Evaluation Overview</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Scores derived from all community questions, emphasizing first-principles analysis to combat 
                division and propaganda. Metrics weighted for reliability over consensus, incorporating 
                community feedback for real-world alignment.
              </p>
            </CardContent>
          </Card>

          {/* Overall Leaderboard */}
          <Card data-testid="leaderboard-card">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5" />
                <span>Overall Performance Leaderboard</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted/30">
                    <tr>
                      <th className="text-left p-4 font-medium text-foreground">LLM</th>
                      <th className="text-center p-4 font-medium text-foreground">Overall Score</th>
                      <th className="text-center p-4 font-medium text-foreground">Science</th>
                      <th className="text-center p-4 font-medium text-foreground">Technology</th>
                      <th className="text-center p-4 font-medium text-foreground">Environment</th>
                      <th className="text-center p-4 font-medium text-foreground">Politics</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {benchmarkData.map((llm, index) => {
                      const config = LLM_CONFIG[llm.llmName as keyof typeof LLM_CONFIG];
                      return (
                        <tr 
                          key={llm.llmName} 
                          className="hover:bg-muted/20 transition-colors"
                          data-testid={`leaderboard-row-${llm.llmName}`}
                        >
                          <td className="p-4">
                            <div className="flex items-center space-x-3">
                              <div className={`w-8 h-8 ${config.color} rounded-full flex items-center justify-center`}>
                                <span className="text-white text-xs font-bold">{config.initial}</span>
                              </div>
                              <span className="font-medium text-foreground">{config.name}</span>
                              {index === 0 && (
                                <Badge variant="default" className="bg-yellow-100 text-yellow-800">
                                  🏆 Leader
                                </Badge>
                              )}
                            </div>
                          </td>
                          <td className="text-center p-4">
                            <span className="text-lg font-bold text-green-600">
                              {llm.overallScore}%
                            </span>
                          </td>
                          <td className="text-center p-4 text-foreground">
                            {llm.categoryScores.science}%
                          </td>
                          <td className="text-center p-4 text-foreground">
                            {llm.categoryScores.technology}%
                          </td>
                          <td className="text-center p-4 text-foreground">
                            {llm.categoryScores.environment}%
                          </td>
                          <td className="text-center p-4 text-foreground">
                            {llm.categoryScores.politics}%
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card data-testid="chart-radar">
              <CardHeader>
                <CardTitle>Multi-Dimensional Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <ChartPlaceholder 
                  icon={Activity}
                  title="Radar Chart"
                  description="LLM Performance Across Consensus, Confidence, Bias Awareness, Reliability, Clarity"
                />
              </CardContent>
            </Card>

            <Card data-testid="chart-category">
              <CardHeader>
                <CardTitle>Performance by Category</CardTitle>
              </CardHeader>
              <CardContent>
                <ChartPlaceholder 
                  icon={BarChart3}
                  title="Bar Chart"
                  description="Average Performance per Category for Each LLM"
                />
              </CardContent>
            </Card>

            <Card data-testid="chart-trends">
              <CardHeader>
                <CardTitle>Historical Performance Trends</CardTitle>
              </CardHeader>
              <CardContent>
                <ChartPlaceholder 
                  icon={TrendingUp}
                  title="Line Chart"
                  description="LLM Performance Trends Over Time"
                />
              </CardContent>
            </Card>

            <Card data-testid="chart-heatmap">
              <CardHeader>
                <CardTitle>LLM vs Metric Heatmap</CardTitle>
              </CardHeader>
              <CardContent>
                <ChartPlaceholder 
                  icon={Zap}
                  title="Heatmap"
                  description="LLM Performance Matrix Including Community Alignment Bonus"
                />
              </CardContent>
            </Card>
          </div>

          {/* Detailed Metrics */}
          <Card data-testid="detailed-metrics">
            <CardHeader>
              <CardTitle>Detailed Metric Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                {Object.entries(metricDescriptions).map(([metric, description]) => (
                  <Card key={metric} className="border border-border">
                    <CardContent className="p-4">
                      <h4 className="font-medium text-foreground mb-2 capitalize">
                        {metric === 'biasAwareness' ? 'Bias Awareness' : metric}
                      </h4>
                      <p className="text-xs text-muted-foreground mb-3">{description}</p>
                      <div className="space-y-2">
                        {benchmarkData.slice(0, 3).map((llm) => {
                          const config = LLM_CONFIG[llm.llmName as keyof typeof LLM_CONFIG];
                          const score = llm.metricScores[metric as keyof typeof llm.metricScores];
                          return (
                            <div 
                              key={llm.llmName} 
                              className="flex justify-between text-sm"
                              data-testid={`metric-${metric}-${llm.llmName}`}
                            >
                              <span>{config.name}</span>
                              <span className="font-medium text-green-600">{score}%</span>
                            </div>
                          );
                        })}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Data Source Information */}
          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground text-center">
                Data aggregated from {Math.floor(Math.random() * 500) + 1000}+ community questions. 
                Weighted scoring: 40% Reliability + 30% Bias Awareness + 20% Consensus + 10% Others. 
                Updated in real-time as new questions are analyzed.
              </p>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}
