import { buildApiUrl } from "./config";
import { ApiError, parseApiError } from "./errors";
import {
  clearAuthTokens,
  getAccessToken,
  getRefreshToken,
  setAuthTokens,
  type AuthTokenPair,
} from "./token-storage";

/** Стандартный ответ Luminary при создании сущности (`IDResponse`). */
export interface LuminaryIdResponse {
  id: string;
}

/** Ответ `POST /auth/login` и `POST /auth/refresh` (`AuthTokensResponse`). */
export interface LuminaryAuthTokensDto {
  user_id: string;
  access_token: string;
  refresh_token: string;
}

export type AuthHeaderMode = "access" | "refresh" | "none";

export interface ApiRequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  /**
   * Режим заголовка Authorization:
   * - `access` (по умолч.) — Bearer access_token + автообновление при 401;
   * - `refresh` — Bearer refresh_token (требуется для `POST /auth/logout` в Luminary);
   * - `none` — без заголовка (обязательно для `/auth/login`, `/auth/refresh`, `/users/register`,
   *   где Luminary проверяет `require_unauthenticated`).
   */
  auth?: AuthHeaderMode;
  headers?: Record<string, string>;
  signal?: AbortSignal;
}

let inFlightRefresh: Promise<AuthTokenPair | null> | null = null;

function isAuthTokensDto(value: unknown): value is LuminaryAuthTokensDto {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  // После проверки на не-null объект без массива безопасно читаем строковые поля DTO.
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.user_id === "string" &&
    typeof candidate.access_token === "string" &&
    typeof candidate.refresh_token === "string"
  );
}

/**
 * Однопоточное обновление access_token через `POST /auth/refresh` (form-urlencoded).
 * Параллельные запросы, получившие 401, ждут один и тот же промис обновления.
 */
async function refreshAccessToken(): Promise<AuthTokenPair | null> {
  if (inFlightRefresh) return inFlightRefresh;

  const currentRefresh = getRefreshToken();
  if (!currentRefresh) {
    clearAuthTokens();
    return null;
  }

  inFlightRefresh = (async () => {
    try {
      const form = new URLSearchParams();
      form.set("refresh_token", currentRefresh);
      form.set("grant_type", "refresh_token");

      const response = await fetch(buildApiUrl("/auth/refresh"), {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: form,
      });

      if (!response.ok) {
        clearAuthTokens();
        return null;
      }

      const payload: unknown = await response.json();
      if (!isAuthTokensDto(payload)) {
        clearAuthTokens();
        return null;
      }

      const nextPair: AuthTokenPair = {
        userId: payload.user_id,
        accessToken: payload.access_token,
        refreshToken: payload.refresh_token,
      };
      setAuthTokens(nextPair);
      return nextPair;
    } catch {
      clearAuthTokens();
      return null;
    } finally {
      inFlightRefresh = null;
    }
  })();

  return inFlightRefresh;
}

function buildFetchInit(
  options: ApiRequestOptions,
  extraHeaders?: Record<string, string>
): RequestInit {
  const method = options.method ?? "GET";
  const authMode = options.auth ?? "access";
  const headers = new Headers(options.headers);
  if (extraHeaders) {
    for (const [key, value] of Object.entries(extraHeaders)) {
      if (!headers.has(key)) {
        headers.set(key, value);
      }
    }
  }

  if (authMode === "access") {
    const token = getAccessToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  } else if (authMode === "refresh") {
    const token = getRefreshToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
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

async function fetchWithRefresh(
  path: string,
  options: ApiRequestOptions,
  extraHeaders?: Record<string, string>
): Promise<Response> {
  const url = buildApiUrl(path);
  const authMode = options.auth ?? "access";

  let response = await fetch(url, buildFetchInit(options, extraHeaders));

  if (response.status === 401 && authMode === "access" && getRefreshToken()) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      response = await fetch(url, buildFetchInit(options, extraHeaders));
    }
  }

  if (!response.ok) {
    const payload = await readErrorPayload(response);
    throw parseApiError(response.status, payload);
  }

  return response;
}

/** Выполняет JSON-запрос к REST API Luminary с автоматическим refresh при 401. */
export async function apiRequest<T = void>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const response = await fetchWithRefresh(path, options, {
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

/** Выполняет SSE-запрос (`text/event-stream`) к эндпоинту стриминга Luminary. */
export async function apiStream(
  path: string,
  options: ApiRequestOptions = {}
): Promise<Response> {
  const response = await fetchWithRefresh(path, options, {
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
