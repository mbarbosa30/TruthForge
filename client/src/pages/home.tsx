import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/Header";
import QuestionSubmission from "@/components/QuestionSubmission";
import ResultCard from "@/components/ResultCard";
import HistoricalFeed from "@/components/HistoricalFeed";
import BenchmarkModal from "@/components/BenchmarkModal";

export default function Home() {
  const [showBenchmarkModal, setShowBenchmarkModal] = useState(false);

  const { data: questions = [], isLoading } = useQuery({
    queryKey: ['/api/questions'],
    retry: false,
  });

  const { data: exampleQuestions = [] } = useQuery({
    queryKey: ['/api/example-questions'],
    retry: false,
  });

  return (
    <div className="bg-background text-foreground min-h-screen" data-testid="home-page">
      <Header 
        onOpenBenchmarks={() => setShowBenchmarkModal(true)}
        data-testid="header-component"
      />

      <main className="max-w-4xl mx-auto px-4 py-6 space-y-8">
        <QuestionSubmission 
          exampleQuestions={exampleQuestions}
          data-testid="question-submission"
        />

        <section className="space-y-6" data-testid="results-section">
          {questions.slice(0, 5).map((question: any) => (
            <ResultCard 
              key={question.id}
              question={question}
              isGuest={false}
              data-testid={`result-card-${question.id}`}
            />
          ))}
        </section>

        <HistoricalFeed 
          questions={questions}
          isLoading={isLoading}
          isGuest={false}
          data-testid="historical-feed"
        />
      </main>

      <BenchmarkModal 
        open={showBenchmarkModal}
        onClose={() => setShowBenchmarkModal(false)}
        data-testid="benchmark-modal"
      />
    </div>
  );
}
