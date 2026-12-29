import { z } from "zod";

const textItem = z.string().trim().min(1).max(5000);

const itemList = z.array(textItem).max(100);

export const createSessionSchema = z.object({
  projectName: z.string().trim().min(1).max(200),
  summary: z.string().trim().min(1).max(20000),
  completedWork: itemList.default([]),
  pendingWork: itemList.default([]),
  filesChanged: itemList.default([]),
  errors: itemList.default([]),
  verification: itemList.default([]),
  nextSteps: itemList.default([])
}).strict();

export const updateSessionSchema = z.object({
  projectName: z.string().trim().min(1).max(200).optional(),
  summary: z.string().trim().min(1).max(20000).optional(),
  completedWork: itemList.optional(),
  pendingWork: itemList.optional(),
  filesChanged: itemList.optional(),
  errors: itemList.optional(),
  verification: itemList.optional(),
  nextSteps: itemList.optional()
}).strict().refine(
  data => Object.keys(data).length > 0,
  { message: "At least one field must be provided." }
);

export const sessionQuerySchema = z.object({
  projectName: z.string().trim().min(1).max(200).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20)
}).strict();

export const latestSessionQuerySchema = z.object({
  projectName: z.string().trim().min(1).max(200).optional()
}).strict();

export type CreateSessionInput = z.infer<
  typeof createSessionSchema
>;

export type UpdateSessionInput = z.infer<
  typeof updateSessionSchema
>;