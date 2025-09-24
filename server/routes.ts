import type { Express, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { llmService } from "./services/llmService";
import { metricsService } from "./services/metricsService";
import { insertQuestionSchema, insertCommentSchema, insertRelevanceVoteSchema, insertAnswerVoteSchema } from "@shared/schema";
import { z } from "zod";

// In-memory SSE subscriber management
const sseSubscribers = new Map<string, Set<Response>>();
const questionStatus = new Map<string, 'processing' | 'complete' | 'error'>();

// SSE utility functions
function addSSESubscriber(questionId: string, res: Response) {
  if (!sseSubscribers.has(questionId)) {
    sseSubscribers.set(questionId, new Set());
  }
  sseSubscribers.get(questionId)!.add(res);
}

function removeSSESubscriber(questionId: string, res: Response) {
  sseSubscribers.get(questionId)?.delete(res);
  if (sseSubscribers.get(questionId)?.size === 0) {
    sseSubscribers.delete(questionId);
  }
}

export function broadcastSSEEvent(questionId: string, event: { type: string; payload: any }) {
  const subscribers = sseSubscribers.get(questionId);
  if (!subscribers) return;
  
  const eventData = `data: ${JSON.stringify(event)}\n\n`;
  
  subscribers.forEach(res => {
    try {
      res.write(eventData);
    } catch (error) {
      console.error('SSE write error:', error);
      removeSSESubscriber(questionId, res);
    }
  });
}

export function setQuestionStatus(questionId: string, status: 'processing' | 'complete' | 'error') {
  questionStatus.set(questionId, status);
  broadcastSSEEvent(questionId, { type: 'status', payload: { status } });
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Question routes
  app.post('/api/questions', async (req, res) => {
    try {
      const userId = req.isAuthenticated() ? (req.user as any).claims.sub : null;
      const questionData = insertQuestionSchema.parse({
        ...req.body,
        userId,
      });

      const question = await storage.createQuestion(questionData);

      // Set initial processing status
      setQuestionStatus(question.id, 'processing');

      // Process with LLMs in background (don't await to return quickly)
      processQuestionWithLLMs(question.id, question.text);

      res.json(question);
    } catch (error) {
      console.error("Error creating question:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid question data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create question" });
      }
    }
  });

  app.get('/api/questions', async (req, res) => {
    try {
      const {
        limit = 20,
        offset = 0,
        category,
        search,
        sortBy = 'newest'
      } = req.query;

      const questions = await storage.getQuestions({
        limit: parseInt(limit as string),
        offset: parseInt(offset as string),
        category: category as string,
        search: search as string,
        sortBy: sortBy as any,
      });

      res.json(questions);
    } catch (error) {
      console.error("Error fetching questions:", error);
      res.status(500).json({ message: "Failed to fetch questions" });
    }
  });

  app.get('/api/questions/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const question = await storage.getQuestion(id);
      
      if (!question) {
        return res.status(404).json({ message: "Question not found" });
      }

      const llmResponses = await storage.getLLMResponses(id);
      const metrics = await storage.getMetrics(id);
      const relevanceStats = await storage.getRelevanceVoteStats(id);
      const answerStats = await storage.getAnswerVoteStats(id);
      const comments = await storage.getComments(id);

      let userVotes = {};
      if (req.isAuthenticated()) {
        const userId = (req.user as any).claims.sub;
        console.log(`[Question API] Authenticated user: ${userId} for question: ${id}`);
        userVotes = await storage.getUserVotes(userId, id);
        console.log(`[Question API] User votes retrieved:`, userVotes);
      } else {
        console.log(`[Question API] User not authenticated, skipping userVotes for question: ${id}`);
      }

      res.json({
        question,
        llm_responses: llmResponses,
        metrics,
        relevance_stats: relevanceStats,
        answer_stats: answerStats,
        comments,
        user_votes: userVotes,
      });
    } catch (error) {
      console.error("Error fetching question details:", error);
      res.status(500).json({ message: "Failed to fetch question details" });
    }
  });

  // SSE endpoint for real-time question updates
  app.get('/api/questions/:id/stream', async (req, res) => {
    const { id } = req.params;
    
    // Set SSE headers
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Cache-Control'
    });

    // Add subscriber
    addSSESubscriber(id, res);
    
    // Send initial status
    const currentStatus = questionStatus.get(id) || 'processing';
    res.write(`data: ${JSON.stringify({ 
      type: 'status', 
      payload: { status: currentStatus } 
    })}\n\n`);

    // Send heartbeat every 30 seconds
    const heartbeat = setInterval(() => {
      try {
        res.write(`data: ${JSON.stringify({ type: 'heartbeat', payload: {} })}\n\n`);
      } catch (error) {
        clearInterval(heartbeat);
      }
    }, 30000);

    // Handle client disconnect
    req.on('close', () => {
      clearInterval(heartbeat);
      removeSSESubscriber(id, res);
    });

    req.on('end', () => {
      clearInterval(heartbeat);
      removeSSESubscriber(id, res);
    });
  });

  // Voting routes (protected)
  app.post('/api/questions/:id/vote/relevance', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      const { vote } = req.body;

      const voteData = insertRelevanceVoteSchema.parse({
        questionId: id,
        userId,
        vote: Boolean(vote),
      });

      await storage.upsertRelevanceVote(voteData);
      const stats = await storage.getRelevanceVoteStats(id);

      res.json(stats);
    } catch (error) {
      console.error("Error voting on relevance:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid vote data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to vote on relevance" });
      }
    }
  });

  app.post('/api/questions/:id/vote/answer', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      const { vote } = req.body;

      const voteData = insertAnswerVoteSchema.parse({
        questionId: id,
        userId,
        vote: Boolean(vote),
      });

      await storage.upsertAnswerVote(voteData);
      const stats = await storage.getAnswerVoteStats(id);

      res.json(stats);
    } catch (error) {
      console.error("Error voting on answer:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid vote data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to vote on answer" });
      }
    }
  });

  // Comment routes
  app.get('/api/questions/:id/comments', async (req, res) => {
    try {
      const { id } = req.params;
      const comments = await storage.getComments(id);
      res.json(comments);
    } catch (error) {
      console.error("Error fetching comments:", error);
      res.status(500).json({ message: "Failed to fetch comments" });
    }
  });

  app.post('/api/questions/:id/comments', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;

      const commentData = insertCommentSchema.parse({
        ...req.body,
        questionId: id,
        userId,
      });

      const comment = await storage.createComment(commentData);
      res.json(comment);
    } catch (error) {
      console.error("Error creating comment:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid comment data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create comment" });
      }
    }
  });

  app.post('/api/comments/:id/like', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;

      await storage.toggleCommentLike(id, userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error toggling comment like:", error);
      res.status(500).json({ message: "Failed to toggle comment like" });
    }
  });

  // Cluster routes
  app.get('/api/clusters', async (req, res) => {
    try {
      const clusters = await storage.getClusters();
      res.json(clusters);
    } catch (error) {
      console.error("Error fetching clusters:", error);
      res.status(500).json({ message: "Failed to fetch clusters" });
    }
  });

  app.get('/api/clusters/:id/questions', async (req, res) => {
    try {
      const { id } = req.params;
      const questions = await storage.getQuestionsInCluster(id);
      res.json(questions);
    } catch (error) {
      console.error("Error fetching cluster questions:", error);
      res.status(500).json({ message: "Failed to fetch cluster questions" });
    }
  });

  // Benchmark routes (protected)
  app.get('/api/benchmarks', isAuthenticated, async (req, res) => {
    try {
      const benchmarks = await storage.getLLMBenchmarks();
      res.json(benchmarks);
    } catch (error) {
      console.error("Error fetching benchmarks:", error);
      res.status(500).json({ message: "Failed to fetch benchmarks" });
    }
  });

  // Question metrics for feed display
  app.post('/api/questions/metrics', async (req, res) => {
    try {
      const { questionIds } = req.body;
      
      if (!Array.isArray(questionIds)) {
        return res.status(400).json({ message: "questionIds must be an array" });
      }

      const metrics = await storage.getQuestionMetricsForFeed(questionIds);
      res.json(metrics);
    } catch (error) {
      console.error("Error fetching question metrics:", error);
      res.status(500).json({ message: "Failed to fetch question metrics" });
    }
  });

  // Similar questions endpoint
  app.get('/api/questions/:id/similar', async (req, res) => {
    try {
      const { id } = req.params;
      const threshold = parseFloat(req.query.threshold as string) || 0.5;
      const limit = parseInt(req.query.limit as string) || 10;

      const similarQuestions = await storage.findSimilarQuestions(id, threshold, limit);
      res.json(similarQuestions);
    } catch (error) {
      console.error("Error fetching similar questions:", error);
      res.status(500).json({ message: "Failed to fetch similar questions" });
    }
  });

  // Generate and update question clusters
  app.post('/api/clusters/regenerate', isAuthenticated, async (req, res) => {
    try {
      await storage.updateQuestionClusters();
      res.json({ message: "Clusters regenerated successfully" });
    } catch (error) {
      console.error("Error regenerating clusters:", error);
      res.status(500).json({ message: "Failed to regenerate clusters" });
    }
  });

  // Example questions for demo
  app.get('/api/example-questions', async (req, res) => {
    const examples = [
      // Science
      { text: "Has quantum entanglement been experimentally proven to enable instantaneous information transfer?", category: "science" },
      { text: "Have all fundamental particles predicted by the Standard Model been discovered?", category: "science" },
      { text: "Is there empirical evidence supporting the existence of parallel universes?", category: "science" },
      { text: "Has silicon-based life been observed in any natural environment on Earth?", category: "science" },
      { text: "Does current gravitational theory require the existence of dark matter to explain galactic rotation?", category: "science" },
      
      // Politics
      { text: "Has mandatory voting been implemented in any democratic country as of 2025?", category: "politics" },
      { text: "Has globalization led to a net decrease in global poverty rates since 2000?", category: "politics" },
      { text: "Have AI-generated deepfakes been used to influence a major election outcome by 2025?", category: "politics" },
      { text: "Has any country fully eliminated its national borders as of 2025?", category: "politics" },
      { text: "Has universal basic income been tested in a nationwide program in any country?", category: "politics" },
      
      // History
      { text: "Did archaeological evidence confirm the existence of a physical Trojan Horse in ancient Troy?", category: "history" },
      { text: "Did ancient Egyptian civilizations use electricity for lighting in pyramids?", category: "history" },
      { text: "Was William Shakespeare the sole author of the play Hamlet based on historical records?", category: "history" },
      { text: "Was the Black Death caused exclusively by the Yersinia pestis bacterium?", category: "history" },
      { text: "Has the butterfly effect been demonstrated in a controlled historical simulation?", category: "history" },
      
      // Technology
      { text: "Have quantum computers broken RSA encryption in a public demonstration by 2025?", category: "technology" },
      { text: "Has artificial general intelligence been achieved in any lab setting as of 2025?", category: "technology" },
      { text: "Has any robot passed the Turing Test with 100% human indistinguishability?", category: "technology" },
      { text: "Has blockchain technology been used to process a majority of global financial transactions?", category: "technology" },
      { text: "Has social media usage been causally linked to increased rates of clinical depression in studies?", category: "technology" },
      
      // Health
      { text: "Has intermittent fasting been proven to extend human lifespan in randomized controlled trials?", category: "health" },
      { text: "Have psychedelics been approved by the FDA for treating depression as of 2025?", category: "health" },
      { text: "Has CRISPR technology been used to edit human embryos for heritable traits in clinical practice?", category: "health" },
      { text: "Has a human consciousness been successfully uploaded to a digital system?", category: "health" },
      { text: "Has a fully plant-based diet been shown to eliminate heart disease risk in long-term studies?", category: "health" },
      
      // Economy
      { text: "Has cryptocurrency become legal tender in more than 10 countries as of 2025?", category: "economy" },
      { text: "Has AI automation resulted in a net loss of jobs in the manufacturing sector since 2020?", category: "economy" },
      { text: "Has any government implemented a tax on automated labor as of 2025?", category: "economy" },
      { text: "Has global economic growth continued annually without interruption since 1950?", category: "economy" },
      { text: "Has capitalism been the primary economic system in over 80% of countries since 1990?", category: "economy" },
      
      // Environment
      { text: "Has geoengineering been deployed on a global scale to mitigate climate change as of 2025?", category: "environment" },
      { text: "Has urban rewilding led to measurable increases in local biodiversity in major cities?", category: "environment" },
      { text: "Have electric vehicles achieved 50% market share in new car sales worldwide by 2025?", category: "environment" },
      { text: "Has human population growth exceeded 8 billion as of 2025?", category: "environment" },
      { text: "Has net-zero emissions been achieved by any major country without nuclear energy?", category: "environment" },
      
      // Ethics
      { text: "Has the cloning of extinct species like the woolly mammoth been successfully completed?", category: "ethics" },
      { text: "Has AI been deployed to make autonomous life-or-death decisions in hospitals as of 2025?", category: "ethics" },
      { text: "Has lying been classified as a criminal offense in any legal system?", category: "ethics" },
      { text: "Has altruism been observed in non-human animals through scientific studies?", category: "ethics" },
      { text: "Has animal testing been banned in all EU countries for cosmetics as of 2025?", category: "ethics" },
      
      // Social Issues
      { text: "Has social media usage correlated with a measurable increase in societal polarization in studies?", category: "social" },
      { text: "Has cancel culture led to legal convictions in high-profile cases?", category: "social" },
      { text: "Has universal education access been achieved in all countries as of 2025?", category: "social" },
      { text: "Has internet anonymity been prohibited by law in any nation?", category: "social" },
      { text: "Has remote work become the dominant employment model in tech industries by 2025?", category: "social" },
      
      // Philosophy
      { text: "Has free will been disproven by neuroscience experiments?", category: "philosophy" },
      { text: "Has happiness been quantified as a neurological state independent of external suffering?", category: "philosophy" },
      { text: "Has evidence been found supporting the simulation hypothesis for our reality?", category: "philosophy" },
      { text: "Has the universe been determined to have originated from a singular Big Bang event?", category: "philosophy" },
      { text: "Has machine learning demonstrated the ability to replicate human emotional responses?", category: "philosophy" },
      
      // Law
      { text: "Has AI-generated content been granted copyright protection in U.S. courts as of 2025?", category: "law" },
      { text: "Has vigilantism been legalized in any jurisdiction for self-defense?", category: "law" },
      { text: "Has international law been enforced against state-sponsored cyber attacks?", category: "law" },
      { text: "Has space been regulated under the same treaties as international waters?", category: "law" },
      { text: "Has AI replaced human juries in any court system as of 2025?", category: "law" },
      
      // Culture
      { text: "Has global pop culture consumption peaked in terms of annual media output by 2025?", category: "culture" },
      { text: "Has cultural appropriation been defined as a criminal act in any legal code?", category: "culture" },
      { text: "Have memes been used as evidence in court cases to influence verdicts?", category: "culture" },
      { text: "Have books been banned for content in over 50 countries as of 2025?", category: "culture" },
      { text: "Has digital fame led to measurable increases in mental health diagnoses among influencers?", category: "culture" },
      
      // Other (Fun & Hypothetical)
      { text: "Has time travel been achieved in particle physics experiments?", category: "science" },
      { text: "Has pineapple been scientifically classified as a fruit compatible with savory dishes?", category: "culture" },
      { text: "Has precognitive dreaming been validated in peer-reviewed sleep studies?", category: "science" },
      { text: "Have superhuman abilities been engineered through gene therapy as of 2025?", category: "science" },
      { text: "Has the Loch Ness Monster been identified as a plesiosaur through DNA evidence?", category: "science" },
      
      // More Creative & Modern Questions
      { text: "Has any country declared war on an AI system as of 2025?", category: "politics" },
      { text: "Has a virtual reality relationship been legally recognized as marriage anywhere?", category: "social" },
      { text: "Has an AI created a scientific theory that humans couldn't verify for over a year?", category: "science" },
      { text: "Has telepathy been achieved through brain-computer interfaces in clinical trials?", category: "technology" },
      { text: "Has any major corporation been found guilty of gaslighting an entire country?", category: "ethics" },
      { text: "Has procrastination been classified as a mental health disorder by any medical authority?", category: "health" },
      { text: "Has a meme economy generated more GDP than a small country's entire economy?", category: "economy" },
      { text: "Has any species been observed deliberately teaching humans a new behavior?", category: "science" },
      { text: "Has nostalgia been measured as a quantifiable force affecting historical accuracy?", category: "philosophy" },
      { text: "Has any legal system granted rights to an artificial intelligence entity?", category: "law" },
      { text: "Has human consciousness been successfully paused and resumed without memory loss?", category: "health" },
      { text: "Has any civilization's internet been discovered through extraterrestrial signal analysis?", category: "science" },
      { text: "Has empathy been genetically engineered to be stronger in any population?", category: "ethics" },
      { text: "Has the concept of personal identity changed legally due to digital consciousness transfer?", category: "philosophy" },
      { text: "Has any country implemented a universal four-day work week without economic decline?", category: "economy" },
    ];

    // Randomize and return 4 examples
    const shuffled = examples.sort(() => 0.5 - Math.random());
    res.json(shuffled.slice(0, 4));
  });

  const httpServer = createServer(app);
  return httpServer;
}

