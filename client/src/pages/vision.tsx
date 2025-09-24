import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Lightbulb, Brain, Users, Globe, Shield, Zap } from "lucide-react";
import { useLocation } from "wouter";
import SEOHead, { SEO_CONFIGS } from "@/components/SEOHead";

export default function Vision() {
  const [, setLocation] = useLocation();

  return (
    <div className="bg-background text-foreground min-h-screen" data-testid="vision-page">
      <SEOHead {...SEO_CONFIGS.VISION} />
      <Header />
      
      <main className="max-w-4xl mx-auto px-4 py-6">
        <Button 
          variant="ghost" 
          onClick={() => setLocation('/about')}
          className="mb-6"
          data-testid="button-back"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to About
        </Button>

        <div className="space-y-12">
          {/* Hero Section */}
          <div className="text-center space-y-6">
            <h1 className="text-4xl font-bold text-foreground" data-testid="text-title">
              Empowering Veritas: Our Vision for Truthful AI
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              How your questions, votes, and insights fuel the development of Veritas — 
              an AI designed not to chat or entertain, but to illuminate truth with quiet confidence.
            </p>
          </div>

          {/* Mission Statement */}
          <Card data-testid="card-mission" className="border-2 border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-6 w-6 text-primary" />
                The Vision
              </CardTitle>
            </CardHeader>
            <CardContent className="text-lg leading-relaxed">
              <p className="text-foreground mb-4">
                At TruthForge, every question you ask, every vote you cast, and every comment you share isn't just a moment—it's a brick in the foundation of something revolutionary. We're building <strong>Veritas</strong>, our envisioned AI designed not to chat or entertain, but to illuminate truth with quiet confidence.
              </p>
              <p className="text-muted-foreground">
                What makes Veritas special? It's the data we gather together: a living, breathing archive of human curiosity and AI scrutiny.
              </p>
            </CardContent>
          </Card>

          {/* Data Collection Section */}
          <Card data-testid="card-dataset">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5 text-primary" />
                A Dataset Born from Real Curiosity
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-foreground">
                Imagine the heart of Veritas as a vast library, but instead of dusty books, it's filled with the raw energy of our app's interactions. Every Yes/No question submitted—like "Has fusion power achieved net energy gain?"—starts a chain reaction:
              </p>
              
              <div className="space-y-6">
                <div>
                  <h4 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                    <Badge variant="secondary">The Spark of Debate</Badge>
                  </h4>
                  <p className="text-muted-foreground pl-4 border-l-2 border-primary/20">
                    Five leading AIs (Grok, ChatGPT, and friends) weigh in with short, fact-grounded responses. This creates a rich tapestry of perspectives: Where do they agree? Where do they clash? These debates capture the messiness of truth-seeking, showing not just what is said, but how it's reasoned—from first principles to evidence snippets.
                  </p>
                </div>

                <div>
                  <h4 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                    <Badge variant="secondary">The Human Touch</Badge>
                  </h4>
                  <p className="text-muted-foreground pl-4 border-l-2 border-primary/20">
                    Your votes on relevance ("Is this question worth exploring?") and polarity ("Do I lean Yes or No?") add the warmth of real voices. Comments bring nuance—personal stories or quick facts that ground the AI's cold logic in lived experience. Together, this forms a balanced view: AI objectivity meets community heartbeat.
                  </p>
                </div>
              </div>

              <p className="text-foreground font-medium bg-muted/50 p-4 rounded-lg">
                This data isn't random; it's structured for wisdom. Questions are tagged by categories (Science, Politics, Ethics), making it easy to spot patterns—like how environmental truths often hit high consensus but spark heated votes. Over time, as thousands of users contribute, we build a dataset that's diverse, evolving, and deeply human—<strong>millions of data points by 2027</strong>, each one a lesson in what makes a claim trustworthy.
              </p>
            </CardContent>
          </Card>

          {/* Truth Engine Section */}
          <Card data-testid="card-truth-engine">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-primary" />
                Turning Data into a Truth Engine
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-foreground">
                Here's the magic: This collection isn't hoarded—it's harnessed to train Veritas, shaping it into an AI that learns to prioritize truth above all. Think of it like raising a child in a debate club: Exposure to arguments hones judgment, feedback sharpens instincts, and repetition builds mastery.
              </p>

              <div className="grid gap-4">
                <div className="bg-muted/30 p-4 rounded-lg">
                  <h4 className="font-semibold text-foreground mb-2">Learning from Clashes and Agreements</h4>
                  <p className="text-muted-foreground text-sm">
                    Debates teach Veritas the art of discernment. If four AIs align on a fact (high consensus score) but one dissents with solid evidence, Veritas learns to weigh outliers without dismissing them. This counters the "hallucination" problem in today's AIs—those confident but wrong answers—by rewarding responses that stick to verifiable roots.
                  </p>
                </div>

                <div className="bg-muted/30 p-4 rounded-lg">
                  <h4 className="font-semibold text-foreground mb-2">Metrics as a Moral Compass</h4>
                  <p className="text-muted-foreground text-sm">
                    Our five truth scores (consensus, confidence, bias awareness, reliability, clarity) act like built-in report cards. Veritas studies them to internalize what "good" looks like: A high reliability score might mean citing observable data over vague claims, so it mirrors that in its own outputs.
                  </p>
                </div>

                <div className="bg-muted/30 p-4 rounded-lg">
                  <h4 className="font-semibold text-foreground mb-2">Community as the Ultimate Teacher</h4>
                  <p className="text-muted-foreground text-sm">
                    Votes and comments are Veritas's reality check. If users overwhelmingly vote "Yes" on a question despite mixed AI signals, it learns the gap between lab logic and street smarts—perhaps surfacing "Community sees it this way because…" to foster understanding. This alignment makes Veritas empathetic, not robotic.
                  </p>
                </div>
              </div>

              <p className="text-foreground italic bg-primary/5 p-4 rounded-lg border border-primary/20">
                By feeding this data into Veritas's "mind," we create an AI that's adaptive: It starts simple (summarizing app debates) and grows wise (handling new questions with proactive fact-checks). No black-box magic—just transparent training that evolves with fresh inputs, keeping it current as the world changes.
              </p>
            </CardContent>
          </Card>

          {/* Force for Good Section */}
          <Card data-testid="card-force-for-good">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5 text-primary" />
                Veritas as a Force for Good: The Ripple Effect
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-foreground text-lg">
                A truthful AI isn't just a tool; it's a game-changer. Empowered by our data, Veritas could:
              </p>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-4">
                  <div className="flex gap-3">
                    <Users className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold text-foreground">Democratize Clarity</h4>
                      <p className="text-sm text-muted-foreground">
                        Free for anyone to query—"What's the latest on ocean plastic?"—delivering bite-sized truths with sources and confidence levels, empowering students in classrooms or activists in movements.
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Shield className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold text-foreground">Fight the Fog of Disinformation</h4>
                      <p className="text-sm text-muted-foreground">
                        In news feeds or social chats, Veritas could pop up as a subtle verifier, nudging users toward facts and away from echo chambers. Imagine fewer viral myths, more shared realities.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Globe className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-foreground">Inspire Global Collaboration</h4>
                    <p className="text-sm text-muted-foreground">
                      As data flows from users worldwide, Veritas reflects diverse viewpoints—truths from Nairobi labs or Beijing archives—turning TruthForge into a planetary brain for solving big puzzles like climate fixes or ethical tech.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-muted/50 p-4 rounded-lg border border-muted">
                <h4 className="font-semibold text-foreground mb-2">Guarding This Power Carefully</h4>
                <p className="text-sm text-muted-foreground">
                  Of course, we guard this power carefully: <strong>Privacy first</strong> (anonymized data, opt-in sharing), <strong>ethics embedded</strong> (no training on divisive outliers without balance), and <strong>openness</strong> (community votes on what shapes Veritas next). With $TRUTH tokens rewarding contributors, it's a cycle where your input not only seeks truth but builds it.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Call to Action */}
          <Card data-testid="card-horizon" className="bg-gradient-to-r from-primary/10 to-secondary/10 border-primary/20">
            <CardHeader>
              <CardTitle className="text-center text-2xl">The Horizon: Truth, Forged by Us All</CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <p className="text-foreground text-lg">
                Veritas isn't a distant dream—it's already taking shape in every interaction on TruthForge. By <strong>2030</strong>, it could be the go-to oracle for a truth-starved world, born from the simple act of asking "Yes or No?" and listening deeply.
              </p>
              <p className="text-muted-foreground">
                You're not just a user; you're a forger of the future. What question will you add to the fire today? Together, we're not just chasing truth—we're crafting an AI that honors it.
              </p>
              <div className="pt-4">
                <Button 
                  onClick={() => setLocation('/')}
                  size="lg"
                  data-testid="button-join"
                >
                  Join Us - Light the Way
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}