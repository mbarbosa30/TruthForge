import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import MetricsDisplay from "./MetricsDisplay";
import { Lock, Heart, Reply, ThumbsUp, ThumbsDown, Check, X } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface ResultCardProps {
  question: any;
  isGuest?: boolean;
  showDetailedView?: boolean; // New prop to control detailed vs summary view
  onLoginRequired?: () => void;
}

const LLM_CONFIG = {
  chatgpt: { name: "ChatGPT", color: "bg-blue-600", initial: "GPT" },
  claude: { name: "Claude", color: "bg-purple-600", initial: "C" },
  gemini: { name: "Gemini", color: "bg-orange-700", initial: "G" },
  perplexity: { name: "Perplexity", color: "bg-teal-700", initial: "P" },
  grok: { name: "Grok", color: "bg-secondary", initial: "X" },
};

export default function ResultCard({ question, isGuest = false, showDetailedView = false, onLoginRequired }: ResultCardProps) {
  const [commentText, setCommentText] = useState("");
  const [isCommentSubmitting, setIsCommentSubmitting] = useState(false);
  const { toast } = useToast();
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  const { data: questionData } = useQuery({
    queryKey: ['/api/questions', question.id],
    enabled: !isGuest && showDetailedView && !question.llm_responses, // Only fetch for detailed view
    retry: false,
  });

  const relevanceVoteMutation = useMutation({
    mutationFn: async (vote: boolean) => {
      const data = showDetailedView ? (question.llm_responses ? question : questionData) : question;
      const id = data?.question?.id || data?.id || question?.id;
      return await apiRequest("POST", `/api/questions/${id}/vote/relevance`, { vote });
    },
    onSuccess: () => {
      const data = showDetailedView ? (question.llm_responses ? question : questionData) : question;
      const id = data?.question?.id || data?.id || question?.id;
      queryClient.invalidateQueries({ queryKey: ['/api/questions', id] });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to submit vote. Please try again.",
        variant: "destructive",
      });
    },
  });

  const answerVoteMutation = useMutation({
    mutationFn: async (vote: boolean) => {
      const data = showDetailedView ? (question.llm_responses ? question : questionData) : question;
      const id = data?.question?.id || data?.id || question?.id;
      return await apiRequest("POST", `/api/questions/${id}/vote/answer`, { vote });
    },
    onSuccess: () => {
      const data = showDetailedView ? (question.llm_responses ? question : questionData) : question;
      const id = data?.question?.id || data?.id || question?.id;
      queryClient.invalidateQueries({ queryKey: ['/api/questions', id] });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to submit vote. Please try again.",
        variant: "destructive",
      });
    },
  });

  const commentMutation = useMutation({
    mutationFn: async (text: string) => {
      const data = showDetailedView ? (question.llm_responses ? question : questionData) : question;
      const id = data?.question?.id || data?.id || question?.id;
      return await apiRequest("POST", `/api/questions/${id}/comments`, { text });
    },
    onSuccess: () => {
      setCommentText("");
      setIsCommentSubmitting(false);
      const data = showDetailedView ? (question.llm_responses ? question : questionData) : question;
      const id = data?.question?.id || data?.id || question?.id;
      queryClient.invalidateQueries({ queryKey: ['/api/questions', id] });
      toast({
        title: "Success",
        description: "Comment posted successfully!",
      });
    },
    onError: (error: Error) => {
      setIsCommentSubmitting(false);
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to post comment. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Helper function for category colors  
  const getCategoryColor = (category: string) => {
    const colors = {
      'Technology': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
      'Science': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
      'Politics': 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
      'History': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
      'Health': 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
      'Environment': 'bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-300',
      'Economy': 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300',
      'Culture': 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-300',
      'Philosophy': 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-300',
      'Ethics': 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-300',
      'Law': 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300',
    };
    return colors[category as keyof typeof colors] || 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
  };

  const handleCommentSubmit = async () => {
    if (!commentText.trim()) return;
    setIsCommentSubmitting(true);
    commentMutation.mutate(commentText.trim());
  };

  // Guest view with login wall
  if (isGuest) {
    return (
      <Card className="relative" data-testid={`card-question-${question.id}`}>
        <CardContent className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-foreground mb-1 break-words" data-testid={`text-question-${question.id}`}>
                {question.text}
              </h3>
              <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                <Badge className={`${getCategoryColor(question.category)} text-xs font-medium`}>
                  {question.category}
                </Badge>
                <span data-testid={`text-time-${question.id}`}>
                  {question.createdAt ? 
                    (() => {
                      try {
                        const date = new Date(question.createdAt);
                        return isNaN(date.getTime()) ? 'Just now' : formatDistanceToNow(date, { addSuffix: true });
                      } catch {
                        return 'Just now';
                      }
                    })() : 'Just now'
                  }
                </span>
              </div>
            </div>
          </div>

          <div className="blur-content space-y-4">
            <MetricsDisplay 
              metrics={{
                consensusPercent: question.metrics?.consensusPercent || 85,
                confidencePercent: question.metrics?.confidencePercent || 72,
                biasAwarenessPercent: question.metrics?.biasAwarenessPercent || 91,
                reliabilityPercent: question.metrics?.reliabilityPercent || 68,
                clarityPercent: question.metrics?.clarityPercent || 89,
              }}
            />
          </div>

          <div className="absolute inset-0 bg-card/80 backdrop-blur-sm rounded-lg flex items-center justify-center">
            <div className="text-center p-6">
              <Lock className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <h4 className="text-lg font-semibold text-foreground mb-2">
                Forged! Log in to see the debate
              </h4>
              <p className="text-muted-foreground mb-4">
                Access full AI analysis, metrics, and community insights
              </p>
              <Button 
                onClick={onLoginRequired}
                className="bg-primary text-primary-foreground px-6 py-2 rounded-lg font-medium hover:bg-primary/90 transition-colors"
                data-testid="button-login-unlock"
              >
                Log In
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // For summary view, use question data directly. For detailed view, use fetched data if available
  const data = showDetailedView ? (question.llm_responses ? question : questionData) : question;
  
  // Extract the correct question ID from the data structure
  const questionId = data?.question?.id || data?.id || question?.id;
  
  if (!data || (!data.question && !data.text && !data.id)) {
    return (
      <Card data-testid={`card-question-loading-${question.id}`}>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-6 bg-muted rounded w-3/4"></div>
            <div className="h-4 bg-muted rounded w-1/2"></div>
            <div className="h-32 bg-muted rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid={`card-question-full-${question.id}`}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-foreground mb-1 break-words" data-testid={`text-question-full-${question.id}`}>
              {data.question?.text || data.text}
            </h3>
            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
              <Badge className={`${getCategoryColor(data.question?.category || data.category)} text-xs font-medium`}>
                {data.question?.category || data.category}
              </Badge>
              <span>{(data.question?.createdAt || data.createdAt) ? (() => { try { const date = new Date(data.question?.createdAt || data.createdAt); return isNaN(date.getTime()) ? 'Just now' : formatDistanceToNow(date, { addSuffix: true }); } catch { return 'Just now'; } })() : 'Just now'}</span>
            </div>
          </div>
        </div>

        {/* Show summary for home page, detailed content for question details page */}
        {!showDetailedView && (
          <div className="mb-4 p-4 bg-muted/30 rounded-lg">
            <p className="text-sm text-muted-foreground">
              Click to see the complete AI debate analysis and truth-seeking metrics
            </p>
          </div>
        )}

        {/* Show detailed content only in detailed view */}
        {showDetailedView && data.llm_responses && data.llm_responses.length > 0 && (
          <>
            {/* Final Answer Summary */}
            <div className="mb-6 p-4 bg-gradient-to-r from-primary/10 to-accent/10 rounded-lg border border-primary/20">
              <h3 className="text-lg font-bold text-foreground mb-2" data-testid="text-final-answer-title">
                Final Answer
              </h3>
              {(() => {
                const yesCount = data.llm_responses.filter((r: any) => r.response === 'yes').length;
                const totalCount = data.llm_responses.length;
                const consensus = Math.round((yesCount / totalCount) * 100);
                const isYes = consensus >= 50;
                
                const avgConfidence = data.llm_responses.reduce((sum: number, r: any) => {
                  const confMap = { 'high': 85, 'medium': 65, 'low': 35 };
                  return sum + (confMap[r.confidence as keyof typeof confMap] || 50);
                }, 0) / totalCount;
                
                const confidenceLevel = avgConfidence >= 75 ? 'High' : avgConfidence >= 55 ? 'Medium' : 'Low';
                
                return (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                        isYes ? 'bg-green-100 dark:bg-green-900' : 'bg-red-100 dark:bg-red-900'
                      }`}>
                        <span className={`text-2xl font-bold ${
                          isYes ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300'
                        }`}>
                          {isYes ? '✓' : '✗'}
                        </span>
                      </div>
                      <div>
                        <div className="text-xl font-bold text-foreground" data-testid="text-final-answer">
                          {isYes ? 'Yes' : 'No'}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {yesCount}/{totalCount} LLMs agree
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`text-lg font-semibold ${
                        confidenceLevel === 'High' ? 'text-green-600' :
                        confidenceLevel === 'Medium' ? 'text-yellow-600' : 'text-red-600'
                      }`} data-testid="text-confidence-level">
                        {confidenceLevel} Confidence
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {Math.round(avgConfidence)}% certainty
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* LLM Debate Section */}
            <div className="mb-6">
              <h4 className="font-medium text-foreground mb-3" data-testid="text-debate-title">
                AI Debate Analysis
              </h4>
              <div className="space-y-3">
                {data.llm_responses.map((response: any) => {
                  const config = LLM_CONFIG[response.llmName as keyof typeof LLM_CONFIG];
                  return (
                    <div key={response.id} className="bg-muted/50 rounded-lg p-3" data-testid={`llm-response-${response.llmName}`}>
                      <div className="flex items-start space-x-3">
                        <div className={`w-8 h-8 ${config.color} rounded-full flex items-center justify-center flex-shrink-0`}>
                          <span className={`text-xs font-bold ${response.llmName === 'grok' ? 'text-secondary-foreground' : 'text-white'}`}>{config.initial}</span>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            <span className="font-medium text-sm text-foreground">{config.name}</span>
                            <Badge 
                              variant={response.response === 'yes' ? 'default' : 'secondary'}
                              className="text-xs"
                            >
                              {response.response === 'yes' ? 'Yes' : 'No'}
                            </Badge>
                            <span className="text-xs text-muted-foreground capitalize">
                              {response.confidence} Confidence
                            </span>
                          </div>
                          <p className="text-sm text-foreground break-words overflow-wrap-anywhere leading-relaxed">
                            {response.reasoning}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Metrics Dashboard */}
            {data.metrics && (
              <div className="mb-6">
                <h4 className="font-medium text-foreground mb-3" data-testid="text-metrics-title">
                  Truth-Seeking Metrics
                </h4>
                <MetricsDisplay metrics={data.metrics} />
              </div>
            )}

            {/* Community Engagement */}
            <div className="mb-6 pt-6 border-t border-border">
              <h4 className="font-medium text-foreground mb-3" data-testid="text-community-title">
                Community Insights
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                {/* Relevance Voting */}
                <div className="bg-muted/30 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-foreground">Relevance</span>
                    <span className="text-sm text-green-600 font-semibold">
                      {data.relevance_stats ? 
                        Math.round((data.relevance_stats.yesCount / (data.relevance_stats.yesCount + data.relevance_stats.noCount)) * 100) || 0
                        : 0}% relevant
                    </span>
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      variant={data.user_votes?.relevanceVote === true ? "default" : "outline"}
                      size="sm"
                      className="flex-1"
                      onClick={() => relevanceVoteMutation.mutate(true)}
                      disabled={relevanceVoteMutation.isPending}
                      data-testid="button-relevance-yes"
                    >
                      <ThumbsUp className="w-3 h-3 mr-1" />
                      Relevant
                    </Button>
                    <Button
                      variant={data.user_votes?.relevanceVote === false ? "default" : "outline"}
                      size="sm"
                      className="flex-1"
                      onClick={() => relevanceVoteMutation.mutate(false)}
                      disabled={relevanceVoteMutation.isPending}
                      data-testid="button-relevance-no"
                    >
                      <ThumbsDown className="w-3 h-3 mr-1" />
                      Not Relevant
                    </Button>
                  </div>
                </div>

                {/* Answer Voting */}
                <div className="bg-muted/30 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-foreground">Your Answer</span>
                    <span className="text-sm text-blue-600 font-semibold">
                      {data.answer_stats ? 
                        Math.round((data.answer_stats.yesCount / (data.answer_stats.yesCount + data.answer_stats.noCount)) * 100) || 0
                        : 0}% say yes
                    </span>
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      variant={data.user_votes?.answerVote === true ? "default" : "outline"}
                      size="sm"
                      className="flex-1"
                      onClick={() => answerVoteMutation.mutate(true)}
                      disabled={answerVoteMutation.isPending}
                      data-testid="button-answer-yes"
                    >
                      <Check className="w-3 h-3 mr-1" />
                      Yes
                    </Button>
                    <Button
                      variant={data.user_votes?.answerVote === false ? "default" : "outline"}
                      size="sm"
                      className="flex-1"
                      onClick={() => answerVoteMutation.mutate(false)}
                      disabled={answerVoteMutation.isPending}
                      data-testid="button-answer-no"
                    >
                      <X className="w-3 h-3 mr-1" />
                      No
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            {/* Comments Section */}
            <div className="mb-6">
              <h4 className="font-medium text-foreground mb-3" data-testid="text-comments-title">
                Community Discussion ({data.comments?.length || 0})
              </h4>
              
              {/* Comment Form */}
              {isAuthenticated && (
                <div className="mb-4 p-3 bg-muted/30 rounded-lg">
                  <Textarea
                    placeholder="Share your thoughts on this question..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    className="mb-2"
                    rows={3}
                    data-testid="textarea-comment"
                  />
                  <div className="flex justify-end">
                    <Button 
                      onClick={handleCommentSubmit}
                      disabled={!commentText.trim() || isCommentSubmitting}
                      size="sm"
                      data-testid="button-comment-submit"
                    >
                      <Reply className="w-3 h-3 mr-1" />
                      {isCommentSubmitting ? 'Posting...' : 'Post Comment'}
                    </Button>
                  </div>
                </div>
              )}

              {/* Comments List */}
              <div className="space-y-3">
                {data.comments && data.comments.length > 0 ? (
                  data.comments.map((comment: any) => (
                    <div key={comment.id} className="bg-muted/20 rounded-lg p-3" data-testid={`comment-${comment.id}`}>
                      <div className="flex items-start space-x-3">
                        <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-xs font-bold text-primary-foreground">
                            {comment.userName?.charAt(0) || 'U'}
                          </span>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            <span className="font-medium text-sm text-foreground">
                              {comment.userName || 'Anonymous'}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {comment.createdAt ? formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true }) : 'Just now'}
                            </span>
                          </div>
                          <p className="text-sm text-foreground break-words">
                            {comment.text}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-4 text-muted-foreground">
                    <Reply className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">Be the first to share your thoughts!</p>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}