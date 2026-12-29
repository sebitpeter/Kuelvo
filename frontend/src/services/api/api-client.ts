const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  "http://127.0.0.1:4000/api/v1"
).replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: unknown
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  count?: number;
}

interface RequestOptions extends RequestInit {
  timeoutMs?: number;
}

async function request<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const {
    timeoutMs = 15000,
    signal,
    ...requestOptions
  } = options;

  const timeoutSignal = AbortSignal.timeout(timeoutMs);

  const combinedSignal = signal
    ? AbortSignal.any([signal, timeoutSignal])
    : timeoutSignal;

  const path = endpoint.startsWith("/")
    ? endpoint
    : `/${endpoint}`;

  const headers = new Headers(requestOptions.headers);

  headers.set("Accept", "application/json");

  if (
    requestOptions.body &&
    !(requestOptions.body instanceof FormData)
  ) {
    headers.set("Content-Type", "application/json");
  }

  try {
    const response = await fetch(
      `${API_BASE_URL}${path}`,
      {
        ...requestOptions,
        headers,
        signal: combinedSignal,
        cache: "no-store"
      }
    );

    const contentType =
      response.headers.get("content-type") || "";

    const result = contentType.includes("application/json")
      ? await response.json()
      : await response.text();

    if (!response.ok || result?.success === false) {
      throw new ApiError(
        response.status,
        result?.error ||
          result?.message ||
          `Request failed with status ${response.status}`,
        result
      );
    }

    return result as T;

  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    if (combinedSignal.aborted) {
      throw new ApiError(
        0,
        timeoutSignal.aborted
          ? "The server took too long to respond."
          : "The request was cancelled."
      );
    }

    throw new ApiError(
      0,
      "Unable to connect to the Kuelvo server.",
      error
    );
  }
}

export const apiClient = {
  get<T>(endpoint: string, options?: RequestOptions) {
    return request<T>(endpoint, {
      ...options,
      method: "GET"
    });
  },

  post<T>(
    endpoint: string,
    body?: unknown,
    options?: RequestOptions
  ) {
    return request<T>(endpoint, {
      ...options,
      method: "POST",
      body: body === undefined
        ? undefined
        : JSON.stringify(body)
    });
  },

  patch<T>(
    endpoint: string,
    body: unknown,
    options?: RequestOptions
  ) {
    return request<T>(endpoint, {
      ...options,
      method: "PATCH",
      body: JSON.stringify(body)
    });
  },

  put<T>(
    endpoint: string,
    body: unknown,
    options?: RequestOptions
  ) {
    return request<T>(endpoint, {
      ...options,
      method: "PUT",
      body: JSON.stringify(body)
    });
  },

  delete<T>(
    endpoint: string,
    options?: RequestOptions
  ) {
    return request<T>(endpoint, {
      ...options,
      method: "DELETE"
    });
  }
};