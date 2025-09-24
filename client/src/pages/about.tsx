import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Target, Shield, Users, Zap, Globe, Coins, Lightbulb } from "lucide-react";
import { useLocation } from "wouter";
import SEOHead, { SEO_CONFIGS } from "@/components/SEOHead";

export default function About() {
  const [, setLocation] = useLocation();

  return (
    <div className="bg-background text-foreground min-h-screen" data-testid="about-page">
      <SEOHead {...SEO_CONFIGS.ABOUT} />
      <Header />
      
      <main className="max-w-4xl mx-auto px-4 py-6">
        <Button 
          variant="ghost" 
          onClick={() => setLocation('/')}
          className="mb-6"
          data-testid="button-back"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Home
        </Button>

        <div className="space-y-12">
          {/* Hero Section */}
          <div className="text-center space-y-6">
            <h1 data-testid="text-title">
              About TruthForge
            </h1>
            <p className="text-muted-foreground max-w-3xl mx-auto">
              Welcome to TruthForge – your neutral arena for uncovering truths in a divided world. 
              We're building a platform where curiosity meets clarity, powered by AI debates and community wisdom.
            </p>
          </div>

          {/* Mission Card */}
          <Card data-testid="card-mission" className="space-y-4">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-primary" />
                Our Mission
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-foreground">
                At TruthForge, we believe truth shouldn't be a battleground. Our mission is to create a space 
                where anyone can ask Yes/No questions on any topic, from science to society, and get balanced, 
                fact-based insights without the spin of media or opinions. By pitting top AI models against each 
                other in structured debates, we expose biases, highlight consensus, and empower users to think critically.
              </p>
            </CardContent>
          </Card>

          {/* Problem Section */}
          <Card data-testid="card-problem" className="space-y-4">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-red-500" />
                The Problem We're Solving
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-foreground">
                In today's world, disinformation spreads like wildfire. Media polarization, echo chambers, and hidden 
                agendas make it hard to know what's real. This creates division, erodes trust, and leaves people confused 
                or entrenched in their views. Simple questions like "Is climate change human-caused?" or "Should social 
                media be regulated?" often get buried under narratives driven by power and interests. We need a tool that 
                cuts through the noise to reveal core truths based on facts and logic.
              </p>
            </CardContent>
          </Card>

          {/* Value Proposition */}
          <Card data-testid="card-value">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-yellow-500" />
                Our Value Proposition
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-foreground leading-relaxed mb-4">
                TruthForge turns complex queries into clear, actionable truths. Submit a Yes/No question, choose a category 
                (like Science, Politics, or Ethics), and watch as AI models (ChatGPT, Grok, Gemini, Perplexity, and Claude) 
                debate it from first principles – ignoring hype and focusing on evidence.
              </p>
              <p className="text-foreground leading-relaxed">
                Get metrics like consensus (agreement level), confidence (how sure the AIs are), bias awareness (freedom 
                from opinions), reliability (fact-checkable claims), and clarity (easy-to-understand results). Whether you're 
                a student fact-checking homework, a professional navigating debates, or just a curious mind, TruthForge delivers 
                unbiased clarity in minutes.
              </p>
            </CardContent>
          </Card>

          {/* Key Benefits */}
          <Card data-testid="card-benefits">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-green-600 dark:text-green-400" />
                Key Benefits
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Badge variant="secondary" className="mt-1">
                    <Shield className="h-3 w-3 mr-1 text-blue-600 dark:text-blue-400" />
                    Neutral
                  </Badge>
                  <div>
                    <h4 className="font-medium text-foreground">Neutral & Transparent</h4>
                    <p className="text-sm text-muted-foreground">
                      AI debates reveal where models agree or differ, with metrics quantifying trustworthiness – 
                      no hidden algorithms favoring one side.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Badge variant="secondary" className="mt-1">
                    <Users className="h-3 w-3 mr-1 text-green-600 dark:text-green-400" />
                    Community
                  </Badge>
                  <div>
                    <h4 className="font-medium text-foreground">Community-Driven</h4>
                    <p className="text-sm text-muted-foreground">
                      Vote, comment, and see real user polarity (how divided opinions are), fostering dialogue over division.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Badge variant="secondary" className="mt-1">
                    <Zap className="h-3 w-3 mr-1 text-yellow-700 dark:text-yellow-400" />
                    Accessible
                  </Badge>
                  <div>
                    <h4 className="font-medium text-foreground">Accessible & Engaging</h4>
                    <p className="text-sm text-muted-foreground">
                      Free submissions for guests; login for full debates, benchmarks comparing AI models, and personalized feeds. 
                      Mobile-friendly with filters for quick discovery.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Badge variant="secondary" className="mt-1">
                    <Target className="h-3 w-3 mr-1 text-red-600 dark:text-red-400" />
                    Anti-Bias
                  </Badge>
                  <div>
                    <h4 className="font-medium text-foreground">Anti-Bias Design</h4>
                    <p className="text-sm text-muted-foreground">
                      Pre-prompts force AIs to stick to facts and logic, combating propaganda and promoting unity.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Badge variant="secondary" className="mt-1">
                    <Globe className="h-3 w-3 mr-1 text-purple-600 dark:text-purple-400" />
                    Scalable
                  </Badge>
                  <div>
                    <h4 className="font-medium text-foreground">Scalable Insights</h4>
                    <p className="text-sm text-muted-foreground">
                      Questions group by similarity, building a growing library of truths – search by category, relevance, or metrics.
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="mt-6 p-4 bg-primary/10 rounded-lg">
                <p className="text-center font-medium text-primary">
                  Join thousands forging better understanding – one question at a time.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Future Vision */}
          <Card data-testid="card-future">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Coins className="h-5 w-5 text-orange-500" />
                What's Next: Evolving to a Tokenized Future
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-foreground leading-relaxed">
                Looking ahead, we're excited to take TruthForge onchain with our native token, <strong>$TRUTH</strong>. 
                This means integrating blockchain for even more trust and rewards, without complicating the experience.
              </p>
              
              <p className="text-foreground leading-relaxed">
                In simple terms: $TRUTH will let users stake tokens on debates or predictions (like betting on future outcomes), 
                earning rewards for accurate contributions. It creates a self-sustaining system where quality input gets compensated, 
                growing the platform through shared incentives.
              </p>
              
              <p className="text-foreground leading-relaxed">
                Think of it as turning truth-seeking into a collaborative economy – immutable records on the blockchain ensure 
                debates can't be altered, and community governance lets holders shape features.
              </p>
              
              <div className="p-4 bg-gradient-to-r from-orange-100 to-yellow-100 dark:from-orange-900/20 dark:to-yellow-900/20 rounded-lg">
                <p className="text-foreground font-medium">
                  No tech jargon needed: It's about making TruthForge more rewarding, secure, and community-owned. 
                  Stay tuned for our launch – early users get airdrops to join the movement!
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Vision Section */}
          <Card data-testid="card-vision" className="bg-gradient-to-r from-primary/5 to-secondary/5 border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-primary" />
                Our Vision: Veritas
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-foreground leading-relaxed">
                Every question you ask, every vote you cast, and every comment you share isn't just a moment—it's a brick 
                in the foundation of something revolutionary. We're building <strong>Veritas</strong>, an AI designed not 
                to chat or entertain, but to illuminate truth with quiet confidence.
              </p>
              
              <p className="text-muted-foreground">
                Your interactions on TruthForge create a living dataset that fuels the development of this truthful AI. 
                By 2030, Veritas could be the go-to oracle for a truth-starved world, born from the simple act of asking 
                "Yes or No?" and listening deeply.
              </p>

              <div className="flex justify-center pt-4">
                <Button 
                  onClick={() => setLocation('/vision')}
                  variant="outline"
                  size="lg"
                  data-testid="button-vision"
                >
                  <Lightbulb className="mr-2 h-4 w-4" />
                  Explore Our Vision
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Call to Action */}
          <div className="text-center py-8">
            <Button 
              onClick={() => setLocation('/')}
              size="lg"
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              data-testid="button-get-started"
            >
              Start Forging Truth
            </Button>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}