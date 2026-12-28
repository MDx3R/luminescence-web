import { buildApiUrl } from "./config";
import { ApiError, parseApiError } from "./errors";

export interface ApiRequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  headers?: Record<string, string>;
  signal?: AbortSignal;
}

function buildFetchInit(
  options: ApiRequestOptions,
  extraHeaders?: Record<string, string>
): RequestInit {
  const method = options.method ?? "GET";
  const headers = new Headers(options.headers);
  if (extraHeaders) {
    for (const [key, value] of Object.entries(extraHeaders)) {
      if (!headers.has(key)) {
        headers.set(key, value);
      }
    }
  }

  let body: BodyInit | undefined;
  if (options.body !== undefined) {
    if (
      options.body instanceof FormData ||
      options.body instanceof URLSearchParams ||
      typeof options.body === "string"
    ) {
      body = options.body;
    } else {
      if (!headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
      }
      body = JSON.stringify(options.body);
    }
  }

  return {
    method,
    headers,
    body,
    signal: options.signal,
  };
}

async function readErrorPayload(response: Response): Promise<unknown> {
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    try {
      return await response.json();
    } catch {
      return null;
    }
  }
  try {
    const text = await response.text();
    return text ? { detail: text } : null;
  } catch {
    return null;
  }
}

async function executeFetch(
  path: string,
  options: ApiRequestOptions,
  extraHeaders?: Record<string, string>
): Promise<Response> {
  const url = buildApiUrl(path);
  const response = await fetch(url, buildFetchInit(options, extraHeaders));
  if (!response.ok) {
    const payload = await readErrorPayload(response);
    throw parseApiError(response.status, payload);
  }
  return response;
}

/** Выполняет REST-запрос к luminescence API (No-Auth Demo Mode). */
export async function apiRequest<T = void>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const response = await executeFetch(path, options, {
    Accept: "application/json",
  });

  if (
    response.status === 204 ||
    response.headers.get("content-length") === "0"
  ) {
    // Эндпоинты с 204 No Content возвращают пустое тело; вызывающий код типизирует T = void.
    return undefined as T;
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    // Эндпоинты без JSON-тела возвращают пустой ответ; вызывающий код типизирует T = void.
    return undefined as T;
  }

  const data: unknown = await response.json();
  // Контракт конкретного DTO валидируется маппером вызывающего слайса.
  return data as T;
}

/** Выполняет SSE-запрос (`text/event-stream`) к эндпоинту стриминга luminescence API. */
export async function apiStream(
  path: string,
  options: ApiRequestOptions = {}
): Promise<Response> {
  const response = await executeFetch(path, options, {
    Accept: "text/event-stream",
  });
  if (!response.body) {
    throw new ApiError(
      500,
      "EMPTY_STREAM",
      "Сервер вернул пустой поток ответа"
    );
  }
  return response;
}
