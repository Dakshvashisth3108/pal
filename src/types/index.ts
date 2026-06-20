import { z } from 'zod';

export const UserProfileSchema = z.object({
  id: z.string(),
  examType: z.string(),
  stressors: z.array(z.string()),
  supportTone: z.string(),
  createdAt: z.number(),
});

export const DailyCheckInSchema = z.object({
  id: z.string(),
  date: z.string(), // YYYY-MM-DD format usually
  mood: z.string(),
  stress: z.number(), // 1 to 5
  energy: z.number(), // 1 to 5
  sleepHours: z.number(),
  studyConfidence: z.number(), // 1 to 5
  tags: z.array(z.string()),
  journalEntry: z.string(),
  createdAt: z.number(),
});

export const InsightAnalysisSchema = z.object({
  id: z.string(),
  checkInId: z.string(),
  emotionalSummary: z.string(),
  primaryEmotion: z.string(),
  likelyTriggers: z.array(z.string()),
  thoughtPatterns: z.array(z.string()),
  burnoutSignals: z.array(z.string()),
  supportiveReflection: z.string(),
  recommendedMicroAction: z.string(),
  riskLevel: z.enum(['stable', 'strained', 'burnout-risk', 'high-distress']),
  crisisFlag: z.boolean(),
  crisisReason: z.string().optional(),
  createdAt: z.number(),
});

export const ChatMessageSchema = z.object({
  id: z.string(),
  role: z.enum(['user', 'assistant']),
  content: z.string(),
  timestamp: z.number(),
});

export const ChatSessionSchema = z.object({
  id: z.string(),
  title: z.string(),
  updatedAt: z.number(),
  messages: z.array(ChatMessageSchema),
});

export type UserProfile = z.infer<typeof UserProfileSchema>;
export type DailyCheckIn = z.infer<typeof DailyCheckInSchema>;
export type InsightAnalysis = z.infer<typeof InsightAnalysisSchema>;
export type ChatMessage = z.infer<typeof ChatMessageSchema>;
export type ChatSession = z.infer<typeof ChatSessionSchema>;
