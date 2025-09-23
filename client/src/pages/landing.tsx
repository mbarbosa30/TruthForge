import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import QuestionSubmission from "@/components/QuestionSubmission";
import ResultCard from "@/components/ResultCard";
import HistoricalFeed from "@/components/HistoricalFeed";
import AuthModal from "@/components/AuthModal";
import SEOHead, { SEO_CONFIGS } from "@/components/SEOHead";

export default function Landing() {
  const [showAuthModal, setShowAuthModal] = useState(false);

  const { data: questions = [], isLoading } = useQuery({
    queryKey: ['/api/questions'],
    retry: false,
  });

  const { data: exampleQuestions = [] } = useQuery({
    queryKey: ['/api/example-questions'],
    retry: false,
  });

  return (
    <div className="bg-background text-foreground min-h-screen" data-testid="landing-page">
      <SEOHead {...SEO_CONFIGS.LANDING} />
      <Header 
        onToggleAuth={() => setShowAuthModal(true)}
        data-testid="header-component"
      />

      <main className="max-w-4xl mx-auto px-4 py-6 space-y-8">
        <QuestionSubmission 
          exampleQuestions={exampleQuestions}
          onLoginRequired={() => setShowAuthModal(true)}
          data-testid="question-submission"
        />

        <section className="space-y-6" data-testid="results-section">
          {questions.slice(0, 1).map((question: any) => (
            <ResultCard 
              key={question.id}
              question={question}
              isGuest={true}
              onLoginRequired={() => setShowAuthModal(true)}
              data-testid={`result-card-${question.id}`}
            />
          ))}
        </section>

        <HistoricalFeed 
          questions={questions}
          isLoading={isLoading}
          isGuest={false}
          onLoginRequired={() => setShowAuthModal(true)}
          data-testid="historical-feed"
        />
      </main>

      <AuthModal 
        open={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        data-testid="auth-modal"
      />
      
      <Footer />
    </div>
  );
}
