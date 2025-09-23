import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, ChevronDown, ChevronUp, Leaf, Cpu, Users, Globe, Plus } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";

interface HistoricalFeedProps {
  questions: any[];
  isLoading: boolean;
  isGuest?: boolean;
  onLoginRequired?: () => void;
}

const categories = [
  { value: "all", label: "All Categories" },
  { value: "science", label: "Science" },
  { value: "politics", label: "Politics" },
  { value: "history", label: "History" },
  { value: "technology", label: "Technology" },
  { value: "health", label: "Health" },
  { value: "economy", label: "Economy" },
  { value: "environment", label: "Environment" },
  { value: "ethics", label: "Ethics" },
  { value: "social", label: "Social Issues" },
  { value: "philosophy", label: "Philosophy" },
  { value: "law", label: "Law" },
  { value: "culture", label: "Culture" },
  { value: "other", label: "Other" },
];

const sortOptions = [
  { value: "relevance", label: "Most Relevant" },
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "consensus", label: "High Consensus" },
];

const categoryIcons: Record<string, any> = {
  environment: Leaf,
  technology: Cpu,
  social: Users,
  politics: Globe,
};

const getCategoryColor = (category: string) => {
  const colors: Record<string, string> = {
    science: "bg-blue-100 text-blue-800",
    environment: "bg-green-100 text-green-800",
    technology: "bg-purple-100 text-purple-800",
    politics: "bg-red-100 text-red-800",
    health: "bg-pink-100 text-pink-800",
    economy: "bg-yellow-100 text-yellow-800",
    social: "bg-cyan-100 text-cyan-800",
    ethics: "bg-indigo-100 text-indigo-800",
    philosophy: "bg-violet-100 text-violet-800",
    law: "bg-slate-100 text-slate-800",
    culture: "bg-orange-100 text-orange-800",
    history: "bg-amber-100 text-amber-800",
    other: "bg-muted text-muted-foreground",
  };
  return colors[category] || "bg-muted text-muted-foreground";
};

const groupQuestionsByCategory = (questions: any[]) => {
  const groups: Record<string, any[]> = {};
  
  questions.forEach(question => {
    const category = question.category;
    if (!groups[category]) {
      groups[category] = [];
    }
    groups[category].push(question);
  });

  return Object.entries(groups).map(([category, questions]) => ({
    category,
    questions,
    count: questions.length,
  }));
};

