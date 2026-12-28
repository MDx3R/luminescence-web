const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Конфигурация подключения к бэкенду luminescence API.
 * Когда NEXT_PUBLIC_API_URL не задан, приложение работает поверх локальных
 * мок-фикстур (respond), сохраняя работоспособность Storybook/Playwright VRT.
 */
export function getApiBaseUrl(): string | null {
  const raw = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (!raw) return null;
  // Нормализуем и http://localhost:8000, и http://localhost:8000/api/v1 к единому хосту.
  return raw.replace(/\/+$/, "").replace(/\/api\/v1$/i, "");
}

/** Признак активного режима реального REST/SSE API. */
export function isApiEnabled(): boolean {
  return getApiBaseUrl() !== null;
}

/** Проверяет, что строка является валидным UUID (FastAPI отклоняет не-UUID с 422). */
export function isUuid(value: string | null | undefined): value is string {
  return typeof value === "string" && UUID_RE.test(value);
}

/** Собирает абсолютный URL эндпоинта из относительного пути (`/api/v1/...`). */
export function buildApiUrl(path: string): string {
  const base = getApiBaseUrl();
  if (base === null) {
    throw new Error("NEXT_PUBLIC_API_URL не задан для сетевого запроса");
  }
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${base}${normalizedPath}`;
}
