"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";

import {
  DEMO_ACCOUNT,
  useLoginMutation,
  useRegisterMutation,
} from "@/entities/account";
import { routes } from "@/shared/config/routes";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { Icon } from "@/shared/ui/icon";
import { IconButton } from "@/shared/ui/icon-button";
import { SegmentedControl } from "@/shared/ui/segmented-control";
import { TextInput, TextInputWrap } from "@/shared/ui/text-input";
import { type AuthMode, validateAuthForm } from "@/views/auth/model/validation";

const AUTH_MODES = [
  { value: "login", label: "Вход" },
  { value: "register", label: "Регистрация" },
] as const;

/** Экран входа и регистрации (MvpAuth). */
export function AuthView() {
  const router = useRouter();
  const loginMutation = useLoginMutation();
  const registerMutation = useRegisterMutation();

  const [mode, setMode] = useState<AuthMode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState<string>(DEMO_ACCOUNT.email);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState<{ text: string; ok: boolean } | null>(
    null
  );
  const [errorField, setErrorField] = useState<"email" | "password" | null>(
    null
  );

  const isRegister = mode === "register";
  const isSubmitting = loginMutation.isPending || registerMutation.isPending;

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setNotice(null);
    setErrorField(null);
  };

  const handleForgot = () => {
    setNotice({
      text: "Ссылка для восстановления отправлена на указанную почту",
      ok: true,
    });
    setErrorField(null);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateAuthForm(mode, email, password);
    if (!validation.ok) {
      setNotice({ text: validation.message, ok: false });
      setErrorField(validation.field);
      return;
    }

    setErrorField(null);
    if (isRegister) {
      registerMutation.mutate(
        { name, email, password },
        {
          onSuccess: () => {
            setNotice({
              text: "Аккаунт создан — переходим в рабочую среду",
              ok: true,
            });
            router.push(routes.home);
          },
          onError: (err) => {
            setNotice({
              text:
                err instanceof Error
                  ? err.message
                  : "Не удалось создать аккаунт",
              ok: false,
            });
          },
        }
      );
      return;
    }

    loginMutation.mutate(
      { email, password },
      {
        onSuccess: () => {
          setNotice({ text: "Вход выполнен", ok: true });
          router.push(routes.home);
        },
        onError: (err) => {
          setNotice({
            text: err instanceof Error ? err.message : "Не удалось войти",
            ok: false,
          });
        },
      }
    );
  };

  return (
    <main
      aria-label="Вход и регистрация"
      className="box-border flex min-h-dvh w-full flex-col items-center justify-center bg-bg px-[var(--space-4)] py-[var(--space-8)] text-ink"
    >
      <div className="flex w-full max-w-[var(--comment-w)] flex-col gap-[var(--space-5)]">
        <header className="flex flex-col items-center gap-[var(--space-2)] text-center">
          <div className="inline-flex items-center gap-[var(--space-2-5)]">
            <span
              aria-hidden="true"
              className="size-[var(--space-3)] shrink-0 rounded-pill bg-accent shadow-[var(--shadow-logo)]"
            />
            <h1 className="m-0 text-[length:var(--text-lg)] leading-[var(--leading-snug)] font-semibold tracking-[-0.015em] text-ink">
              Luminescence
            </h1>
          </div>
          <p className="m-0 text-[length:var(--text-sm)] leading-[var(--leading-ui)] text-muted">
            Рабочая среда для учёбы и исследований с агентами
          </p>
        </header>

        <section
          aria-label="Форма авторизации"
          className="flex flex-col gap-[var(--space-5)] rounded-lg border border-line-strong bg-surface p-[var(--space-6)] shadow-card"
        >
          <SegmentedControl
            label="Режим авторизации"
            options={AUTH_MODES}
            value={mode}
            onValueChange={switchMode}
          />

          {notice ? (
            <div
              role="alert"
              className={cn(
                "ds-fade-in flex items-start gap-[var(--space-2)] rounded-md px-[var(--space-3)] py-[var(--space-2-5)] text-[length:var(--text-xs)] leading-[var(--leading-ui)] font-medium",
                notice.ok
                  ? "bg-success-tint text-success"
                  : "bg-danger-tint text-danger"
              )}
            >
              {notice.text}
            </div>
          ) : null}

          <form
            onSubmit={handleSubmit}
            noValidate
            className="flex flex-col gap-[var(--space-4)]"
          >
            {isRegister ? (
              <div className="ds-fade-in flex flex-col gap-[var(--space-1-5)]">
                <label
                  htmlFor="mvp-auth-name"
                  className="text-[length:var(--text-xs)] leading-[var(--leading-snug)] font-medium text-muted"
                >
                  Имя
                </label>
                <TextInput
                  id="mvp-auth-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Дмитрий Соколов"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setNotice(null);
                  }}
                />
              </div>
            ) : null}

            <div className="flex flex-col gap-[var(--space-1-5)]">
              <label
                htmlFor="mvp-auth-email"
                className="text-[length:var(--text-xs)] leading-[var(--leading-snug)] font-medium text-muted"
              >
                Электронная почта
              </label>
              <TextInput
                id="mvp-auth-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="name@university.ru"
                value={email}
                error={errorField === "email"}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errorField === "email") setErrorField(null);
                  setNotice(null);
                }}
              />
            </div>

            <div className="flex flex-col gap-[var(--space-1-5)]">
              <div className="flex items-center justify-between gap-[var(--space-2)]">
                <label
                  htmlFor="mvp-auth-password"
                  className="text-[length:var(--text-xs)] leading-[var(--leading-snug)] font-medium text-muted"
                >
                  Пароль
                </label>
                {!isRegister ? (
                  <button
                    type="button"
                    onClick={handleForgot}
                    className="cursor-pointer rounded-xs border-0 bg-transparent p-0 text-[length:var(--text-xs)] leading-[var(--leading-snug)] font-medium text-accent-ink hover:underline focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring)] focus-visible:outline-accent"
                  >
                    Забыли пароль?
                  </button>
                ) : null}
              </div>

              <TextInputWrap>
                <TextInput
                  id="mvp-auth-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={
                    isRegister ? "new-password" : "current-password"
                  }
                  placeholder={
                    isRegister ? "Придумайте пароль" : "Введите пароль"
                  }
                  value={password}
                  error={errorField === "password"}
                  className="pr-[var(--space-9)]"
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errorField === "password") setErrorField(null);
                    setNotice(null);
                  }}
                />
                <IconButton
                  size="sm"
                  label={showPassword ? "Скрыть пароль" : "Показать пароль"}
                  tooltip={false}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-[var(--space-1)]"
                >
                  <Icon
                    name={showPassword ? "eye-off" : "eye"}
                    size="sm"
                    aria-hidden
                  />
                </IconButton>
              </TextInputWrap>

              {isRegister ? (
                <span className="text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle">
                  Минимум 8 символов
                </span>
              ) : null}
            </div>

            <Button
              variant="primary"
              type="submit"
              disabled={isSubmitting}
              className="w-full justify-center"
            >
              {isRegister ? "Создать аккаунт" : "Войти"}
            </Button>
          </form>
        </section>

        <p className="m-0 text-center text-[length:var(--text-xs)] leading-[var(--leading-ui)] text-subtle">
          {isRegister ? (
            <>
              Уже есть аккаунт?{" "}
              <button
                type="button"
                onClick={() => switchMode("login")}
                className="cursor-pointer rounded-xs border-0 bg-transparent p-0 text-[length:var(--text-xs)] leading-[var(--leading-snug)] font-medium text-accent-ink hover:underline focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring)] focus-visible:outline-accent"
              >
                Войти
              </button>
            </>
          ) : (
            <>
              Ещё нет аккаунта?{" "}
              <button
                type="button"
                onClick={() => switchMode("register")}
                className="cursor-pointer rounded-xs border-0 bg-transparent p-0 text-[length:var(--text-xs)] leading-[var(--leading-snug)] font-medium text-accent-ink hover:underline focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring)] focus-visible:outline-accent"
              >
                Зарегистрироваться
              </button>
            </>
          )}
        </p>
      </div>
    </main>
  );
}
