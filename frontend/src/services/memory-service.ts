import type { AppMode, MemoryItem } from "@/types";

const stopWords = new Set([
  "the", "and", "for", "with", "this",
  "that", "what", "was", "were", "how",
  "can", "you", "your", "about", "please",
  "from", "have", "has", "help"
]);

function tokenize(text: string): string[] {
  return [
    ...new Set(
      text
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s]/gu, " ")
        .split(/\s+/)
        .filter(
          (word) =>
            word.length > 2 &&
            !stopWords.has(word)
        )
    )
  ];
}

export function isResumeRequest(prompt: string): boolean {
  return /\b(resume|continue|last session|last project|last time|left off|previous session)\b/i.test(prompt);
}

export function retrieveRelevantMemories(
  prompt: string,
  mode: AppMode,
  memories: MemoryItem[],
  limit = 5
): MemoryItem[] {
  const keywords = tokenize(prompt);
  const resume = isResumeRequest(prompt);

  return memories
    .filter((memory) => memory.mode === mode)
    .map((memory) => {
      const titleWords = tokenize(memory.title);
      const contentWords = tokenize(memory.content);

      let score = 0;

      for (const keyword of keywords) {
        if (titleWords.includes(keyword)) score += 4;
        if (contentWords.includes(keyword)) score += 2;
      }

      if (resume && mode === "developer") {
        if (memory.type === "session") score += 10;
        if (memory.type === "project") score += 5;
      }

      return { memory, score };
    })
    .filter((item) => item.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        Date.parse(b.memory.createdAt) -
        Date.parse(a.memory.createdAt)
    )
    .slice(0, limit)
    .map((item) => item.memory);
}

export function buildMemoryContext(
  memories: MemoryItem[]
): string {
  return memories
    .map((memory, index) => {
      return [
        `[Memory ${index + 1}]`,
        `Title: ${memory.title}`,
        `Type: ${memory.type}`,
        `Content: ${memory.content}`,
        memory.dueDate
          ? `Deadline: ${memory.dueDate}`
          : ""
      ].filter(Boolean).join("\n");
    })
    .join("\n\n");
}
