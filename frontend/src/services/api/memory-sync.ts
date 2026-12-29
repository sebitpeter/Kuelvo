import { useAppStore } from "@/store/app-store";
import { memoryApi } from "./memory-api";
import {
  toMemoryItem,
  toMemoryItems,
  toMemoryInput
} from "./memory-mapper";
import type { MemoryItem } from "@/types";
import type {
  CreateMemoryInput,
  UpdateMemoryInput
} from "./memory-api";

let queue: Promise<unknown> = Promise.resolve();

function enqueue<T>(
  operation: () => Promise<T>
): Promise<T> {
  const result = queue.then(operation);

  queue = result.then(
    () => undefined,
    () => undefined
  );

  return result;
}

export const memorySync = {
  refresh() {
    return enqueue(async () => {
      const records = await memoryApi.list();

      const memories = toMemoryItems(records);

      useAppStore
        .getState()
        .mergeServerMemories(memories);

      return memories;
    });
  },

  create(input: CreateMemoryInput) {
    return enqueue(async () => {
      const record = await memoryApi.create(input);

      const memory = toMemoryItem(record);

      useAppStore.getState().addMemory(memory);

      return memory;
    });
  },

  update(
    id: string,
    input: UpdateMemoryInput
  ) {
    return enqueue(async () => {
      const record = await memoryApi.update(
        id,
        input
      );

      const memory = toMemoryItem(record);

      useAppStore
        .getState()
        .updateMemory(id, memory);

      return memory;
    });
  },

  remove(id: string) {
    return enqueue(async () => {
      await memoryApi.remove(id);

      useAppStore.getState().deleteMemory(id);
    });
  },

  migrateLocal(memory: MemoryItem) {
    return enqueue(async () => {
      const current = useAppStore
        .getState()
        .memories.find(
          (item) => item.id === memory.id
        );

      if (!current || current.source === "server") {
        throw new Error(
          "This memory is no longer available for migration."
        );
      }

      if (current.type === "session") {
        throw new Error(
          "Session migration is handled separately."
        );
      }

      const record = await memoryApi.create(
        toMemoryInput(current)
      );

      const saved = toMemoryItem(record);

      // Retain the original local record for now.
      // Its ID may be referenced by existing messages.

      useAppStore.getState().addMemory(saved);

      return saved;
    });
  }
};