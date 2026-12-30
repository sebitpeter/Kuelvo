import { z } from "zod";
import { taskModeSchema } from "./task.validation.js";

export const createChecklistSchema = z.object({
  messageId: z.string().trim().min(1).max(100),

  mode: taskModeSchema,

  tasks: z.array(
    z.string().trim().min(1).max(200)
  ).min(1).max(50)

}).strict();

export type CreateChecklistInput =
  z.infer<typeof createChecklistSchema>;