import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ArrowLeft, ChevronDown, ChevronRight, HelpCircle } from "lucide-react";
import { useLocation } from "wouter";
import { useState } from "react";
import SEOHead from "@/components/SEOHead";

const faqData = {
  "General Questions": [
    {
      question: "What is TruthForge Lite?",
      answer: "TruthForge Lite is a mobile-friendly web app where anyone can ask Yes/No questions (e.g., \"Is climate change human-caused?\") and get quick, fact-based debates from five top AI models (ChatGPT, Grok, Gemini, Perplexity, Claude). Each answer comes with metrics like consensus and bias awareness to show how trustworthy it is. You can also vote, comment, and explore a history of questions to join a community seeking truth over division."
    },
    {
      question: "Why does TruthForge exist?",
      answer: "In a world full of polarized media, echo chambers, and hidden agendas, it's hard to know what's true. TruthForge solves this by providing a neutral space for evidence-based answers, using AI to strip away opinions and community votes to reveal real-world perspectives. Our goal is to bridge divides and empower critical thinking."
    },
    {
      question: "Who can use TruthForge?",
      answer: "Anyone! Guests can submit questions and browse a history of question titles for free. To view full AI debates, metrics, vote, or comment, you need to sign up or log in using Replit's simple email/password system. It's designed for students, professionals, or anyone curious about getting to the bottom of complex issues."
    }
  ],
  "Using the App": [
    {
      question: "How do I submit a question?",
      answer: "Go to the main page, type a Yes/No question (e.g., \"Is the Earth flat?\"), select a category (like Science, Politics, or Ethics), and choose your stance (Yes/No). Tap \"Forge It!\" to submit. Guests can submit questions, but you'll need to log in to see the full debate and metrics. Try example questions like \"Did the moon landing happen?\" to get started!"
    },
    {
      question: "What happens after I submit a question?",
      answer: "Our five AI models debate your question using a strict prompt that demands facts and first principles, ignoring media narratives. You'll see their short responses plus five metrics: Consensus % (how many AIs agree), Confidence % (how sure they are), Bias Awareness % (freedom from opinions), Reliability % (alignment with evidence), and Clarity % (how clear responses are). Logged-in users can vote on relevance and add comments."
    },
    {
      question: "What are the categories I can choose from?",
      answer: "When submitting a question, pick from: Science, Politics, History, Technology, Health, Economy, Environment, Ethics, Social Issues, Philosophy, Law, Culture, or Other. This helps organize questions and tailor AI responses to the context."
    },
    {
      question: "Do I need to log in to use TruthForge?",
      answer: "Not to submit questions or browse the history of question titles! You can explore categories, relevance scores, and sample questions as a guest. To view full AI debates, metrics, vote, comment, or access the benchmark page, you'll need to sign up/log in via Replit's auth (quick email/password setup)."
    },
    {
      question: "How does the historical feed work?",
      answer: "The feed shows all past questions, ordered by relevance (% of users voting \"Yes\" for relevance). Questions are grouped by similarity using keyword analysis. Guests see titles, categories, and relevance badges; logged-in users can tap to expand debates, metrics, votes, and comments. Filter by category, date, or metrics to explore what interests you."
    },
    {
      question: "What's the benchmark page?",
      answer: "The benchmark page (accessible to logged-in users) compares the five AI models' performance across all questions. It features leaderboards ranking AIs by overall score and per category, plus charts showing metrics comparisons, category performance, trends over time, and AI vs. metric heatmaps. It shows which AIs excel at truth-seeking and their strengths."
    }
  ],
  "Truth-Seeking & Metrics": [
    {
      question: "How does TruthForge ensure unbiased answers?",
      answer: "We use a strict pre-prompt for all AIs: \"Analyze this Yes/No question strictly from first principles and verifiable facts. Ignore media narratives, opinions, or cultural biases.\" This forces AIs to focus on evidence, not headlines. Our Bias Awareness metric scans for opinionated words to flag any slip-ups."
    },
    {
      question: "What do the metrics mean, and how are they calculated?",
      answer: "Our five metrics (0-100%) measure the quality of AI debates: Consensus % (% of AIs agreeing, boosted for unique facts, lowered for groupthink), Confidence % (average AI confidence adjusted for evidence quality), Bias Awareness % (% free from opinionated language), Reliability % (% of claims aligning across AIs with verifiable sources), and Clarity % (readability and simplicity scores)."
    },
    {
      question: "How does community engagement help find truth?",
      answer: "Logged-in users can vote on a question's relevance (Yes/No) and their own answer (Yes/No), showing real-world polarity. You can also add comments to share perspectives, moderated for positivity. This blends AI objectivity with human context, reducing division by showing where people align or differ."
    },
    {
      question: "Can I trust the AI answers?",
      answer: "No single AI is perfect, which is why we use five models to cross-check each other. Their debates expose disagreements, and our metrics highlight reliability. Community votes add another layer, showing if user beliefs match AI consensus. Always dig into the debate details and think critically!"
    }
  ],
  "Community & Privacy": [
    {
      question: "How do I participate in discussions?",
      answer: "After logging in, tap any question in the historical feed to view its debate. Vote on \"Relevant? Yes/No\" to influence its ranking and \"My Answer? Yes/No\" to show your stance. Add a comment in the \"Your Perspective\" box to share thoughts or evidence. Comments are moderated to keep things constructive."
    },
    {
      question: "What happens to my data?",
      answer: "We use Replit's secure auth to manage your email and password. Questions, votes, and comments are stored in a database to power the feed and benchmarks. Guest submissions are anonymous unless you log in later to claim them. We don't share data beyond what's needed for app functionality, and you can request deletion via support."
    },
    {
      question: "Why do I need to vote on relevance and my answer?",
      answer: "Voting on \"Relevant?\" helps prioritize questions the community cares about, shaping the feed. Voting on \"My Answer?\" shows polarity (how divided users are), adding a human lens to AI debates. Together, they make TruthForge a living platform where collective wisdom refines truth."
    }
  ],
  "What's Next": [
    {
      question: "What's coming in TruthForge v2?",
      answer: "We're planning to take TruthForge onchain with a native token, $TRUTH! This means using blockchain to make debates and votes tamper-proof. You'll be able to earn $TRUTH by contributing good questions or accurate votes, and use tokens to prioritize questions or join prediction games. It's about rewarding truth-seekers and letting the community shape the app's future."
    },
    {
      question: "When will the tokenized version launch?",
      answer: "We're aiming for a test version in late 2025, with a full launch in early 2026. Early users who sign up and engage now will get first dibs on $TRUTH airdrops when we go live!"
    },
    {
      question: "How can I stay updated?",
      answer: "Sign up and use TruthForge to get notifications about new features. Follow us on X or check the app for updates. Got ideas? Comment on questions or reach out via our support page!"
    }
  ],
  "Troubleshooting": [
    {
      question: "Why can't I see the full debate?",
      answer: "Guests can submit and browse question titles, but full debates, metrics, voting, and benchmarks require a free login via Replit auth. It's quick – just an email and password!"
    },
    {
      question: "My question didn't get an answer. What happened?",
      answer: "If your question isn't Yes/No or is too vague, our system may flag it for rephrasing (you'll get a prompt). Ensure it's clear, like \"Is water wet?\" vs. \"What's water like?\" If stuck, contact support."
    },
    {
      question: "Can I delete my question or account?",
      answer: "Yes! Logged-in users can request question or account deletion via the profile settings (coming soon) or by contacting support. Guest questions are anonymous and can't be linked back unless claimed post-login."
    }
  ]
};

