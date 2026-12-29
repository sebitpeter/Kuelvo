import { z } from "zod";

export const taskModeSchema = z.enum([
  "campus",
  "developer"
]);

export const taskStatusSchema = z.enum([
  "todo",
  "in-progress",
  "done"
]);

export const taskPrioritySchema = z.enum([
  "low",
  "medium",
  "high"
]);

export const createTaskSchema = z.object({
  title: z.string().trim().min(1).max(200),

  description: z.string()
    .trim()
    .max(10000)
    .nullable()
    .optional(),

  status: taskStatusSchema.optional(),

  priority: taskPrioritySchema.optional(),

  mode: taskModeSchema,

  dueDate: z.string()
    .datetime({ offset: true })
    .nullable()
    .optional()
}).strict();

export const updateTaskSchema =
  createTaskSchema.partial().refine(
    (data) => Object.keys(data).length > 0,
    {
      message: "At least one field must be provided."
    }
  );

export const taskQuerySchema = z.object({
  mode: taskModeSchema.optional(),
  status: taskStatusSchema.optional(),
  priority: taskPrioritySchema.optional(),
  search: z.string().trim().max(200).optional()
}).strict();