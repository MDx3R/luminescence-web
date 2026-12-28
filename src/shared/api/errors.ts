/** Структурированная ошибка HTTP-вызова к бэкенду luminescence API. */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly field: string | null;
  readonly detail: unknown;

  constructor(
    status: number,
    code: string,
    message: string,
    detail?: unknown,
    field: string | null = null
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.field = field;
    this.detail = detail;
  }
}

const KNOWN_ERROR_MESSAGES: Readonly<Record<string, string>> = {
  NOT_FOUND: "Запрашиваемый ресурс не найден",
  FORBIDDEN: "Недостаточно прав для выполнения действия",
  CONFLICT: "Конфликт данных — запись уже существует или была изменена",
  VALIDATION_ERROR: "Проверьте корректность введённых данных",
  BAD_REQUEST: "Некорректный запрос",
  SERVICE_UNAVAILABLE: "Сервис временно недоступен, попробуйте позже",
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Разбирает форматы ошибок luminescence API / FastAPI:
 * - Канонический конверт: `{ error: { code, message, field } }`
 * - FastAPI 422: `{ detail: Array<{ msg, loc? }> }`
 * - Строковый fallback: `{ detail: string }`
 */
export function parseApiError(status: number, payload: unknown): ApiError {
  if (isRecord(payload)) {
    if (isRecord(payload.error)) {
      const code =
        typeof payload.error.code === "string"
          ? payload.error.code
          : `HTTP_${status}`;
      const rawMessage =
        typeof payload.error.message === "string"
          ? payload.error.message.trim()
          : "";
      const field =
        typeof payload.error.field === "string" ? payload.error.field : null;
      const message =
        rawMessage ||
        KNOWN_ERROR_MESSAGES[code] ||
        `Ошибка запроса (${status})`;
      return new ApiError(status, code, message, payload.error, field);
    }

    if (typeof payload.error === "string") {
      const code = payload.error;
      const rawMessage =
        typeof payload.message === "string"
          ? payload.message
          : typeof payload.detail === "string"
            ? payload.detail
            : "";
      const message =
        rawMessage ||
        KNOWN_ERROR_MESSAGES[code] ||
        `Ошибка запроса (${status})`;
      return new ApiError(status, code, message, payload);
    }

    if (Array.isArray(payload.detail) && payload.detail.length > 0) {
      const first = payload.detail[0];
      const msg =
        isRecord(first) && typeof first.msg === "string"
          ? first.msg
          : KNOWN_ERROR_MESSAGES.VALIDATION_ERROR;
      const loc =
        isRecord(first) && Array.isArray(first.loc) ? first.loc : null;
      const lastLoc = loc && loc.length > 0 ? loc[loc.length - 1] : null;
      const field = typeof lastLoc === "string" ? lastLoc : null;
      return new ApiError(
        status,
        "VALIDATION_ERROR",
        msg ?? "Проверьте корректность введённых данных",
        payload.detail,
        field
      );
    }

    if (typeof payload.detail === "string") {
      return new ApiError(status, `HTTP_${status}`, payload.detail, payload);
    }
  }

  return new ApiError(
    status,
    `HTTP_${status}`,
    `Ошибка сервера (${status})`,
    payload
  );
}
