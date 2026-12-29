import { z } from "zod";

export const chatModeSchema = z.enum([
  "campus",
  "developer"
]);

export const createConversationSchema = z.object({
  title: z.string().trim().min(1).max(200),
  mode: chatModeSchema
}).strict();

export const updateConversationSchema = z.object({
  title: z.string().trim().min(1).max(200)
}).strict();

export const conversationQuerySchema = z.object({
  mode: chatModeSchema.optional()
}).strict();

export const createMessageSchema = z.object({
  content: z.string().trim().min(1).max(30000)
}).strict();

export const messageQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(50)
}).strict();