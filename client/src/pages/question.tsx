import { useRoute } from "wouter";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/Header";
import ResultCard from "@/components/ResultCard";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Wifi, WifiOff, Loader2 } from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import SEOHead, { SEO_CONFIGS } from "@/components/SEOHead";
import { useSSE } from "@/hooks/useSSE";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";

export default function Question() {
  const [match, params] = useRoute("/question/:id");
  const [, setLocation] = useLocation();
  const { isAuthenticated } = useAuth();
  const [processingEvents, setProcessingEvents] = useState<string[]>([]);
  
  const { data: question, isLoading, error } = useQuery({
    queryKey: ['/api/questions', params?.id],
    enabled: !!params?.id,
    retry: false,
  });

  // Check if question is already processed to avoid unnecessary SSE connection
  const isQuestionProcessed = question && ((question as any).question?.isProcessed || (question as any).isProcessed);
  
  // Check if question was created recently (within last 2 minutes) to enable SSE even if processed
  const isRecentQuestion = question && (() => {
    try {
      const createdAt = new Date((question as any).question?.createdAt || (question as any).createdAt);
      const now = new Date();
      const timeDiff = now.getTime() - createdAt.getTime();
      return timeDiff < 2 * 60 * 1000; // 2 minutes
    } catch {
      return false;
    }
  })();
  
  // Enable SSE for real-time updates if question is not processed OR was created recently
  const { connectionStatus } = useSSE({
    questionId: params?.id || '',
    enabled: !!params?.id && (!isQuestionProcessed || !!isRecentQuestion),
    onEvent: (event: any) => {
      // Track processing events for UI feedback
      if (event.type === 'llm_processing') {
        setProcessingEvents(prev => [...prev, `${event.payload.llmName}: ${event.payload.status}`]);
      } else if (event.type === 'llm_complete') {
        setProcessingEvents(prev => [...prev, `${event.payload.llmName}: completed (${event.payload.processingTime}ms)`]);
      } else if (event.type === 'processing_complete') {
        setProcessingEvents(prev => [...prev, 'All LLMs completed!']);
      }
    }
  });

  if (!match || !params?.id) {
    return <div>Question not found</div>;
  }

  if (isLoading) {
    return (
      <div className="bg-background text-foreground min-h-screen" data-testid="question-page">
        <SEOHead title="Loading Question..." description="Loading question details and AI analysis..." />
        <Header />
        <main className="max-w-4xl mx-auto px-4 py-6">
          <Button 
            variant="ghost" 
            onClick={() => setLocation('/')}
            className="mb-6"
            data-testid="button-back"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Questions
          </Button>
          
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-muted rounded w-3/4"></div>
            <div className="h-64 bg-muted rounded"></div>
          </div>
        </main>
      </div>
    );
  }

  if (error || !question) {
    return (
      <div className="bg-background text-foreground min-h-screen" data-testid="question-page">
        <SEOHead {...SEO_CONFIGS.NOT_FOUND} />
        <Header />
        <main className="max-w-4xl mx-auto px-4 py-6">
          <Button 
            variant="ghost" 
            onClick={() => setLocation('/')}
            className="mb-6"
            data-testid="button-back"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Questions
          </Button>
          
          <div className="text-center py-12">
            <h2 className="text-2xl font-bold text-foreground mb-2">Question Not Found</h2>
            <p className="text-muted-foreground">This question may still be processing or doesn't exist.</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="bg-background text-foreground min-h-screen" data-testid="question-page">
      <SEOHead {...SEO_CONFIGS.QUESTION((question as any)?.question?.text || "Question Details")} />
      <Header />
      
      <main className="max-w-4xl mx-auto px-4 py-6">
        <div className="flex justify-between items-center mb-6">
          <Button 
            variant="ghost" 
            onClick={() => setLocation('/')}
            data-testid="button-back"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Questions
          </Button>

          {/* Real-time connection status */}
          <div className="flex items-center gap-2">
            {isQuestionProcessed && (
              <Badge variant="secondary" className="flex items-center gap-1" data-testid="status-complete">
                <Wifi className="h-3 w-3" />
                Analysis Complete
              </Badge>
            )}
            {!isQuestionProcessed && connectionStatus === 'connected' && (
              <Badge variant="secondary" className="flex items-center gap-1" data-testid="status-connected">
                <Wifi className="h-3 w-3" />
                Live Updates
              </Badge>
            )}
            {!isQuestionProcessed && connectionStatus === 'connecting' && (
              <Badge variant="outline" className="flex items-center gap-1" data-testid="status-connecting">
                <Loader2 className="h-3 w-3 animate-spin" />
                Connecting...
              </Badge>
            )}
            {!isQuestionProcessed && connectionStatus === 'error' && (
              <Badge variant="destructive" className="flex items-center gap-1" data-testid="status-error">
                <WifiOff className="h-3 w-3" />
                Connection Error
              </Badge>
            )}
          </div>
        </div>

        {/* Processing events display (for debugging/transparency) */}
        {processingEvents.length > 0 && (
          <div className="mb-4 p-4 bg-muted rounded-lg" data-testid="processing-events">
            <h3 className="text-sm font-medium mb-2">Real-time Processing:</h3>
            <div className="space-y-1">
              {processingEvents.slice(-5).map((event, index) => (
                <div key={index} className="text-xs text-muted-foreground font-mono">
                  {event}
                </div>
              ))}
            </div>
          </div>
        )}

        <ResultCard 
          question={question as any}
          isGuest={!isAuthenticated}
          showDetailedView={true}
          onLoginRequired={() => window.location.href = `/api/login?return=${encodeURIComponent(window.location.pathname)}`}
          data-testid={`result-card-${(question as any)?.question?.id || 'unknown'}`}
        />
      </main>
    </div>
  );
}