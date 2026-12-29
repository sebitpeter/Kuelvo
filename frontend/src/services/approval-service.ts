import { validateApprovalPayload } from "@/services/approval-validation";
import type { ApprovalAction } from "@/types";
import { generateId } from "@/lib/generate-id";
import { requiresApproval } from "@/services/action-policy";

export function createApproval(
  title: string,
  description: string,
  actionType: ApprovalAction["actionType"],
  payload: Record<string, unknown>
): ApprovalAction {
  if (!requiresApproval(actionType)) {
    throw new Error("This action does not require approval.");
  }

  return {
    id: generateId(),
    title,
    description,
    actionType,
    payload: JSON.parse(JSON.stringify(payload)),
    status: "pending",
    createdAt: new Date().toISOString()
  };
}

export function approveAction(
  action: ApprovalAction
): ApprovalAction {
  if (action.status !== "pending") {
    throw new Error("Only pending actions can be approved.");
  }

  const validation = validateApprovalPayload(action);

  if (!validation.valid) {
    throw new Error(validation.errors.join("; "));
  }

  return {
    ...action,
    status: "approved"
  };
}

export function cancelAction(
  action: ApprovalAction
): ApprovalAction {
  if (
    action.status !== "pending" &&
    action.status !== "approved"
  ) {
    throw new Error("This action cannot be cancelled.");
  }

  return {
    ...action,
    status: "cancelled"
  };
}

export function editAction(
  action: ApprovalAction,
  payload: Record<string, unknown>
): ApprovalAction {
  if (
    action.status !== "pending" &&
    action.status !== "approved"
  ) {
    throw new Error("This action cannot be edited.");
  }

  return {
    ...action,
    payload: JSON.parse(JSON.stringify(payload)),
    status: "pending"
  };
}

