import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { ThemeProvider } from "@/contexts/ThemeContext";
import Home from "@/pages/home";
import Landing from "@/pages/landing";
import About from "@/pages/about";
import Vision from "@/pages/vision";
import FAQs from "@/pages/faqs";
import Benchmarks from "@/pages/benchmarks";
import Question from "@/pages/question";
import NotFound from "@/pages/not-found";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      <Route path="/about" component={About} />
      <Route path="/vision" component={Vision} />
      <Route path="/faqs" component={FAQs} />
      <Route path="/benchmarks" component={Benchmarks} />
      <Route path="/question/:id" component={Question} />
      {isLoading || !isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : (
        <Route path="/" component={Home} />
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
