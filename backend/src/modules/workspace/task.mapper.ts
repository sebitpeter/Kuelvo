import type {
  Task
} from "../../generated/prisma/client.js";

type FrontendTaskStatus =
  "todo" | "in-progress" | "done";

type DatabaseTaskStatus =
  "todo" | "in_progress" | "done";

export function toDatabaseStatus(
  status: FrontendTaskStatus
): DatabaseTaskStatus {
  return status === "in-progress"
    ? "in_progress"
    : status;
}

export function toFrontendStatus(
  status: DatabaseTaskStatus
): FrontendTaskStatus {
  return status === "in_progress"
    ? "in-progress"
    : status;
}

export function serializeTask(task: Task) {
  return {
    ...task,
    status: toFrontendStatus(task.status)
  };
}