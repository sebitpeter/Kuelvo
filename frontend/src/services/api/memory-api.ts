import { apiClient } from "./api-client";
import type { ApiResponse } from "./api-client";

export type MemoryMode = "campus" | "developer";

export type MemoryType =
  | "fact"
  | "deadline"
  | "project"
  | "session";

export interface ServerMemory {
  id: string;
  userId: string;
  title: string;
  content: string;
  type: MemoryType;
  mode: MemoryMode;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateMemoryInput {
  title: string;
  content: string;
  type: MemoryType;
  mode: MemoryMode;
  dueDate?: string | null;
}

export type UpdateMemoryInput =
  Partial<CreateMemoryInput>;

export interface MemoryFilters {
  mode?: MemoryMode;
  type?: MemoryType;
  search?: string;
}

export const memoryApi = {

  async list(filters: MemoryFilters = {}) {
    const params = new URLSearchParams();

    if (filters.mode) {
      params.set("mode", filters.mode);
    }

    if (filters.type) {
      params.set("type", filters.type);
    }

    if (filters.search) {
      params.set("search", filters.search);
    }

    const query = params.toString();

    const response =
      await apiClient.get<ApiResponse<ServerMemory[]>>(
        `/memories${query ? `?${query}` : ""}`
      );

    return response.data;
  },

  async get(id: string) {
    const response =
      await apiClient.get<ApiResponse<ServerMemory>>(
        `/memories/${encodeURIComponent(id)}`
      );

    return response.data;
  },

  async create(input: CreateMemoryInput) {
    const response =
      await apiClient.post<ApiResponse<ServerMemory>>(
        "/memories",
        input
      );

    return response.data;
  },

  async update(
    id: string,
    input: UpdateMemoryInput
  ) {
    const response =
      await apiClient.patch<ApiResponse<ServerMemory>>(
        `/memories/${encodeURIComponent(id)}`,
        input
      );

    return response.data;
  },

  async remove(id: string) {
    return apiClient.delete<{
      success: boolean;
      message: string;
    }>(
      `/memories/${encodeURIComponent(id)}`
    );
  }
};