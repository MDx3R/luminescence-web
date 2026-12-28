export interface AuthTokenPair {
  userId: string;
  accessToken: string;
  refreshToken: string;
}

const STORAGE_KEY = "luminary.auth.tokens";

let memoryTokens: AuthTokenPair | null = null;
const listeners = new Set<(tokens: AuthTokenPair | null) => void>();

function isBrowser(): boolean {
  return (
    typeof window !== "undefined" && typeof window.localStorage !== "undefined"
  );
}

function isAuthTokenPair(value: unknown): value is AuthTokenPair {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  // После проверки на не-null объект без массива сужаем тип для чтения строковых полей.
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.userId === "string" &&
    typeof candidate.accessToken === "string" &&
    typeof candidate.refreshToken === "string"
  );
}

/** Читает текущую пару токенов (из памяти или localStorage в браузере). */
export function getAuthTokens(): AuthTokenPair | null {
  if (memoryTokens) return memoryTokens;
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isAuthTokenPair(parsed)) {
      window.localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    memoryTokens = parsed;
    return parsed;
  } catch {
    return null;
  }
}

export function getAccessToken(): string | null {
  return getAuthTokens()?.accessToken ?? null;
}

export function getRefreshToken(): string | null {
  return getAuthTokens()?.refreshToken ?? null;
}

/** Признак наличия сохранённой пары токенов (access или refresh) в текущей сессии. */
export function hasSessionToken(): boolean {
  return Boolean(getAccessToken() || getRefreshToken());
}

/** Сохраняет пару OAuth2-токенов Luminary и уведомляет подписчиков. */
export function setAuthTokens(tokens: AuthTokenPair): void {
  memoryTokens = tokens;
  if (isBrowser()) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tokens));
    } catch {
      // В приватном режиме браузера оставляем токены только в памяти.
    }
  }
  for (const listener of listeners) {
    listener(tokens);
  }
}

/** Очищает сохранённую сессию (выход или невалидный refresh_token). */
export function clearAuthTokens(): void {
  memoryTokens = null;
  if (isBrowser()) {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Игнорируем недоступность localStorage.
    }
  }
  for (const listener of listeners) {
    listener(null);
  }
}

/** Подписка на изменение состояния токенов (например, сброс кэша при 401). */
export function subscribeAuthTokens(
  listener: (tokens: AuthTokenPair | null) => void
): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
