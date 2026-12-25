export type AuthMode = "login" | "register";

export type AuthValidationResult =
  { ok: true } | { ok: false; field: "email" | "password"; message: string };

/** Проверяет email и пароль формы входа/регистрации по правилам MVP. */
export function validateAuthForm(
  mode: AuthMode,
  email: string,
  password: string
): AuthValidationResult {
  const trimmedEmail = email.trim();
  if (!trimmedEmail || !trimmedEmail.includes("@")) {
    return {
      ok: false,
      field: "email",
      message: "Введите корректный адрес электронной почты",
    };
  }
  if (mode === "register" && password.length < 8) {
    return {
      ok: false,
      field: "password",
      message: "Пароль должен содержать минимум 8 символов",
    };
  }
  if (mode === "login" && !password) {
    return {
      ok: false,
      field: "password",
      message: "Введите пароль для входа",
    };
  }
  return { ok: true };
}
