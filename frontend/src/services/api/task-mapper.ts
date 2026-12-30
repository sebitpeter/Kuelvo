import type { Task } from "@/types";

import type {
  ServerTask,
  CreateTaskInput
} from "./task-api";

export function toTask(
  task: ServerTask
): Task {
  return {
    id: task.id,
    source: "server",
    title: task.title,
    description: task.description ?? undefined,
    status: task.status,
    priority: task.priority,
    mode: task.mode,
    dueDate: task.dueDate?.slice(0, 10)
  };
}

export function toTasks(
  tasks: ServerTask[]
): Task[] {
  return tasks.map(toTask);
}

export function toTaskInput(
  task: Task
): CreateTaskInput {
  return {
    title: task.title,
    description: task.description ?? null,
    status: task.status,
    priority: task.priority,
    mode: task.mode,
    dueDate: task.dueDate
      ? new Date(task.dueDate).toISOString()
      : null
  };
}