import type { MemoryItem } from "@/types";
import type {
  ServerMemory,
  CreateMemoryInput
} from "./memory-api";

export function toMemoryItem(
  memory: ServerMemory
): MemoryItem {
  return {
    id: memory.id,
    title: memory.title,
    content: memory.content,
    type: memory.type,
    mode: memory.mode,
    createdAt: memory.createdAt,
    dueDate: memory.dueDate?.slice(0, 10),
    source: "server"
  };
}

export function toMemoryItems(
  memories: ServerMemory[]
): MemoryItem[] {
  return memories.map(toMemoryItem);
}

export function toMemoryInput(
  memory: MemoryItem
): CreateMemoryInput {
  return {
    title: memory.title,
    content: memory.content,
    type: memory.type,
    mode: memory.mode,
    dueDate:
      memory.type === "deadline" && memory.dueDate
        ? new Date(memory.dueDate).toISOString()
        : null
  };
}