import type { MemoryItem } from "@/types";
import type { AIResponse } from "@/services/ai-service";
import { generateId } from "@/lib/generate-id";
import { isResumeRequest } from "@/services/memory-service";

export const SESSION_MEMORY_ID = "developer-last-session";

function truncate(text: string, limit: number): string {
  const value = text.trim();

  return value.length > limit
    ? value.slice(0, limit) + "..."
    : value;
}

export function createSessionMemory(
  prompt: string,
  response: AIResponse
): MemoryItem | null {
  if (isResumeRequest(prompt)) {
    return null;
  }

  const nextSteps = response.suggestedTasks ?? [];

  const content = [
    "LAST USER REQUEST",
    truncate(prompt, 1000),
    "",
    "KUELVO RESPONSE",
    truncate(response.content, 1500),
    "",
    "PROPOSED NEXT STEPS",
    ...(
      nextSteps.length > 0
        ? nextSteps.map(
            (task, index) => `${index + 1}. ${task}`
          )
        : ["Review the response and confirm progress."]
    ),
    "",
    "STATUS",
    "Implementation and verification are not yet confirmed."
  ].join("\n");

  return {
    id: SESSION_MEMORY_ID,
    title: "Last Developer Session",
    content,
    type: "session",
    mode: "developer",
    createdAt: new Date().toISOString()
  };
}

export function createSessionSnapshot(
  session: MemoryItem
): MemoryItem {
  return {
    ...session,
    id: generateId(),
    title: "Saved Developer Session",
    createdAt: new Date().toISOString()
  };
}
