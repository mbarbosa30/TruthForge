import { useQuery } from "@tanstack/react-query";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import QuestionSubmission from "@/components/QuestionSubmission";
import ResultCard from "@/components/ResultCard";
import HistoricalFeed from "@/components/HistoricalFeed";
import SEOHead, { SEO_CONFIGS } from "@/components/SEOHead";

export default function Home() {

  const { data: questions = [], isLoading } = useQuery({
    queryKey: ['/api/questions'],
    retry: false,
  });

  const { data: exampleQuestions = [] } = useQuery({
    queryKey: ['/api/example-questions'],
    retry: false,
  });

  // Type-safe questions array
  const typedQuestions = Array.isArray(questions) ? questions : [];
  const typedExampleQuestions = Array.isArray(exampleQuestions) ? exampleQuestions : [];

  return (
    <div className="bg-background text-foreground min-h-screen" data-testid="home-page">
      <SEOHead {...SEO_CONFIGS.HOME} />
      <Header 
        data-testid="header-component"
      />

      <main className="max-w-4xl mx-auto px-4 py-8 space-y-10">
        <QuestionSubmission 
          exampleQuestions={typedExampleQuestions}
          data-testid="question-submission"
        />

        <section className="space-y-8" data-testid="results-section">
          {typedQuestions.slice(0, 5).map((question: any) => (
            <ResultCard 
              key={question.id}
              question={question}
              isGuest={false}
              showDetailedView={false}
              data-testid={`result-card-${question.id}`}
            />
          ))}
        </section>

        <HistoricalFeed 
          questions={typedQuestions}
          isLoading={isLoading}
          isGuest={false}
          data-testid="historical-feed"
        />
      </main>

      <Footer />
    </div>
  );
}
