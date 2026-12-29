import type {
  DeveloperSession
} from "../../generated/prisma/client.js";

function formatItems(value: unknown): string {
  if (!Array.isArray(value) || value.length === 0) {
    return "- None recorded";
  }

  return value
    .filter((item): item is string => typeof item === "string")
    .map(item => `- ${item}`)
    .join("\n") || "- None recorded";
}

export function buildSessionHandoff(
  session: DeveloperSession
): string {
  return [
    "# Developer Session Handoff",
    "",
    `Project: ${session.projectName ?? "Unnamed project"}`,
    `Last updated: ${session.updatedAt.toISOString()}`,
    "",
    "## Summary",
    session.summary,
    "",
    "## Completed Work",
    formatItems(session.completedWork),
    "",
    "## Pending Work",
    formatItems(session.pendingWork),
    "",
    "## Files Changed",
    formatItems(session.filesChanged),
    "",
    "## Errors",
    formatItems(session.errors),
    "",
    "## Verification",
    formatItems(session.verification),
    "",
    "## Next Steps",
    formatItems(session.nextSteps),
    "",
    "Note: This handoff contains recorded session information.",
    "Recheck current project state before executing changes."
  ].join("\n");
}