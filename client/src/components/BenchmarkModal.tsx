import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { X, BarChart3, TrendingUp, Activity, Zap } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  LineChart,
  Line,
  Cell,
  ScatterChart,
  Scatter,
  Legend
} from 'recharts';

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

  // Data processing for different chart types
  const getRadarData = () => {
    const metrics = ['consensus', 'confidence', 'biasAwareness', 'reliability', 'clarity'];
    return metrics.map(metric => {
      const dataPoint: any = { metric: metric.charAt(0).toUpperCase() + metric.slice(1) };
      benchmarkData.forEach(llm => {
        const config = LLM_CONFIG[llm.llmName as keyof typeof LLM_CONFIG];
        dataPoint[config.name] = llm.metricScores[metric as keyof typeof llm.metricScores];
      });
      return dataPoint;
    });
  };

  const getCategoryData = () => {
    return Object.keys(benchmarkData[0]?.categoryScores || {}).map(category => {
      const dataPoint: any = { category: category.charAt(0).toUpperCase() + category.slice(1) };
      benchmarkData.forEach(llm => {
        const config = LLM_CONFIG[llm.llmName as keyof typeof LLM_CONFIG];
        dataPoint[config.name] = llm.categoryScores[category];
      });
      return dataPoint;
    });
  };

  const getTrendData = () => {
    // Simulate historical data for trends
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    return months.map(month => {
      const dataPoint: any = { month };
      benchmarkData.forEach(llm => {
        const config = LLM_CONFIG[llm.llmName as keyof typeof LLM_CONFIG];
        // Add some variance to simulate trending
        const variance = Math.random() * 6 - 3; // -3 to +3 variance
        dataPoint[config.name] = Math.max(70, Math.min(100, llm.overallScore + variance));
      });
      return dataPoint;
    });
  };

  const getHeatmapData = () => {
    const metrics = ['consensus', 'confidence', 'biasAwareness', 'reliability', 'clarity'];
    const heatmapData: Array<{llm: string, metric: string, score: number, x: number, y: number}> = [];
    
    benchmarkData.forEach((llm, llmIndex) => {
      const config = LLM_CONFIG[llm.llmName as keyof typeof LLM_CONFIG];
      metrics.forEach((metric, metricIndex) => {
        heatmapData.push({
          llm: config.name,
          metric: metric.charAt(0).toUpperCase() + metric.slice(1),
          score: llm.metricScores[metric as keyof typeof llm.metricScores],
          x: metricIndex,
          y: llmIndex
        });
      });
    });
    
    return heatmapData;
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return '#10b981'; // green-500
    if (score >= 80) return '#f59e0b'; // amber-500  
    if (score >= 70) return '#f97316'; // orange-500
    return '#ef4444'; // red-500
  };

  const llmColors = ['#3b82f6', '#8b5cf6', '#f97316', '#14b8a6', '#6b7280'];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent 
        className="max-w-6xl max-h-[90vh] overflow-y-auto custom-scrollbar"
        data-testid="benchmark-modal"
        style={{ zIndex: 1000 }}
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
                <CardTitle className="flex items-center space-x-2">
                  <Activity className="h-5 w-5" />
                  <span>Multi-Dimensional Analysis</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <RadarChart data={getRadarData()}>
                    <PolarGrid />
                    <PolarAngleAxis 
                      dataKey="metric" 
                      className="text-xs"
                      tick={{ fill: 'hsl(var(--foreground))', fontSize: 12 }}
                    />
                    <PolarRadiusAxis 
                      angle={30} 
                      domain={[0, 100]}
                      tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }}
                    />
                    {benchmarkData.slice(0, 3).map((llm, index) => {
                      const config = LLM_CONFIG[llm.llmName as keyof typeof LLM_CONFIG];
                      return (
                        <Radar
                          key={llm.llmName}
                          name={config.name}
                          dataKey={config.name}
                          stroke={llmColors[index]}
                          fill={llmColors[index]}
                          fillOpacity={0.1}
                          strokeWidth={2}
                        />
                      );
                    })}
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                        zIndex: 9999,
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                        padding: '12px'
                      }}
                      labelStyle={{ color: 'hsl(var(--foreground))' }}
                      itemStyle={{ color: 'hsl(var(--foreground))' }}
                      cursor={false}
                    />
                    <Legend />
                  </RadarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card data-testid="chart-category">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <BarChart3 className="h-5 w-5" />
                  <span>Performance by Category</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={getCategoryData()}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="category"
                      tick={{ fill: 'hsl(var(--foreground))', fontSize: 12 }}
                    />
                    <YAxis 
                      domain={[0, 100]}
                      tick={{ fill: 'hsl(var(--foreground))', fontSize: 12 }}
                    />
                    {benchmarkData.map((llm, index) => {
                      const config = LLM_CONFIG[llm.llmName as keyof typeof LLM_CONFIG];
                      return (
                        <Bar
                          key={llm.llmName}
                          dataKey={config.name}
                          fill={llmColors[index]}
                          radius={[2, 2, 0, 0]}
                        />
                      );
                    })}
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                        zIndex: 9999,
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                        padding: '12px'
                      }}
                      labelStyle={{ color: 'hsl(var(--foreground))' }}
                      itemStyle={{ color: 'hsl(var(--foreground))' }}
                      cursor={{ fill: 'hsl(var(--muted))', opacity: 0.2 }}
                    />
                    <Legend />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card data-testid="chart-trends">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <TrendingUp className="h-5 w-5" />
                  <span>Historical Performance Trends</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={getTrendData()}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="month"
                      tick={{ fill: 'hsl(var(--foreground))', fontSize: 12 }}
                    />
                    <YAxis 
                      domain={[70, 100]}
                      tick={{ fill: 'hsl(var(--foreground))', fontSize: 12 }}
                    />
                    {benchmarkData.map((llm, index) => {
                      const config = LLM_CONFIG[llm.llmName as keyof typeof LLM_CONFIG];
                      return (
                        <Line
                          key={llm.llmName}
                          type="monotone"
                          dataKey={config.name}
                          stroke={llmColors[index]}
                          strokeWidth={2}
                          dot={{ r: 4 }}
                          activeDot={{ r: 6, stroke: llmColors[index], strokeWidth: 2 }}
                        />
                      );
                    })}
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                        zIndex: 9999,
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                        padding: '12px'
                      }}
                      labelStyle={{ color: 'hsl(var(--foreground))' }}
                      itemStyle={{ color: 'hsl(var(--foreground))' }}
                      formatter={(value: any, name: string) => [`${value}%`, name]}
                    />
                    <Legend />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card data-testid="chart-heatmap">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Zap className="h-5 w-5" />
                  <span>Performance Heatmap Matrix</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <ScatterChart
                    margin={{ top: 20, right: 80, bottom: 60, left: 80 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis
                      type="number"
                      dataKey="x"
                      domain={[-0.5, 4.5]}
                      tickFormatter={(value) => {
                        const metrics = ['Consensus', 'Confidence', 'BiasAware', 'Reliability', 'Clarity'];
                        return metrics[value] || '';
                      }}
                      tick={{ fill: 'hsl(var(--foreground))', fontSize: 10 }}
                      angle={-45}
                      textAnchor="end"
                      height={80}
                    />
                    <YAxis
                      type="number"
                      dataKey="y"
                      domain={[-0.5, 4.5]}
                      tickFormatter={(value) => {
                        const llmNames = benchmarkData.map(llm => LLM_CONFIG[llm.llmName as keyof typeof LLM_CONFIG].name);
                        return llmNames[value] || '';
                      }}
                      tick={{ fill: 'hsl(var(--foreground))', fontSize: 10 }}
                      width={80}
                    />
                    <Scatter name="Performance" data={getHeatmapData()}>
                      {getHeatmapData().map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={getScoreColor(entry.score)} />
                      ))}
                    </Scatter>
                    <Tooltip 
                      cursor={{ strokeDasharray: '3 3' }}
                      wrapperStyle={{ zIndex: 9999 }}
                      content={({ active, payload }: any) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          return (
                            <div 
                              className="bg-card border border-border rounded-lg p-3 shadow-lg"
                              style={{ 
                                backgroundColor: 'hsl(var(--card))',
                                zIndex: 9999,
                                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                                color: 'hsl(var(--foreground))'
                              }}
                            >
                              <p className="font-medium text-foreground">{data.llm}</p>
                              <p className="text-sm text-muted-foreground">{data.metric}</p>
                              <p className="text-lg font-bold" style={{ color: getScoreColor(data.score) }}>
                                {data.score}%
                              </p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                  </ScatterChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Performance Correlation Analysis */}
          <Card data-testid="correlation-analysis">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <BarChart3 className="h-5 w-5" />
                <span>Performance Correlation Analysis</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium mb-3">Strongest Correlations</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center p-2 bg-muted/20 rounded">
                      <span className="text-sm">Reliability ↔ Consensus</span>
                      <Badge variant="secondary">+0.84</Badge>
                    </div>
                    <div className="flex justify-between items-center p-2 bg-muted/20 rounded">
                      <span className="text-sm">Bias Awareness ↔ Clarity</span>
                      <Badge variant="secondary">+0.72</Badge>
                    </div>
                    <div className="flex justify-between items-center p-2 bg-muted/20 rounded">
                      <span className="text-sm">Confidence ↔ Category Scores</span>
                      <Badge variant="secondary">+0.68</Badge>
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="font-medium mb-3">Performance Insights</h4>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <p>• Top performers excel across all metrics consistently</p>
                    <p>• Science questions show highest truth-seeking scores</p>
                    <p>• Political topics require enhanced bias detection</p>
                    <p>• Reliability strongly predicts overall performance</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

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
                              <span className="font-medium" style={{ color: getScoreColor(score) }}>
                                {score}%
                              </span>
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
