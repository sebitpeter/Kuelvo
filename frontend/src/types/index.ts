export type AppMode = "campus" | "developer";

export type AppTab = "chat" | "workspace" | "memory";

export type MessageRole = "user" | "assistant";

export interface Citation {
  fileId: string;
  fileName: string;
  page?: number;
  section?: string;
}

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  mode: AppMode;
  createdAt: string;
  citations?: Citation[];
  suggestedTasks?: string[];
  memoryIds?: string[];
}

export interface MemoryItem {
  source?: "local" | "server";
  id: string;
  title: string;
  content: string;
  type: "fact" | "deadline" | "project" | "session";
  mode: AppMode;
  createdAt: string;
  dueDate?: string;
}

export interface Task {
  source?: "local" | "server";
  id: string;
  title: string;
  description?: string;
  status: "todo" | "in-progress" | "done";
  priority: "low" | "medium" | "high";
  mode: AppMode;
  dueDate?: string;
}

export interface WorkspaceFile {
  id: string;
  name: string;
  type: string;
  size: number;
  uploadedAt: string;
}

export interface ApprovalAction {
  id: string;
  title: string;
  description: string;
  actionType: "send-message" | "edit-board" | "apply-patch";
  payload: Record<string, unknown>;
  status: "pending" | "approved" | "cancelled" | "executed" | "failed";
  createdAt: string;
}


