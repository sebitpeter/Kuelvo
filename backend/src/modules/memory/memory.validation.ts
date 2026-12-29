import { z } from "zod";

export const modeSchema = z.enum([
  "campus",
  "developer"
]);

export const memoryTypeSchema = z.enum([
  "fact",
  "deadline",
  "project",
  "session"
]);

const dueDateSchema = z.string()
  .datetime({ offset: true })
  .nullable()
  .optional();

export const createMemorySchema = z.object({
  title: z.string().trim().min(1).max(200),
  content: z.string().trim().min(1).max(20000),
  type: memoryTypeSchema,
  mode: modeSchema,
  dueDate: dueDateSchema
}).strict();

export const updateMemorySchema =
  createMemorySchema.partial().refine(
    (data) => Object.keys(data).length > 0,
    {
      message: "At least one field must be provided."
    }
  );

export const memoryQuerySchema = z.object({
  mode: modeSchema.optional(),
  type: memoryTypeSchema.optional(),
  search: z.string().trim().max(200).optional()
}).strict();