import { z } from "zod";
import type { ApprovalAction } from "@/types";

const requiredText = z.string().trim().min(1, "Required");

const schemas = {
  "send-message": z.object({
    recipient: requiredText,
    channel: requiredText,
    message: requiredText
  }),

  "apply-patch": z.object({
    repository: requiredText,
    branch: requiredText,
    files: z.array(requiredText).min(1),
    diff: requiredText
  }),

  "edit-board": z.object({
    boardId: requiredText,
    changes: z.array(
      z.object({
        taskId: requiredText,
        operation: z.enum(["update", "delete"]),
        values: z.record(z.string(), z.unknown()).optional()
      })
    ).min(1)
  })
};

export function validateApprovalPayload(
  action: ApprovalAction
): {
  valid: boolean;
  errors: string[];
} {
  const schema = schemas[action.actionType];

  if (!schema) {
    return {
      valid: false,
      errors: ["Unsupported action type."]
    };
  }

  const result = schema.safeParse(action.payload);

  if (result.success) {
    return {
      valid: true,
      errors: []
    };
  }

  return {
    valid: false,
    errors: result.error.issues.map(
      (issue) =>
        `${issue.path.join(".")}: ${issue.message}`
    )
  };
}
