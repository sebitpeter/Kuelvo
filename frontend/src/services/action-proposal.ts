import type {
  AppMode,
  ApprovalAction
} from "@/types";

import {
  createApproval
} from "@/services/approval-service";

export function proposeAction(
  prompt: string,
  mode: AppMode
): ApprovalAction | null {

  const text = prompt.trim();

  if (
    /^(send|publish|post|email|forward)\b/i.test(text)
  ) {
    return createApproval(
      "External message request",
      "Review and complete the message details before approving.",
      "send-message",
      {
        mode,
        recipient: "",
        channel: "",
        message: "",
        originalRequest: text
      }
    );
  }

  if (
    /^(apply|modify|patch|update)\b/i.test(text) &&
    /\b(code|repository|repo|files|patch)\b/i.test(text) &&
    mode === "developer"
  ) {
    return createApproval(
      "Proposed repository changes",
      "Review the affected files and exact changes.",
      "apply-patch",
      {
        repository: "",
        branch: "",
        files: [],
        diff: "",
        originalRequest: text
      }
    );
  }

  if (
    /^(edit|modify|update)\b/i.test(text) &&
    /\b(board|workspace)\b/i.test(text)
  ) {
    return createApproval(
      "Workspace modification",
      "Review the proposed workspace changes.",
      "edit-board",
      {
        mode,
        boardId: "",
        changes: [],
        originalRequest: text
      }
    );
  }

  return null;
}
