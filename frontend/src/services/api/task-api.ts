import { apiClient } from "./api-client";
import type { ApiResponse } from "./api-client";

export type TaskMode = "campus" | "developer";

export type TaskStatus =
  | "todo"
  | "in-progress"
  | "done";

export type TaskPriority =
  | "low"
  | "medium"
  | "high";

export interface ServerTask {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  mode: TaskMode;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskInput {
  title: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  mode: TaskMode;
  dueDate?: string | null;
}

export type UpdateTaskInput =
  Partial<CreateTaskInput>;

export interface TaskFilters {
  mode?: TaskMode;
  status?: TaskStatus;
  priority?: TaskPriority;
  search?: string;
}

export const taskApi = {
  async list(filters: TaskFilters = {}) {
    const params = new URLSearchParams();

    if (filters.mode) {
      params.set("mode", filters.mode);
    }

    if (filters.status) {
      params.set("status", filters.status);
    }

    if (filters.priority) {
      params.set("priority", filters.priority);
    }

    if (filters.search) {
      params.set("search", filters.search);
    }

    const query = params.toString();

    const response =
      await apiClient.get<ApiResponse<ServerTask[]>>(
        `/tasks${query ? `?${query}` : ""}`
      );

    return response.data;
  },

  async get(id: string) {
    const response =
      await apiClient.get<ApiResponse<ServerTask>>(
        `/tasks/${encodeURIComponent(id)}`
      );

    return response.data;
  },

  async create(input: CreateTaskInput) {
    const response =
      await apiClient.post<ApiResponse<ServerTask>>(
        "/tasks",
        input
      );

    return response.data;
  },

  async update(
    id: string,
    input: UpdateTaskInput
  ) {
    const response =
      await apiClient.patch<ApiResponse<ServerTask>>(
        `/tasks/${encodeURIComponent(id)}`,
        input
      );

    return response.data;
  },

  async remove(id: string) {
    return apiClient.delete<{
      success: boolean;
      message: string;
    }>(
      `/tasks/${encodeURIComponent(id)}`
    );
  }
};