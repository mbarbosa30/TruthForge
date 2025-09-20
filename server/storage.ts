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
    // This is a complex query that would need to aggregate metrics by LLM
    // For now, returning empty array - would need to implement based on specific requirements
    return [];
  }
}

export const storage = new DatabaseStorage();
