import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  decimal,
  uniqueIndex
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (mandatory for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (mandatory for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Questions table
export const questions = pgTable("questions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  text: text("text").notNull(),
  category: varchar("category").notNull(),
  userId: varchar("user_id"),
  userStance: varchar("user_stance"), // 'yes' or 'no'
  isProcessed: boolean("is_processed").default(false),
  embedding: text("embedding"), // JSON-serialized vector for similarity clustering
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// LLM responses for each question
export const llmResponses = pgTable("llm_responses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  questionId: varchar("question_id").notNull(),
  llmName: varchar("llm_name").notNull(), // 'chatgpt', 'claude', 'gemini', 'perplexity', 'grok'
  response: varchar("response").notNull(), // 'yes' or 'no'
  reasoning: text("reasoning").notNull(),
  confidence: varchar("confidence").notNull(), // 'high', 'medium', 'low'
  rawResponse: text("raw_response"),
  processingTime: integer("processing_time"), // milliseconds
  createdAt: timestamp("created_at").defaultNow(),
});

// Calculated metrics for each question
export const questionMetrics = pgTable("question_metrics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  questionId: varchar("question_id").notNull().unique(),
  consensusPercent: decimal("consensus_percent", { precision: 5, scale: 2 }).$type<number>(),
  confidencePercent: decimal("confidence_percent", { precision: 5, scale: 2 }).$type<number>(),
  biasAwarenessPercent: decimal("bias_awareness_percent", { precision: 5, scale: 2 }).$type<number>(),
  reliabilityPercent: decimal("reliability_percent", { precision: 5, scale: 2 }).$type<number>(),
  clarityPercent: decimal("clarity_percent", { precision: 5, scale: 2 }).$type<number>(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Relevance votes (community voting on question relevance)
export const relevanceVotes = pgTable("relevance_votes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  questionId: varchar("question_id").notNull(),
  userId: varchar("user_id").notNull(),
  vote: boolean("vote").notNull(), // true for relevant, false for not relevant
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  userQuestionUnique: uniqueIndex("relevance_votes_user_question_idx").on(table.questionId, table.userId),
}));

// Answer votes (community personal answers to questions)
export const answerVotes = pgTable("answer_votes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  questionId: varchar("question_id").notNull(),
  userId: varchar("user_id").notNull(),
  vote: boolean("vote").notNull(), // true for yes, false for no
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  userQuestionUnique: uniqueIndex("answer_votes_user_question_idx").on(table.questionId, table.userId),
}));

// Comments on questions
export const comments = pgTable("comments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  questionId: varchar("question_id").notNull(),
  userId: varchar("user_id").notNull(),
  content: text("content").notNull(),
  parentId: varchar("parent_id"), // for threaded comments
  isModerated: boolean("is_moderated").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Comment likes
export const commentLikes = pgTable("comment_likes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  commentId: varchar("comment_id").notNull(),
  userId: varchar("user_id").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Question similarity clusters
export const questionClusters = pgTable("question_clusters", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  description: text("description"),
  icon: varchar("icon"),
  color: varchar("color"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Junction table for questions in clusters
export const questionClusterMembers = pgTable("question_cluster_members", {
  questionId: varchar("question_id").notNull(),
  clusterId: varchar("cluster_id").notNull(),
  similarity: decimal("similarity", { precision: 5, scale: 4 }), // 0-1 similarity score
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  questions: many(questions),
  relevanceVotes: many(relevanceVotes),
  answerVotes: many(answerVotes),
  comments: many(comments),
  commentLikes: many(commentLikes),
}));

export const questionsRelations = relations(questions, ({ one, many }) => ({
  user: one(users, {
    fields: [questions.userId],
    references: [users.id],
  }),
  llmResponses: many(llmResponses),
  metrics: one(questionMetrics),
  relevanceVotes: many(relevanceVotes),
  answerVotes: many(answerVotes),
  comments: many(comments),
  clusterMembers: many(questionClusterMembers),
}));

export const llmResponsesRelations = relations(llmResponses, ({ one }) => ({
  question: one(questions, {
    fields: [llmResponses.questionId],
    references: [questions.id],
  }),
}));

export const questionMetricsRelations = relations(questionMetrics, ({ one }) => ({
  question: one(questions, {
    fields: [questionMetrics.questionId],
    references: [questions.id],
  }),
}));

export const relevanceVotesRelations = relations(relevanceVotes, ({ one }) => ({
  question: one(questions, {
    fields: [relevanceVotes.questionId],
    references: [questions.id],
  }),
  user: one(users, {
    fields: [relevanceVotes.userId],
    references: [users.id],
  }),
}));

export const answerVotesRelations = relations(answerVotes, ({ one }) => ({
  question: one(questions, {
    fields: [answerVotes.questionId],
    references: [questions.id],
  }),
  user: one(users, {
    fields: [answerVotes.userId],
    references: [users.id],
  }),
}));

export const commentsRelations = relations(comments, ({ one, many }) => ({
  question: one(questions, {
    fields: [comments.questionId],
    references: [questions.id],
  }),
  user: one(users, {
    fields: [comments.userId],
    references: [users.id],
  }),
  parent: one(comments, {
    fields: [comments.parentId],
    references: [comments.id],
  }),
  replies: many(comments),
  likes: many(commentLikes),
}));

export const commentLikesRelations = relations(commentLikes, ({ one }) => ({
  comment: one(comments, {
    fields: [commentLikes.commentId],
    references: [comments.id],
  }),
  user: one(users, {
    fields: [commentLikes.userId],
    references: [users.id],
  }),
}));

export const questionClustersRelations = relations(questionClusters, ({ many }) => ({
  members: many(questionClusterMembers),
}));

export const questionClusterMembersRelations = relations(questionClusterMembers, ({ one }) => ({
  question: one(questions, {
    fields: [questionClusterMembers.questionId],
    references: [questions.id],
  }),
  cluster: one(questionClusters, {
    fields: [questionClusterMembers.clusterId],
    references: [questionClusters.id],
  }),
}));

// Insert schemas
export const insertQuestionSchema = createInsertSchema(questions).omit({
  id: true,
  isProcessed: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCommentSchema = createInsertSchema(comments).omit({
  id: true,
  isModerated: true,
  createdAt: true,
  updatedAt: true,
});

export const insertRelevanceVoteSchema = createInsertSchema(relevanceVotes).omit({
  id: true,
  createdAt: true,
});

export const insertAnswerVoteSchema = createInsertSchema(answerVotes).omit({
  id: true,
  createdAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type Question = typeof questions.$inferSelect;
export type InsertQuestion = z.infer<typeof insertQuestionSchema>;
export type LLMResponse = typeof llmResponses.$inferSelect;
export type QuestionMetrics = typeof questionMetrics.$inferSelect;
export type RelevanceVote = typeof relevanceVotes.$inferSelect;
export type InsertRelevanceVote = z.infer<typeof insertRelevanceVoteSchema>;
export type AnswerVote = typeof answerVotes.$inferSelect;
export type InsertAnswerVote = z.infer<typeof insertAnswerVoteSchema>;
export type Comment = typeof comments.$inferSelect;
export type InsertComment = z.infer<typeof insertCommentSchema>;
export type CommentLike = typeof commentLikes.$inferSelect;
export type QuestionCluster = typeof questionClusters.$inferSelect;
export type QuestionClusterMember = typeof questionClusterMembers.$inferSelect;
