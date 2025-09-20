import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { llmService } from "./services/llmService";
import { metricsService } from "./services/metricsService";
import { insertQuestionSchema, insertCommentSchema, insertRelevanceVoteSchema, insertAnswerVoteSchema } from "@shared/schema";
import { z } from "zod";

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
        userVotes = await storage.getUserVotes(userId, id);
      }

      res.json({
        question,
        llmResponses,
        metrics,
        relevanceStats,
        answerStats,
        comments,
        userVotes,
      });
    } catch (error) {
      console.error("Error fetching question details:", error);
      res.status(500).json({ message: "Failed to fetch question details" });
    }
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

  // Comment routes (protected)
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
      { text: "Is climate change human-caused?", category: "environment" },
      { text: "Did the moon landing happen?", category: "science" },
      { text: "Is universal basic income viable?", category: "economy" },
      { text: "Should AI be regulated?", category: "technology" },
      { text: "Is water wet?", category: "science" },
      { text: "Does quantum computing threaten current encryption?", category: "technology" },
    ];

    // Randomize and return 4 examples
    const shuffled = examples.sort(() => 0.5 - Math.random());
    res.json(shuffled.slice(0, 4));
  });

  const httpServer = createServer(app);
  return httpServer;
}

// Background processing function
async function processQuestionWithLLMs(questionId: string, questionText: string) {
  try {
    console.log(`Processing question ${questionId} with LLMs...`);
    
    const analyses = await llmService.analyzeQuestion(questionText);
    
    // Store LLM responses
    for (const analysis of analyses) {
      await storage.createLLMResponse({
        questionId,
        llmName: analysis.llmName,
        response: analysis.response,
        reasoning: analysis.reasoning,
        confidence: analysis.confidence,
        rawResponse: analysis.rawResponse,
        processingTime: analysis.processingTime,
      });
    }

    // Calculate and store metrics
    const metrics = metricsService.calculateMetrics(analyses);
    await storage.createOrUpdateMetrics({
      questionId,
      ...metrics,
    });

    // Generate and store question embedding for similarity clustering
    await storage.generateAndStoreQuestionEmbedding(questionId, questionText);

    // Mark question as processed
    await storage.updateQuestionProcessed(questionId, true);

    console.log(`Question ${questionId} processed successfully`);
  } catch (error) {
    console.error(`Error processing question ${questionId}:`, error);
  }
}
