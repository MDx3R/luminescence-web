import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { buildApiUrl, getApiBaseUrl, isUuid } from "./config";
import { ApiError, parseApiError } from "./errors";
import { apiRequest } from "./http-client";

describe("api config helpers", () => {
  const originalEnv = process.env.NEXT_PUBLIC_API_URL;

  afterEach(() => {
    if (originalEnv === undefined) {
      delete process.env.NEXT_PUBLIC_API_URL;
    } else {
      process.env.NEXT_PUBLIC_API_URL = originalEnv;
    }
  });

  it("нормализует NEXT_PUBLIC_API_URL с или без суффикса /api/v1", () => {
    process.env.NEXT_PUBLIC_API_URL = "http://localhost:8000/api/v1/";
    expect(getApiBaseUrl()).toBe("http://localhost:8000");
    expect(buildApiUrl("/api/v1/models")).toBe(
      "http://localhost:8000/api/v1/models"
    );
  });

  it("валидирует UUID без ложных срабатываний на моковые slug-идентификаторы", () => {
    expect(isUuid("00000000-0000-4000-8000-000000000101")).toBe(true);
    expect(isUuid("universal")).toBe(false);
    expect(isUuid(null)).toBe(false);
  });
});

describe("parseApiError", () => {
  it("распознаёт канонический конверт { error: { code, message, field } }", () => {
    const err = parseApiError(409, {
      error: {
        code: "CONFLICT",
        message: "Папка с таким именем уже существует",
        field: "name",
      },
    });
    expect(err).toBeInstanceOf(ApiError);
    expect(err.status).toBe(409);
    expect(err.code).toBe("CONFLICT");
    expect(err.field).toBe("name");
    expect(err.message).toBe("Папка с таким именем уже существует");
  });

  it("распознаёт строковый detail и массив валидации FastAPI 422", () => {
    const strErr = parseApiError(400, { detail: "Bad input" });
    expect(strErr.message).toBe("Bad input");

    const valErr = parseApiError(422, {
      detail: [{ loc: ["body", "title"], msg: "Field required" }],
    });
    expect(valErr.code).toBe("VALIDATION_ERROR");
    expect(valErr.field).toBe("title");
    expect(valErr.message).toBe("Field required");
  });
});

describe("apiRequest", () => {
  const originalEnv = process.env.NEXT_PUBLIC_API_URL;
  let fetchMock: ReturnType<typeof vi.fn<typeof fetch>>;

  beforeEach(() => {
    process.env.NEXT_PUBLIC_API_URL = "http://localhost:8000";
    fetchMock = vi.fn<typeof fetch>();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    if (originalEnv === undefined) {
      delete process.env.NEXT_PUBLIC_API_URL;
    } else {
      process.env.NEXT_PUBLIC_API_URL = originalEnv;
    }
  });

  it("выполняет JSON-запрос без заголовка Authorization (No-Auth Demo Mode)", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ folder_id: "f-1" }), {
        status: 201,
        headers: { "Content-Type": "application/json" },
      })
    );

    const res = await apiRequest<{ folder_id: string }>("/api/v1/folders", {
      method: "POST",
      body: { name: "Курсовая" },
    });

    expect(res.folder_id).toBe("f-1");
    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe("http://localhost:8000/api/v1/folders");
    const headers = new Headers(init?.headers);
    expect(headers.get("Authorization")).toBeNull();
    expect(headers.get("Content-Type")).toBe("application/json");
  });

  it("корректно обрабатывает 204 No Content и выбрасывает ApiError при 404", async () => {
    fetchMock
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            error: { code: "NOT_FOUND", message: "Чат не найден", field: null },
          }),
          {
            status: 404,
            headers: { "Content-Type": "application/json" },
          }
        )
      );

    const noContent = await apiRequest<void>("/api/v1/chats/c-1/read", {
      method: "POST",
    });
    expect(noContent).toBeUndefined();

    await expect(apiRequest("/api/v1/chats/missing")).rejects.toMatchObject({
      status: 404,
      code: "NOT_FOUND",
      message: "Чат не найден",
    });
  });
});