const seoConfig = {
  title: "Frequently Asked Questions",
  description: "Get answers to common questions about TruthForge Lite - how to submit questions, understand AI metrics, participate in discussions, and more. Find everything you need to know about our truth-seeking platform.",
  keywords: "TruthForge FAQ, frequently asked questions, AI debate help, truth-seeking guide, platform help, how to use TruthForge"
};

export default function FAQs() {
  const [, setLocation] = useLocation();
  const [openSections, setOpenSections] = useState<string[]>([]);

  const toggleSection = (section: string) => {
    setOpenSections(prev => 
      prev.includes(section) 
        ? prev.filter(s => s !== section)
        : [...prev, section]
    );
  };

  const isOpen = (section: string) => openSections.includes(section);

  return (
    <div className="bg-background text-foreground min-h-screen" data-testid="faqs-page">
      <SEOHead {...seoConfig} />
      <Header />
      
      <main className="container mx-auto max-w-4xl px-4 py-8">
        <Button 
          variant="ghost" 
          onClick={() => setLocation('/')}
          className="mb-6"
          data-testid="button-back"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Home
        </Button>

        <div className="space-y-6">
          {/* Hero Section */}
          <div className="text-center space-y-4">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
              <HelpCircle className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-3xl font-bold text-foreground" data-testid="text-title">
              Frequently Asked Questions
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Welcome to the TruthForge Lite FAQ! Here, we answer your questions about how our app works, 
              why it matters, and what's coming next. TruthForge is your tool for cutting through disinformation 
              and finding clarity with AI debates and community insights.
            </p>
          </div>

          {/* FAQ Sections */}
          <div className="space-y-4">
            {Object.entries(faqData).map(([section, questions]) => (
              <Card key={section} className="overflow-hidden" data-testid={`faq-section-${section.toLowerCase().replace(/\s+/g, '-')}`}>
                <Collapsible open={isOpen(section)} onOpenChange={() => toggleSection(section)}>
                  <CollapsibleTrigger asChild>
                    <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
                      <CardTitle className="flex items-center justify-between">
                        <span>{section}</span>
                        {isOpen(section) ? (
                          <ChevronDown className="h-5 w-5 text-muted-foreground" />
                        ) : (
                          <ChevronRight className="h-5 w-5 text-muted-foreground" />
                        )}
                      </CardTitle>
                    </CardHeader>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <CardContent className="pt-0">
                      <div className="space-y-6">
                        {questions.map(({ question, answer }, index) => (
                          <div key={index} className="space-y-3" data-testid={`faq-item-${index}`}>
                            <h3 className="font-semibold text-foreground">{question}</h3>
                            <p className="text-muted-foreground leading-relaxed">{answer}</p>
                            {index < questions.length - 1 && <hr className="border-border" />}
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </CollapsibleContent>
                </Collapsible>
              </Card>
            ))}
          </div>

          {/* Contact Section */}
          <Card className="text-center p-6" data-testid="contact-section">
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-foreground">Still have questions?</h2>
              <p className="text-muted-foreground">
                Submit one in the app under "Other" category or reach out on X. Let's forge truth together!
              </p>
              <Button 
                onClick={() => setLocation('/')}
                className="mt-4"
                data-testid="button-ask-question"
              >
                Ask a Question
              </Button>
            </div>
          </Card>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}