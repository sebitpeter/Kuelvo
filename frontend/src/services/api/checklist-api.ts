import { apiClient } from "./api-client";
import type { ApiResponse } from "./api-client";
import type { AppMode } from "@/types";

export interface CreateChecklistInput {
  messageId: string;
  mode: AppMode;
  tasks: string[];
}

export interface ChecklistImportResult {
  importId: string;
  alreadyImported: boolean;
  count: number;
}

export const checklistApi = {
  async save(input: CreateChecklistInput) {
    const response = await apiClient.post<
      ApiResponse<ChecklistImportResult>
    >("/tasks/checklist", input);

    return response.data;
  }
};