// Background processing function with real-time SSE updates
async function processQuestionWithLLMs(questionId: string, questionText: string) {
  try {
    console.log(`Processing question ${questionId} with LLMs...`);
    
    // Emit processing start event
    broadcastSSEEvent(questionId, { 
      type: 'processing_started', 
      payload: { message: 'Starting LLM analysis...' } 
    });

    // Get all analyses (since individual methods are private)
    const analyses = await llmService.analyzeQuestion(questionText);
    const completedAnalyses: any[] = [];

    // Process each completed analysis and emit events to simulate real-time
    for (const analysis of analyses) {
      try {
        broadcastSSEEvent(questionId, { 
          type: 'llm_processing', 
          payload: { llmName: analysis.llmName, status: 'processing' } 
        });

        // Simulate processing delay for UX
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Store individual LLM response
        await storage.createLLMResponse({
          questionId,
          llmName: analysis.llmName,
          response: analysis.response,
          reasoning: analysis.reasoning,
          confidence: analysis.confidence,
          rawResponse: analysis.rawResponse,
          processingTime: analysis.processingTime,
        });

        // Add to completed analyses (NOT back to the original array)
        completedAnalyses.push(analysis);

        // Emit individual LLM completion event
        broadcastSSEEvent(questionId, { 
          type: 'llm_complete', 
          payload: { 
            llmName: analysis.llmName,
            response: analysis.response,
            confidence: analysis.confidence,
            processingTime: analysis.processingTime
          } 
        });

        // Recalculate and emit updated metrics after each LLM (using completed only)
        const partialMetrics = metricsService.calculateMetrics(completedAnalyses);
        await storage.createOrUpdateMetrics({
          questionId,
          ...partialMetrics,
        });

        broadcastSSEEvent(questionId, { 
          type: 'metrics_update', 
          payload: partialMetrics 
        });

      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        console.error(`LLM ${analysis.llmName} analysis failed:`, errorMessage);
        broadcastSSEEvent(questionId, { 
          type: 'llm_error', 
          payload: { llmName: analysis.llmName, error: errorMessage } 
        });
      }
    }

    // Generate and store question embedding for similarity clustering
    await storage.generateAndStoreQuestionEmbedding(questionId, questionText);

    // Mark question as processed and emit completion event
    await storage.updateQuestionProcessed(questionId, true);
    setQuestionStatus(questionId, 'complete');
    
    broadcastSSEEvent(questionId, { 
      type: 'processing_complete', 
      payload: { 
        totalResponses: analyses.length,
        completedAt: new Date().toISOString()
      } 
    });

    console.log(`Question ${questionId} processed successfully`);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error(`Error processing question ${questionId}:`, errorMessage);
    setQuestionStatus(questionId, 'error');
    broadcastSSEEvent(questionId, { 
      type: 'processing_error', 
      payload: { error: errorMessage } 
    });
  }
}
