import { describe, expect, it } from "vitest";

import { validateAuthForm } from "@/views/auth";

describe("validateAuthForm", () => {
  it("rejects empty or invalid email", () => {
    expect(validateAuthForm("login", "", "secret123")).toEqual({
      ok: false,
      field: "email",
      message: "Введите корректный адрес электронной почты",
    });
    expect(validateAuthForm("register", "dmitry", "secret123")).toEqual({
      ok: false,
      field: "email",
      message: "Введите корректный адрес электронной почты",
    });
  });

  it("requires non-empty password for login", () => {
    expect(validateAuthForm("login", "dmitry@university.ru", "")).toEqual({
      ok: false,
      field: "password",
      message: "Введите пароль для входа",
    });
    expect(validateAuthForm("login", "dmitry@university.ru", "123")).toEqual({
      ok: true,
    });
  });

  it("requires at least 8 characters for register", () => {
    expect(
      validateAuthForm("register", "dmitry@university.ru", "short")
    ).toEqual({
      ok: false,
      field: "password",
      message: "Пароль должен содержать минимум 8 символов",
    });
    expect(
      validateAuthForm("register", "dmitry@university.ru", "12345678")
    ).toEqual({ ok: true });
  });
});
