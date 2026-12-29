export type ActionCategory = "read" | "plan" | "write" | "external";

export const ACTION_REGISTRY = {
  "read-file": "read",
  "search-memory": "read",
  "inspect-project": "read",
  "summarize-document": "read",
  "analyze-error": "read",
  "create-plan": "plan",
  "draft-message": "plan",
  "generate-checklist": "plan",
  "suggest-code": "plan",
  "send-message": "external",
  "send-email": "external",
  "publish-post": "external",
  "edit-board": "write",
  "apply-patch": "write",
  "delete-file": "write",
  "execute-command": "write",
  "modify-repository": "write"
} as const satisfies Record<string, ActionCategory>;

export type RegisteredAction = keyof typeof ACTION_REGISTRY;

export function classifyAction(
  action: string
): ActionCategory {
  if (
    Object.prototype.hasOwnProperty.call(
      ACTION_REGISTRY,
      action
    )
  ) {
    return ACTION_REGISTRY[action as RegisteredAction];
  }

  return "external";
}

export function requiresApproval(
  action: string
): boolean {
  const category = classifyAction(action);

  return category === "write" ||
    category === "external";
}

export function isRegisteredAction(
  action: string
): action is RegisteredAction {
  return Object.prototype.hasOwnProperty.call(
    ACTION_REGISTRY,
    action
  );
}
