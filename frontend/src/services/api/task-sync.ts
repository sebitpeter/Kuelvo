import { useAppStore } from "@/store/app-store";
import { taskApi } from "./task-api";
import { toTask, toTasks } from "./task-mapper";

import type {
  CreateTaskInput,
  UpdateTaskInput
} from "./task-api";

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

export const taskSync = {
  refresh() {
    return enqueue(async () => {
      const serverTasks = await taskApi.list();
      const tasks = toTasks(serverTasks);

      useAppStore.getState().mergeServerTasks(tasks);

      return tasks;
    });
  },

  create(input: CreateTaskInput) {
    return enqueue(async () => {
      const serverTask = await taskApi.create(input);
      const task = toTask(serverTask);

      useAppStore.getState().addTask(task);

      return task;
    });
  },

  update(id: string, input: UpdateTaskInput) {
    return enqueue(async () => {
      const serverTask = await taskApi.update(id, input);
      const task = toTask(serverTask);

      useAppStore.getState().updateTask(id, task);

      return task;
    });
  },

  remove(id: string) {
    return enqueue(async () => {
      await taskApi.remove(id);

      useAppStore.getState().deleteTask(id);
    });
  }
};