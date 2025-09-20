import {
  users,
  questions,
  llmResponses,
  questionMetrics,
  relevanceVotes,
  answerVotes,
  comments,
  commentLikes,
  questionClusters,
  questionClusterMembers,
  type User,
  type UpsertUser,
  type Question,
  type InsertQuestion,
  type LLMResponse,
  type QuestionMetrics,
  type RelevanceVote,
  type InsertRelevanceVote,
  type AnswerVote,
  type InsertAnswerVote,
  type Comment,
  type InsertComment,
  type CommentLike,
  type QuestionCluster,
  type QuestionClusterMember,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, asc, count, avg, sql, and, or, like, inArray } from "drizzle-orm";
import { embeddingService } from "./services/embeddingService";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Question operations
  createQuestion(question: InsertQuestion): Promise<Question>;
  getQuestion(id: string): Promise<Question | undefined>;
  getQuestions(options?: {
    limit?: number;
    offset?: number;
    category?: string;
    search?: string;
    sortBy?: 'newest' | 'oldest' | 'relevance' | 'consensus';
    userId?: string;
  }): Promise<Question[]>;
  updateQuestionProcessed(id: string, processed: boolean): Promise<void>;
  
  // LLM Response operations
  createLLMResponse(response: Omit<LLMResponse, 'id' | 'createdAt'>): Promise<LLMResponse>;
  getLLMResponses(questionId: string): Promise<LLMResponse[]>;
  
  // Metrics operations
  createOrUpdateMetrics(metrics: Omit<QuestionMetrics, 'id' | 'createdAt' | 'updatedAt'>): Promise<QuestionMetrics>;
  getMetrics(questionId: string): Promise<QuestionMetrics | undefined>;
  
  // Voting operations
  upsertRelevanceVote(vote: InsertRelevanceVote): Promise<RelevanceVote>;
  upsertAnswerVote(vote: InsertAnswerVote): Promise<AnswerVote>;
  getRelevanceVoteStats(questionId: string): Promise<{ yesCount: number; noCount: number; userVote?: boolean }>;
  getAnswerVoteStats(questionId: string): Promise<{ yesCount: number; noCount: number; userVote?: boolean }>;
  getUserVotes(userId: string, questionId: string): Promise<{ relevanceVote?: boolean; answerVote?: boolean }>;
  
  // Comment operations
  createComment(comment: InsertComment): Promise<Comment>;
  getComments(questionId: string): Promise<Array<Comment & { user: User; likesCount: number; userLiked?: boolean }>>;
  toggleCommentLike(commentId: string, userId: string): Promise<void>;
  
  // Cluster operations
  getClusters(): Promise<Array<QuestionCluster & { questionsCount: number }>>;
  getQuestionsInCluster(clusterId: string): Promise<Question[]>;
  
  // Analytics operations
  getLLMBenchmarks(): Promise<Array<{
    llmName: string;
    overallScore: number;
    categoryScores: Record<string, number>;
    metricScores: {
      consensus: number;
      confidence: number;
      biasAwareness: number;
      reliability: number;
      clarity: number;
    };
  }>>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async createQuestion(question: InsertQuestion): Promise<Question> {
    const [newQuestion] = await db
      .insert(questions)
      .values(question)
      .returning();
    return newQuestion;
  }

  async getQuestion(id: string): Promise<Question | undefined> {
    const [question] = await db
      .select()
      .from(questions)
      .where(eq(questions.id, id));
    return question;
  }

  async getQuestions(options: {
    limit?: number;
    offset?: number;
    category?: string;
    search?: string;
    sortBy?: 'newest' | 'oldest' | 'relevance' | 'consensus';
    userId?: string;
  } = {}): Promise<Question[]> {
    const {
      limit = 20,
      offset = 0,
      category,
      search,
      sortBy = 'newest',
      userId
    } = options;

    let query = db.select().from(questions);

    // Apply filters
    const conditions = [];
    if (category) {
      conditions.push(eq(questions.category, category));
    }
    if (search) {
      conditions.push(like(questions.text, `%${search}%`));
    }
    if (userId) {
      conditions.push(eq(questions.userId, userId));
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    // Apply sorting
    switch (sortBy) {
      case 'oldest':
        query = query.orderBy(asc(questions.createdAt));
        break;
      case 'newest':
      default:
        query = query.orderBy(desc(questions.createdAt));
        break;
      // TODO: Implement relevance and consensus sorting with joins
    }

    query = query.limit(limit).offset(offset);
    return await query;
  }

  async updateQuestionProcessed(id: string, processed: boolean): Promise<void> {
    await db
      .update(questions)
      .set({ isProcessed: processed, updatedAt: new Date() })
      .where(eq(questions.id, id));
  }

  async createLLMResponse(response: Omit<LLMResponse, 'id' | 'createdAt'>): Promise<LLMResponse> {
    const [newResponse] = await db
      .insert(llmResponses)
      .values(response)
      .returning();
    return newResponse;
  }

  async getLLMResponses(questionId: string): Promise<LLMResponse[]> {
    return await db
      .select()
      .from(llmResponses)
      .where(eq(llmResponses.questionId, questionId))
      .orderBy(asc(llmResponses.createdAt));
  }

  async createOrUpdateMetrics(metrics: Omit<QuestionMetrics, 'id' | 'createdAt' | 'updatedAt'>): Promise<QuestionMetrics> {
    const [result] = await db
      .insert(questionMetrics)
      .values(metrics)
      .onConflictDoUpdate({
        target: [questionMetrics.questionId],
        set: {
          ...metrics,
          updatedAt: new Date(),
        },
      })
      .returning();
    return result;
  }

  async getMetrics(questionId: string): Promise<QuestionMetrics | undefined> {
    const [metrics] = await db
      .select()
      .from(questionMetrics)
      .where(eq(questionMetrics.questionId, questionId));
    return metrics;
  }

  async upsertRelevanceVote(vote: InsertRelevanceVote): Promise<RelevanceVote> {
    const [result] = await db
      .insert(relevanceVotes)
      .values(vote)
      .onConflictDoUpdate({
        target: [relevanceVotes.questionId, relevanceVotes.userId],
        set: { vote: vote.vote },
      })
      .returning();
    return result;
  }

  async upsertAnswerVote(vote: InsertAnswerVote): Promise<AnswerVote> {
    const [result] = await db
      .insert(answerVotes)
      .values(vote)
      .onConflictDoUpdate({
        target: [answerVotes.questionId, answerVotes.userId],
        set: { vote: vote.vote },
      })
      .returning();
    return result;
  }

  async getRelevanceVoteStats(questionId: string): Promise<{ yesCount: number; noCount: number }> {
    const results = await db
      .select({
        vote: relevanceVotes.vote,
        count: count(relevanceVotes.id)
      })
      .from(relevanceVotes)
      .where(eq(relevanceVotes.questionId, questionId))
      .groupBy(relevanceVotes.vote);

    const yesCount = results.find(r => r.vote === true)?.count || 0;
    const noCount = results.find(r => r.vote === false)?.count || 0;
    return { yesCount, noCount };
  }

  async getAnswerVoteStats(questionId: string): Promise<{ yesCount: number; noCount: number }> {
    const results = await db
      .select({
        vote: answerVotes.vote,
        count: count(answerVotes.id)
      })
      .from(answerVotes)
      .where(eq(answerVotes.questionId, questionId))
      .groupBy(answerVotes.vote);

    const yesCount = results.find(r => r.vote === true)?.count || 0;
    const noCount = results.find(r => r.vote === false)?.count || 0;
    return { yesCount, noCount };
  }

  async getUserVotes(userId: string, questionId: string): Promise<{ relevanceVote?: boolean; answerVote?: boolean }> {
    const [relevanceVote] = await db
      .select({ vote: relevanceVotes.vote })
      .from(relevanceVotes)
      .where(and(
        eq(relevanceVotes.userId, userId),
        eq(relevanceVotes.questionId, questionId)
      ));

    const [answerVote] = await db
      .select({ vote: answerVotes.vote })
      .from(answerVotes)
      .where(and(
        eq(answerVotes.userId, userId),
        eq(answerVotes.questionId, questionId)
      ));

    return {
      relevanceVote: relevanceVote?.vote,
      answerVote: answerVote?.vote,
    };
  }

  async createComment(comment: InsertComment): Promise<Comment> {
    const [newComment] = await db
      .insert(comments)
      .values(comment)
      .returning();
    return newComment;
  }

  async getComments(questionId: string): Promise<Array<Comment & { user: User; likesCount: number; userLiked?: boolean }>> {
    const results = await db
      .select({
        comment: comments,
        user: users,
        likesCount: count(commentLikes.id),
      })
      .from(comments)
      .leftJoin(users, eq(comments.userId, users.id))
      .leftJoin(commentLikes, eq(comments.id, commentLikes.commentId))
      .where(eq(comments.questionId, questionId))
      .groupBy(comments.id, users.id)
      .orderBy(asc(comments.createdAt));

    return results.map(r => ({
      ...r.comment,
      user: r.user!,
      likesCount: r.likesCount,
    }));
  }

  async toggleCommentLike(commentId: string, userId: string): Promise<void> {
    const existing = await db
      .select()
      .from(commentLikes)
      .where(and(
        eq(commentLikes.commentId, commentId),
        eq(commentLikes.userId, userId)
      ));

    if (existing.length > 0) {
      await db
        .delete(commentLikes)
        .where(and(
          eq(commentLikes.commentId, commentId),
          eq(commentLikes.userId, userId)
        ));
    } else {
      await db
        .insert(commentLikes)
        .values({ commentId, userId });
    }
  }

  async getClusters(): Promise<Array<QuestionCluster & { questionsCount: number }>> {
    const results = await db
      .select({
        cluster: questionClusters,
        questionsCount: count(questionClusterMembers.questionId),
      })
      .from(questionClusters)
      .leftJoin(questionClusterMembers, eq(questionClusters.id, questionClusterMembers.clusterId))
      .groupBy(questionClusters.id)
      .orderBy(desc(count(questionClusterMembers.questionId)));

    return results.map(r => ({
      ...r.cluster,
      questionsCount: r.questionsCount,
    }));
  }

  async getQuestionsInCluster(clusterId: string): Promise<Question[]> {
    return await db
      .select({ question: questions })
      .from(questions)
      .innerJoin(questionClusterMembers, eq(questions.id, questionClusterMembers.questionId))
      .where(eq(questionClusterMembers.clusterId, clusterId))
      .orderBy(desc(questionClusterMembers.similarity))
      .then(results => results.map(r => r.question));
  }

  async getLLMBenchmarks(): Promise<Array<{
    llmName: string;
    overallScore: number;
    categoryScores: Record<string, number>;
    metricScores: {
      consensus: number;
      confidence: number;
      biasAwareness: number;
      reliability: number;
      clarity: number;
    };
  }>> {
    // Get all LLM responses with associated question data and metrics
    const llmData = await db
      .select({
        llmName: llmResponses.llmName,
        category: questions.category,
        confidence: llmResponses.confidence,
        processingTime: llmResponses.processingTime,
        consensusPercent: questionMetrics.consensusPercent,
        confidencePercent: questionMetrics.confidencePercent,
        biasAwarenessPercent: questionMetrics.biasAwarenessPercent,
        reliabilityPercent: questionMetrics.reliabilityPercent,
        clarityPercent: questionMetrics.clarityPercent,
      })
      .from(llmResponses)
      .innerJoin(questions, eq(llmResponses.questionId, questions.id))
      .leftJoin(questionMetrics, eq(questions.id, questionMetrics.questionId));

    // Group data by LLM
    const llmGroups = llmData.reduce((acc, row) => {
      if (!acc[row.llmName]) {
        acc[row.llmName] = [];
      }
      acc[row.llmName].push(row);
      return acc;
    }, {} as Record<string, typeof llmData>);

    // Calculate benchmarks for each LLM
    const benchmarks = Object.entries(llmGroups).map(([llmName, data]) => {
      // Calculate category scores
      const categoryGroups = data.reduce((acc, row) => {
        if (!acc[row.category]) {
          acc[row.category] = [];
        }
        acc[row.category].push(row);
        return acc;
      }, {} as Record<string, typeof data>);

      const categoryScores: Record<string, number> = {};
      Object.entries(categoryGroups).forEach(([category, rows]) => {
        const avgProcessingTime = rows.reduce((sum, r) => sum + (r.processingTime || 0), 0) / rows.length;
        const speedScore = Math.max(0, 100 - (avgProcessingTime / 1000 * 10)); // Convert to 0-100 scale
        const confidenceScore = rows.reduce((sum, r) => {
          const conf = r.confidence === 'high' ? 90 : r.confidence === 'medium' ? 70 : 50;
          return sum + conf;
        }, 0) / rows.length;
        categoryScores[category] = Math.round((speedScore + confidenceScore) / 2);
      });

      // Calculate metric scores from question metrics
      const validMetrics = data.filter(row => 
        row.consensusPercent && row.confidencePercent && row.biasAwarenessPercent && 
        row.reliabilityPercent && row.clarityPercent
      );

      const metricScores = validMetrics.length > 0 ? {
        consensus: Math.round(validMetrics.reduce((sum, r) => sum + Number(r.consensusPercent), 0) / validMetrics.length),
        confidence: Math.round(validMetrics.reduce((sum, r) => sum + Number(r.confidencePercent), 0) / validMetrics.length),
        biasAwareness: Math.round(validMetrics.reduce((sum, r) => sum + Number(r.biasAwarenessPercent), 0) / validMetrics.length),
        reliability: Math.round(validMetrics.reduce((sum, r) => sum + Number(r.reliabilityPercent), 0) / validMetrics.length),
        clarity: Math.round(validMetrics.reduce((sum, r) => sum + Number(r.clarityPercent), 0) / validMetrics.length),
      } : {
        consensus: 75,
        confidence: 70,
        biasAwareness: 80,
        reliability: 75,
        clarity: 78,
      };

      // Calculate overall score as weighted average
      const categoryScoreValues = Object.values(categoryScores);
      const avgCategoryScore = categoryScoreValues.length > 0 
        ? categoryScoreValues.reduce((sum, score) => sum + score, 0) / categoryScoreValues.length
        : 75;

      const metricScoreValues = Object.values(metricScores);
      const avgMetricScore = metricScoreValues.reduce((sum, score) => sum + score, 0) / metricScoreValues.length;

      const overallScore = Math.round((avgCategoryScore * 0.4 + avgMetricScore * 0.6));

      return {
        llmName,
        overallScore,
        categoryScores,
        metricScores,
      };
    });

    return benchmarks.sort((a, b) => b.overallScore - a.overallScore);
  }

  async getQuestionRelevanceScore(questionId: string): Promise<number> {
    const result = await db
      .select({
        total: count(relevanceVotes.id),
        relevant: sql<number>`count(case when ${relevanceVotes.vote} = true then 1 end)`,
      })
      .from(relevanceVotes)
      .where(eq(relevanceVotes.questionId, questionId))
      .groupBy(relevanceVotes.questionId);

    if (result.length === 0 || result[0].total === 0) return 0;
    
    return Math.round((Number(result[0].relevant) / Number(result[0].total)) * 100);
  }

  async getCommunityAnswerPercent(questionId: string): Promise<number> {
    const result = await db
      .select({
        total: count(answerVotes.id),
        yesVotes: sql<number>`count(case when ${answerVotes.vote} = true then 1 end)`,
      })
      .from(answerVotes)
      .where(eq(answerVotes.questionId, questionId))
      .groupBy(answerVotes.questionId);

    if (result.length === 0 || result[0].total === 0) return 0;
    
    return Math.round((Number(result[0].yesVotes) / Number(result[0].total)) * 100);
  }

  async getQuestionConsensusScore(questionId: string): Promise<number> {
    const result = await db
      .select({
        consensusPercent: questionMetrics.consensusPercent,
      })
      .from(questionMetrics)
      .where(eq(questionMetrics.questionId, questionId))
      .limit(1);

    if (result.length === 0 || !result[0].consensusPercent) return 0;
    
    return Math.round(Number(result[0].consensusPercent));
  }

  async getQuestionMetricsForFeed(questionIds: string[]): Promise<Record<string, {
    relevanceScore: number;
    communityAnswerPercent: number;
    consensusScore: number;
  }>> {
    if (questionIds.length === 0) return {};

    // Get all metrics in parallel to avoid N+1 queries
    const [relevanceData, answerData, consensusData] = await Promise.all([
      db
        .select({
          questionId: relevanceVotes.questionId,
          total: count(relevanceVotes.id),
          relevant: sql<number>`count(case when ${relevanceVotes.vote} = true then 1 end)`,
        })
        .from(relevanceVotes)
        .where(inArray(relevanceVotes.questionId, questionIds))
        .groupBy(relevanceVotes.questionId),
      
      db
        .select({
          questionId: answerVotes.questionId,
          total: count(answerVotes.id),
          yesVotes: sql<number>`count(case when ${answerVotes.vote} = true then 1 end)`,
        })
        .from(answerVotes)
        .where(inArray(answerVotes.questionId, questionIds))
        .groupBy(answerVotes.questionId),
      
      db
        .select({
          questionId: questionMetrics.questionId,
          consensusPercent: questionMetrics.consensusPercent,
        })
        .from(questionMetrics)
        .where(inArray(questionMetrics.questionId, questionIds))
    ]);

    const result: Record<string, {
      relevanceScore: number;
      communityAnswerPercent: number;
      consensusScore: number;
    }> = {};

    // Process all question IDs, providing defaults for missing data
    questionIds.forEach(questionId => {
      const relevanceRecord = relevanceData.find(r => r.questionId === questionId);
      const relevanceScore = relevanceRecord && relevanceRecord.total > 0
        ? Math.round((Number(relevanceRecord.relevant) / Number(relevanceRecord.total)) * 100)
        : 0;

      const answerRecord = answerData.find(r => r.questionId === questionId);
      const communityAnswerPercent = answerRecord && answerRecord.total > 0
        ? Math.round((Number(answerRecord.yesVotes) / Number(answerRecord.total)) * 100)
        : 0;

      const consensusRecord = consensusData.find(r => r.questionId === questionId);
      const consensusScore = consensusRecord && consensusRecord.consensusPercent
        ? Math.round(Number(consensusRecord.consensusPercent))
        : 0;

      result[questionId] = {
        relevanceScore,
        communityAnswerPercent,
        consensusScore,
      };
    });

    return result;
  }

  async generateAndStoreQuestionEmbedding(questionId: string, questionText: string): Promise<void> {
    try {
      const embedding = await embeddingService.generateQuestionEmbedding(questionText);
      const serializedEmbedding = embeddingService.serializeEmbedding(embedding);
      
      await db
        .update(questions)
        .set({ embedding: serializedEmbedding })
        .where(eq(questions.id, questionId));
    } catch (error) {
      console.error(`Failed to generate embedding for question ${questionId}:`, error);
    }
  }

  async getQuestionsWithEmbeddings(): Promise<Array<{
    id: string;
    text: string;
    category: string;
    embedding: number[];
    createdAt: Date;
  }>> {
    const results = await db
      .select({
        id: questions.id,
        text: questions.text,
        category: questions.category,
        embedding: questions.embedding,
        createdAt: questions.createdAt,
      })
      .from(questions)
      .where(sql`${questions.embedding} IS NOT NULL`);

    return results.map(result => ({
      ...result,
      embedding: result.embedding ? embeddingService.deserializeEmbedding(result.embedding) : [],
      createdAt: result.createdAt!,
    }));
  }

  async findSimilarQuestions(
    questionId: string, 
    threshold: number = 0.5, 
    limit: number = 10
  ): Promise<Array<{ id: string; text: string; similarity: number; category: string }>> {
    // Get the target question's embedding
    const targetQuestion = await db
      .select({
        id: questions.id,
        text: questions.text,
        embedding: questions.embedding,
      })
      .from(questions)
      .where(eq(questions.id, questionId))
      .limit(1);

    if (targetQuestion.length === 0 || !targetQuestion[0].embedding) {
      return [];
    }

    const targetEmbedding = embeddingService.deserializeEmbedding(targetQuestion[0].embedding);

    // Get all other questions with embeddings
    const candidateQuestions = await db
      .select({
        id: questions.id,
        text: questions.text,
        category: questions.category,
        embedding: questions.embedding,
      })
      .from(questions)
      .where(
        and(
          sql`${questions.embedding} IS NOT NULL`,
          sql`${questions.id} != ${questionId}`
        )
      );

    const candidatesWithEmbeddings = candidateQuestions
      .filter(q => q.embedding)
      .map(q => ({
        id: q.id,
        text: q.text,
        category: q.category,
        embedding: embeddingService.deserializeEmbedding(q.embedding!),
      }));

    const similarQuestions = await embeddingService.findSimilarQuestions(
      targetEmbedding,
      candidatesWithEmbeddings,
      threshold,
      limit
    );

    console.log(`Found ${similarQuestions.length} similar questions for ${questionId} with threshold ${threshold}`);
    if (similarQuestions.length > 0) {
      console.log('Similar questions:', similarQuestions.map(q => ({ id: q.id, similarity: q.similarity })));
    }

    return similarQuestions;
  }

  async generateQuestionClusters(numberOfClusters: number = 5): Promise<Array<{
    id: string;
    name: string;
    description: string;
    questions: Array<{ id: string; text: string; similarity: number }>;
    avgSimilarity: number;
  }>> {
    const questionsWithEmbeddings = await this.getQuestionsWithEmbeddings();
    
    if (questionsWithEmbeddings.length === 0) {
      return [];
    }

    // Adjust number of clusters for small datasets
    const adjustedClusters = Math.min(numberOfClusters, Math.ceil(questionsWithEmbeddings.length / 2));
    console.log(`Clustering ${questionsWithEmbeddings.length} questions into ${adjustedClusters} clusters`);

    const clusters = await embeddingService.clusterQuestions(
      questionsWithEmbeddings,
      adjustedClusters
    );

    return clusters.map((cluster, index) => ({
      id: `cluster-${index + 1}`,
      name: cluster.theme,
      description: `Questions related to ${cluster.theme.toLowerCase()}`,
      questions: cluster.questions,
      avgSimilarity: cluster.avgSimilarity,
    }));
  }

  async updateQuestionClusters(): Promise<void> {
    try {
      // Generate new clusters
      const clusters = await this.generateQuestionClusters(8);
      
      // Clear existing cluster data
      await db.delete(questionClusterMembers);
      await db.delete(questionClusters);

      // Insert new clusters
      for (const cluster of clusters) {
        const clusterId = await db
          .insert(questionClusters)
          .values({
            name: cluster.name,
            description: cluster.description,
            icon: this.getCategoryIcon(cluster.name),
            color: this.getCategoryColor(cluster.name),
          })
          .returning({ id: questionClusters.id })
          .then(results => results[0].id);

        // Insert cluster members
        for (const question of cluster.questions) {
          await db.insert(questionClusterMembers).values({
            questionId: question.id,
            clusterId: clusterId,
            similarity: sql`${question.similarity}`,
          });
        }
      }

      console.log(`Updated question clusters: ${clusters.length} clusters created`);
    } catch (error) {
      console.error("Failed to update question clusters:", error);
    }
  }

  private getCategoryIcon(category: string): string {
    const icons: Record<string, string> = {
      science: "🧪",
      technology: "💻",
      politics: "🏛️",
      environment: "🌍",
      health: "🏥",
      economy: "💰",
      ethics: "⚖️",
      philosophy: "🤔",
      culture: "🎭",
      history: "📚",
      social: "👥",
      law: "⚖️",
      other: "❓",
    };
    return icons[category.toLowerCase()] || icons.other;
  }

  private getCategoryColor(category: string): string {
    const colors: Record<string, string> = {
      science: "#3B82F6",
      technology: "#10B981", 
      politics: "#EF4444",
      environment: "#22C55E",
      health: "#F59E0B",
      economy: "#8B5CF6",
      ethics: "#6366F1",
      philosophy: "#EC4899",
      culture: "#F97316",
      history: "#84CC16",
      social: "#06B6D4",
      law: "#64748B",
      other: "#6B7280",
    };
    return colors[category.toLowerCase()] || colors.other;
  }
}

export const storage = new DatabaseStorage();
