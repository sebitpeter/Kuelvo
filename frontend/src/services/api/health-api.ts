import { apiClient } from "./api-client";

export interface BackendHealth {
  success: boolean;
  service: string;
  status: string;
  version: string;
  environment: string;
  timestamp: string;
  uptime: number;
}

export interface DatabaseHealth {
  success: boolean;
  database: string;
  orm: string;
  status: string;
  latency: string;
  timestamp: string;
}

export const healthApi = {
  getBackendHealth() {
    return apiClient.get<BackendHealth>(
      "/health",
      { timeoutMs: 5000 }
    );
  },

  getDatabaseHealth() {
    return apiClient.get<DatabaseHealth>(
      "/database/health",
      { timeoutMs: 5000 }
    );
  }
};