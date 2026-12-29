import { z } from "zod";

export const actionTypeSchema = z.enum([
  "send-message",
  "edit-board",
  "apply-patch"
]);

export const approvalStatusSchema = z.enum([
  "pending",
  "approved",
  "cancelled",
  "executed",
  "failed"
]);

export const approvalModeSchema = z.enum([
  "campus",
  "developer"
]);

export const createApprovalSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().min(1).max(10000),
  actionType: actionTypeSchema,
  mode: approvalModeSchema,
  payload: z.record(z.string(), z.json())
}).strict();

export const editApprovalSchema = z.object({
  payload: z.record(z.string(), z.json()),
  expectedUpdatedAt: z.string().datetime({ offset: true })
}).strict();

export const approvalDecisionSchema = z.object({
  expectedUpdatedAt: z.string().datetime({ offset: true })
}).strict();

export const approvalQuerySchema = z.object({
  mode: approvalModeSchema.optional(),
  status: approvalStatusSchema.optional()
}).strict();

const nonEmpty = z.string().trim().min(1);

const sendMessagePayload = z.object({
  recipient: nonEmpty.max(500),
  channel: nonEmpty.max(100),
  message: nonEmpty.max(30000),
  originalRequest: z.string().optional(),
  mode: approvalModeSchema.optional()
}).strict();

const applyPatchPayload = z.object({
  repository: nonEmpty.max(500),
  branch: nonEmpty.max(200),
  files: z.array(nonEmpty).min(1).max(100),
  diff: nonEmpty.max(100000),
  originalRequest: z.string().optional(),
  mode: approvalModeSchema.optional()
}).strict();

const editBoardPayload = z.object({
  boardId: nonEmpty,
  changes: z.array(z.object({
    taskId: nonEmpty,
    operation: z.enum(["update", "delete"]),
    values: z.object({
      title: nonEmpty.max(200).optional(),
      description: z.string().max(10000).nullable().optional(),
      status: z.enum(["todo", "in-progress", "done"]).optional(),
      priority: z.enum(["low", "medium", "high"]).optional(),
      dueDate: z.string().datetime({ offset: true }).nullable().optional()
    }).strict().optional()
  }).strict().refine(
    change => change.operation === "delete"
      ? change.values === undefined
      : !!change.values && Object.keys(change.values).length > 0,
    { message: "Invalid board change values." }
  )).min(1).max(100),
  originalRequest: z.string().optional(),
  mode: approvalModeSchema.optional()
}).strict();

export function validateActionPayload(
  actionType: string,
  payload: unknown
) {
  switch (actionType) {
    case "send_message":
      return sendMessagePayload.safeParse(payload);

    case "apply_patch":
      return applyPatchPayload.safeParse(payload);

    case "edit_board":
      return editBoardPayload.safeParse(payload);

    default:
      throw new Error("Unsupported action type.");
  }
}