import type {
  Approval,
  ActionType
} from "../../generated/prisma/client.js";

type FrontendActionType =
  "send-message" | "edit-board" | "apply-patch";

export function toDatabaseActionType(
  value: FrontendActionType
): ActionType {
  switch (value) {
    case "send-message":
      return "send_message";
    case "edit-board":
      return "edit_board";
    case "apply-patch":
      return "apply_patch";
  }
}

export function serializeApproval(approval: Approval) {
  return {
    ...approval,
    actionType: approval.actionType.replace(/_/g, "-")
  };
}