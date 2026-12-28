import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError, parseApiError } from "./errors";
import { apiRequest } from "./http-client";
import { clearAuthTokens, getAuthTokens, setAuthTokens } from "./token-storage";

describe("parseApiError", () => {
  it("распознаёт формат ErrorHandlingMiddleware ({ error, detail }) с русским переводом", () => {
    const err = parseApiError(401, {
      error: "InvalidUsernameOrPasswordError",
      detail: "Invalid credentials",
    });
    expect(err).toBeInstanceOf(ApiError);
    expect(err.status).toBe(401);
    expect(err.code).toBe("InvalidUsernameOrPasswordError");
    expect(err.message).toBe("Неверный логин или пароль");
  });

  it("распознаёт вложенный объект detail ({ detail: { error, message } })", () => {
    const err = parseApiError(409, {
      detail: {
        error: "UsernameAlreadyTakenError",
        message: "Taken",
      },
    });
    expect(err.status).toBe(409);
    expect(err.code).toBe("UsernameAlreadyTakenError");
    expect(err.message).toBe(
      "Пользователь с таким адресом уже зарегистрирован"
    );
  });

  it("распознаёт строковый detail и массив валидации FastAPI 422", () => {
    const strErr = parseApiError(400, { detail: "Bad input" });
    expect(strErr.message).toBe("Bad input");

    const valErr = parseApiError(422, {
      detail: [{ loc: ["body", "name"], msg: "Field required" }],
    });
    expect(valErr.code).toBe("VALIDATION_ERROR");
    expect(valErr.message).toBe("Field required");
  });
});

describe("apiRequest", () => {
  const originalEnv = process.env.NEXT_PUBLIC_API_URL;
  let fetchMock: ReturnType<typeof vi.fn<typeof fetch>>;

  beforeEach(() => {
    process.env.NEXT_PUBLIC_API_URL = "http://localhost:8000";
    clearAuthTokens();
    fetchMock = vi.fn<typeof fetch>();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    clearAuthTokens();
    if (originalEnv === undefined) {
      delete process.env.NEXT_PUBLIC_API_URL;
    } else {
      process.env.NEXT_PUBLIC_API_URL = originalEnv;
    }
  });

  it("не отправляет Authorization при auth: 'none' (требование require_unauthenticated)", async () => {
    setAuthTokens({
      userId: "u1",
      accessToken: "acc-1",
      refreshToken: "ref-1",
    });

    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          user_id: "u1",
          access_token: "acc-2",
          refresh_token: "ref-2",
        }),
        {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }
      )
    );

    const form = new URLSearchParams();
    form.set("username", "user@example.com");
    form.set("password", "secret");

    await apiRequest("/auth/login", {
      method: "POST",
      auth: "none",
      body: form,
    });

    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe("http://localhost:8000/auth/login");
    const headers = new Headers(init?.headers);
    expect(headers.get("Authorization")).toBeNull();
  });

  it("отправляет Bearer refresh_token при auth: 'refresh' (POST /auth/logout)", async () => {
    setAuthTokens({
      userId: "u1",
      accessToken: "acc-1",
      refreshToken: "ref-secret",
    });

    fetchMock.mockResolvedValueOnce(new Response(null, { status: 204 }));

    const result = await apiRequest<void>("/auth/logout", {
      method: "POST",
      auth: "refresh",
    });

    expect(result).toBeUndefined();
    const [, init] = fetchMock.mock.calls[0] ?? [];
    const headers = new Headers(init?.headers);
    expect(headers.get("Authorization")).toBe("Bearer ref-secret");
  });

  it("выполняет однопоточный refresh при 401 для параллельных запросов и повторяет их", async () => {
    setAuthTokens({
      userId: "u1",
      accessToken: "expired-access",
      refreshToken: "valid-refresh",
    });

    let refreshCount = 0;

    fetchMock.mockImplementation(async (input, init) => {
      const url = typeof input === "string" ? input : input.toString();
      const headers = new Headers(init?.headers);

      if (url.endsWith("/auth/refresh")) {
        refreshCount += 1;
        expect(headers.get("Authorization")).toBeNull();
        expect(headers.get("Content-Type")).toBe(
          "application/x-www-form-urlencoded"
        );
        const bodyText = init?.body ? String(init.body) : "";
        expect(bodyText).toContain("refresh_token=valid-refresh");
        expect(bodyText).toContain("grant_type=refresh_token");

        return new Response(
          JSON.stringify({
            user_id: "u1",
            access_token: "fresh-access",
            refresh_token: "fresh-refresh",
          }),
          {
            status: 200,
            headers: { "Content-Type": "application/json" },
          }
        );
      }

      if (headers.get("Authorization") === "Bearer expired-access") {
        return new Response(JSON.stringify({ detail: "Token expired" }), {
          status: 401,
          headers: { "Content-Type": "application/json" },
        });
      }

      expect(headers.get("Authorization")).toBe("Bearer fresh-access");
      return new Response(JSON.stringify({ ok: url }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    });

    const [res1, res2] = await Promise.all([
      apiRequest<{ ok: string }>("/api/v1/folders/"),
      apiRequest<{ ok: string }>("/api/v1/chats/"),
    ]);

    expect(refreshCount).toBe(1);
    expect(res1.ok).toBe("http://localhost:8000/api/v1/folders/");
    expect(res2.ok).toBe("http://localhost:8000/api/v1/chats/");
    expect(getAuthTokens()?.accessToken).toBe("fresh-access");
    expect(getAuthTokens()?.refreshToken).toBe("fresh-refresh");
  });

  it("очищает токены и выбрасывает ApiError, если refresh тоже вернул 401", async () => {
    setAuthTokens({
      userId: "u1",
      accessToken: "expired-access",
      refreshToken: "revoked-refresh",
    });

    fetchMock
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ detail: "Expired" }), {
          status: 401,
          headers: { "Content-Type": "application/json" },
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ detail: "Invalid refresh" }), {
          status: 401,
          headers: { "Content-Type": "application/json" },
        })
      );

    await expect(apiRequest("/users/me")).rejects.toMatchObject({
      status: 401,
    });
    expect(getAuthTokens()).toBeNull();
  });
});
