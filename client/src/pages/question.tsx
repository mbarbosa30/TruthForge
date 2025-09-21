import { useRoute } from "wouter";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/Header";
import ResultCard from "@/components/ResultCard";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import SEOHead, { SEO_CONFIGS } from "@/components/SEOHead";

export default function Question() {
  const [match, params] = useRoute("/question/:id");
  const [, setLocation] = useLocation();
  const { isAuthenticated } = useAuth();
  
  const { data: question, isLoading, error } = useQuery({
    queryKey: ['/api/questions', params?.id],
    enabled: !!params?.id,
    retry: false,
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
      <SEOHead {...SEO_CONFIGS.QUESTION(question?.question?.text || "Question Details")} />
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

        <ResultCard 
          question={question}
          isGuest={!isAuthenticated}
          data-testid={`result-card-${question.id}`}
        />
      </main>
    </div>
  );
}