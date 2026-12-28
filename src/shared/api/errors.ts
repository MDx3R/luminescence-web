/** Структурированная ошибка HTTP-вызова к бэкенду Luminary. */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly detail: unknown;

  constructor(status: number, code: string, message: string, detail?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.detail = detail;
  }
}

const KNOWN_ERROR_MESSAGES: Readonly<Record<string, string>> = {
  InvalidUsernameOrPasswordError: "Неверный логин или пароль",
  UsernameAlreadyTakenError: "Пользователь с таким адресом уже зарегистрирован",
  NotFoundError: "Запрашиваемый ресурс не найден",
  OptimisticLockError: "Данные изменились, попробуйте повторить действие",
  DuplicateEntryError: "Такая запись уже существует",
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Разбирает форматы ошибок FastAPI / ErrorHandlingMiddleware в Luminary:
 * - `{ error: string, detail: string }`
 * - `{ detail: { error: string, message?: string } }`
 * - `{ detail: string }`
 * - FastAPI 422 `{ detail: Array<{ msg: string }> }`
 */
export function parseApiError(status: number, payload: unknown): ApiError {
  if (isRecord(payload)) {
    if (typeof payload.error === "string") {
      const code = payload.error;
      const rawDetail =
        typeof payload.detail === "string"
          ? payload.detail
          : typeof payload.message === "string"
            ? payload.message
            : "";
      const message =
        KNOWN_ERROR_MESSAGES[code] ??
        (rawDetail || `Ошибка запроса (${status})`);
      return new ApiError(status, code, message, payload);
    }

    if (isRecord(payload.detail)) {
      const code =
        typeof payload.detail.error === "string"
          ? payload.detail.error
          : `HTTP_${status}`;
      const rawMessage =
        typeof payload.detail.message === "string"
          ? payload.detail.message
          : "";
      const message =
        KNOWN_ERROR_MESSAGES[code] ??
        (rawMessage || `Ошибка запроса (${status})`);
      return new ApiError(status, code, message, payload.detail);
    }

    if (typeof payload.detail === "string") {
      if (status === 401) {
        return new ApiError(
          status,
          "UNAUTHORIZED",
          "Требуется вход в аккаунт",
          payload.detail
        );
      }
      return new ApiError(status, `HTTP_${status}`, payload.detail, payload);
    }

    if (Array.isArray(payload.detail) && payload.detail.length > 0) {
      const first = payload.detail[0];
      const msg =
        isRecord(first) && typeof first.msg === "string"
          ? first.msg
          : "Проверьте корректность введённых данных";
      return new ApiError(status, "VALIDATION_ERROR", msg, payload.detail);
    }
  }

  return new ApiError(
    status,
    `HTTP_${status}`,
    status === 401 ? "Требуется вход в аккаунт" : `Ошибка сервера (${status})`,
    payload
  );
}