export default function HistoricalFeed({ 
  questions, 
  isLoading, 
  isGuest = false, 
  onLoginRequired 
}: HistoricalFeedProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [filterCategory, setFilterCategory] = useState("all");
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());
  const [loadMoreCount, setLoadMoreCount] = useState(0);
  const { isAuthenticated } = useAuth();

  // Fetch question metrics from API
  const questionIds = questions.map(q => q.id);
  const { data: questionMetrics = {} } = useQuery<Record<string, any>>({
    queryKey: ['/api/questions/metrics', questionIds],
    queryFn: async () => {
      const response = await apiRequest('POST', '/api/questions/metrics', { questionIds });
      return await response.json();
    },
    enabled: questionIds.length > 0,
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });

  // Filter and sort questions
  const filteredQuestions = questions.filter(question => {
    const matchesSearch = !searchQuery || 
      question.text.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === "all" || question.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  // Sort questions by creation date for recent questions section
  const sortedQuestions = [...filteredQuestions].sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  // Get recent questions (latest 4)
  const recentQuestions = sortedQuestions.slice(0, 4);

  // Group questions by category
  const questionGroups = groupQuestionsByCategory(filteredQuestions);

  const toggleGroup = (category: string) => {
    const newExpanded = new Set(expandedGroups);
    if (newExpanded.has(category)) {
      newExpanded.delete(category);
    } else {
      newExpanded.add(category);
    }
    setExpandedGroups(newExpanded);
  };

  const handleQuestionClick = (question: any) => {
    // Navigate to question detail page regardless of authentication status
    window.location.href = `/question/${question.id}`;
  };

  const getRelevanceScore = (question: any) => {
    const metrics = questionMetrics[question.id];
    return metrics?.relevanceScore ?? 0;
  };

  const getCommunityAnswerPercent = (question: any) => {
    const metrics = questionMetrics[question.id];
    return metrics?.communityAnswerPercent ?? 0;
  };

  const getConsensusScore = (question: any) => {
    const metrics = questionMetrics[question.id];
    return metrics?.consensusScore ?? 0;
  };

  if (isLoading) {
    return (
      <section className="space-y-6" data-testid="historical-feed-loading">
        <div className="flex items-center justify-between">
          <Skeleton className="h-7 w-32" />
          <div className="flex space-x-2">
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-10 w-32" />
          </div>
        </div>
        <Skeleton className="h-12 w-full" />
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-6" data-testid="historical-feed">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h2 className="text-xl font-bold text-foreground" data-testid="text-feed-title">
          Question Feed
        </h2>
        <div className="flex items-center space-x-2">
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-32 sm:w-40" data-testid="select-sort">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {sortOptions.map((option) => (
                <SelectItem 
                  key={option.value} 
                  value={option.value}
                  data-testid={`option-sort-${option.value}`}
                >
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Select value={filterCategory} onValueChange={setFilterCategory}>
            <SelectTrigger className="w-32 sm:w-40" data-testid="select-filter">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {categories.map((category) => (
                <SelectItem 
                  key={category.value} 
                  value={category.value}
                  data-testid={`option-filter-${category.value}`}
                >
                  {category.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Input
          type="text"
          placeholder="Search questions..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
          data-testid="input-search"
        />
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
      </div>

      {/* Recent Questions Section */}
      {!searchQuery && filterCategory === "all" && recentQuestions.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-foreground">Latest Questions</h3>
          <div className="space-y-3">
            {recentQuestions.map((question) => (
              <Card 
                key={question.id} 
                className="hover:bg-muted/20 transition-colors cursor-pointer"
                onClick={() => handleQuestionClick(question)}
                data-testid={`recent-question-${question.id}`}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-foreground mb-1 break-words">
                        {question.text}
                      </h4>
                      <div className="flex items-center space-x-2 text-sm text-muted-foreground mb-2">
                        <Badge className={`${getCategoryColor(question.category)} text-xs font-medium`}>
                          {question.category}
                        </Badge>
                        <span data-testid={`recent-question-time-${question.id}`}>
                          {formatDistanceToNow(new Date(question.createdAt), { addSuffix: true })}
                        </span>
                      </div>
                      <div className="flex items-center space-x-4 text-xs">
                        <span className="text-green-600 font-medium">
                          Relevance: {getRelevanceScore(question)}%
                        </span>
                        {isGuest ? (
                          <span className="text-primary font-medium">
                            Community: ??% - Log in to vote
                          </span>
                        ) : (
                          <span className="text-primary font-medium">
                            Community: {getCommunityAnswerPercent(question)}% Yes
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`text-lg font-bold ${
                        getConsensusScore(question) >= 80 ? 'text-green-600' : 
                        getConsensusScore(question) >= 60 ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                        {isGuest ? '??%' : `${getConsensusScore(question)}%`}
                      </div>
                      <div className="text-xs text-muted-foreground">Consensus</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Question Groups by Category */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-foreground">Browse by Category</h3>
        {questionGroups.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <Search className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">No questions found</h3>
              <p className="text-muted-foreground">
                {searchQuery || filterCategory 
                  ? "Try adjusting your search or filters" 
                  : "Be the first to ask a question!"}
              </p>
            </CardContent>
          </Card>
        ) : (
          questionGroups.map(({ category, questions, count }) => {
            const Icon = categoryIcons[category] || Globe;
            const isExpanded = expandedGroups.has(category);
            
            return (
              <Card key={category} className="overflow-hidden" data-testid={`group-${category}`}>
                <Collapsible>
                  <CollapsibleTrigger asChild>
                    <Button
                      variant="ghost"
                      className="w-full p-4 bg-muted/30 flex items-center justify-between hover:bg-muted/40 transition-colors"
                      onClick={() => toggleGroup(category)}
                      data-testid={`button-toggle-${category}`}
                    >
                      <div className="flex items-center space-x-3">
                        <Icon className={`h-5 w-5 ${category === 'environment' ? 'text-green-600 dark:text-green-400' : 
                          category === 'technology' ? 'text-blue-600 dark:text-blue-400' : 
                          category === 'social' ? 'text-purple-600 dark:text-purple-400' : 'text-muted-foreground'}`} />
                        <span className="font-medium text-foreground capitalize">
                          {category === 'social' ? 'Social Issues' : category}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {count} question{count !== 1 ? 's' : ''}
                        </span>
                      </div>
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-muted-foreground" />
                      )}
                    </Button>
                  </CollapsibleTrigger>
                  
                  <CollapsibleContent>
                    <div className="divide-y divide-border">
                      {questions.map((question) => (
                        <div
                          key={question.id}
                          className="p-4 hover:bg-muted/20 transition-colors cursor-pointer"
                          onClick={() => handleQuestionClick(question)}
                          data-testid={`question-item-${question.id}`}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1 min-w-0">
                              <h3 className="font-medium text-foreground mb-1 break-words">
                                {question.text}
                              </h3>
                              <div className="flex items-center space-x-2 text-sm text-muted-foreground mb-2">
                                <Badge className={`${getCategoryColor(question.category)} text-xs font-medium`}>
                                  {question.category}
                                </Badge>
                                <span data-testid={`question-time-${question.id}`}>
                                  {formatDistanceToNow(new Date(question.createdAt), { addSuffix: true })}
                                </span>
                                <span>•</span>
                                <span>
                                  {Math.floor(Math.random() * 20) + 5} comments
                                </span>
                              </div>
                              <div className="flex items-center space-x-4 text-xs">
                                <span className="text-green-600 font-medium">
                                  Relevance: {getRelevanceScore(question)}%
                                </span>
                                {isGuest ? (
                                  <span className="text-primary font-medium">
                                    Community: ??% - Log in to vote
                                  </span>
                                ) : (
                                  <span className="text-primary font-medium">
                                    Community: {getCommunityAnswerPercent(question)}% Yes
                                  </span>
                                )}
                              </div>
                            </div>
                            <div className="text-right">
                              <div className={`text-lg font-bold ${
                                getConsensusScore(question) >= 80 ? 'text-green-600' : 
                                getConsensusScore(question) >= 60 ? 'text-yellow-600' : 'text-red-600'
                              }`}>
                                {isGuest ? '??%' : `${getConsensusScore(question)}%`}
                              </div>
                              <div className="text-xs text-muted-foreground">Consensus</div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              </Card>
            );
          })
        )}
      </div>

      {/* Load More Button */}
      {questionGroups.length > 0 && (
        <div className="text-center pt-6">
          <Button
            variant="secondary"
            onClick={() => setLoadMoreCount(prev => prev + 1)}
            className="px-6 py-3 font-medium"
            data-testid="button-load-more"
          >
            <Plus className="mr-2 h-4 w-4" />
            Load More Questions
          </Button>
        </div>
      )}
    </section>
  );
}
