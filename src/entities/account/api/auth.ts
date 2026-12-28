import {
  queryOptions,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import {
  DEMO_ACCOUNT,
  PROFILE_ACCOUNT,
} from "@/entities/account/api/mocks/account";
import { accountQueries } from "@/entities/account/api/queries";
import type {
  AuthSession,
  LoginInput,
  RegisterInput,
} from "@/entities/account/model/auth";
import { isApiEnabled } from "@/shared/api/config";
import { ApiError } from "@/shared/api/errors";
import {
  apiRequest,
  type LuminaryAuthTokensDto,
  type LuminaryIdResponse,
} from "@/shared/api/http-client";
import { respond } from "@/shared/api/respond";
import {
  clearAuthTokens,
  getAccessToken,
  getRefreshToken,
  setAuthTokens,
} from "@/shared/api/token-storage";

/** Ответ `GET /users/me` (`IdentityResponse` в Luminary). */
export interface LuminaryIdentityDto {
  id: string;
  username: string;
}

const INITIAL_AUTH_SESSION: AuthSession = {
  authenticated: true,
  name: DEMO_ACCOUNT.name,
  email: DEMO_ACCOUNT.email,
};

const UNAUTHENTICATED_SESSION: AuthSession = {
  authenticated: false,
  name: "",
  email: "",
};

function deriveDisplayName(username: string, fallbackName?: string): string {
  const cleanFallback = fallbackName?.trim();
  if (cleanFallback) return cleanFallback;
  const trimmed = username.trim();
  if (!trimmed) return DEMO_ACCOUNT.name;
  return trimmed.includes("@") ? trimmed.split("@")[0] || trimmed : trimmed;
}

async function loginWithLuminary(
  username: string,
  password: string
): Promise<LuminaryAuthTokensDto> {
  const form = new URLSearchParams();
  form.set("username", username);
  form.set("password", password);

  const tokens = await apiRequest<LuminaryAuthTokensDto>("/auth/login", {
    method: "POST",
    body: form,
    auth: "none",
  });

  setAuthTokens({
    userId: tokens.user_id,
    accessToken: tokens.access_token,
    refreshToken: tokens.refresh_token,
  });

  return tokens;
}

async function fetchAuthSession(): Promise<AuthSession> {
  if (!isApiEnabled()) {
    return respond(INITIAL_AUTH_SESSION);
  }
  if (!getAccessToken() && !getRefreshToken()) {
    return UNAUTHENTICATED_SESSION;
  }
  try {
    const me = await apiRequest<LuminaryIdentityDto>("/users/me");
    return {
      authenticated: true,
      name: deriveDisplayName(me.username),
      email: me.username,
    };
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      clearAuthTokens();
      return UNAUTHENTICATED_SESSION;
    }
    throw error;
  }
}

export const authQueries = {
  session: () =>
    queryOptions({
      queryKey: [...accountQueries.all(), "session"],
      queryFn: fetchAuthSession,
    }),
};

/**
 * Вход в аккаунт по email/username и паролю.
 * В режиме Luminary вызывает `POST /auth/login` (`OAuth2PasswordRequestForm`).
 */
export function useLoginMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: LoginInput): Promise<AuthSession> => {
      const username = input.email.trim();
      if (!isApiEnabled()) {
        const name = username.split("@")[0] || DEMO_ACCOUNT.name;
        const nextSession: AuthSession = {
          authenticated: true,
          name: username === DEMO_ACCOUNT.email ? DEMO_ACCOUNT.name : name,
          email: username,
        };
        return respond(nextSession);
      }

      await loginWithLuminary(username, input.password);
      const me = await apiRequest<LuminaryIdentityDto>("/users/me");
      return {
        authenticated: true,
        name: deriveDisplayName(me.username),
        email: me.username,
      };
    },
    onSuccess: (session) => {
      queryClient.setQueryData(authQueries.session().queryKey, session);
      queryClient.setQueryData(accountQueries.profile().queryKey, (prev) => ({
        ...(prev ?? PROFILE_ACCOUNT),
        name: session.name,
        email: session.email,
      }));
      if (isApiEnabled()) {
        void queryClient.invalidateQueries();
      }
    },
  });
}

/**
 * Регистрация пользователя.
 * В режиме Luminary вызывает `POST /users/register` (`{ username, password }`),
 * затем автоматически выполняет `POST /auth/login` для получения OAuth2-токенов.
 */
export function useRegisterMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: RegisterInput): Promise<AuthSession> => {
      const username = input.email.trim();
      const displayName = input.name.trim();
      if (!isApiEnabled()) {
        const nextSession: AuthSession = {
          authenticated: true,
          name: displayName || DEMO_ACCOUNT.name,
          email: username,
        };
        return respond(nextSession);
      }

      await apiRequest<LuminaryIdResponse>("/users/register", {
        method: "POST",
        body: {
          username,
          password: input.password,
        },
        auth: "none",
      });

      await loginWithLuminary(username, input.password);
      return {
        authenticated: true,
        name: deriveDisplayName(username, displayName),
        email: username,
      };
    },
    onSuccess: (session) => {
      queryClient.setQueryData(authQueries.session().queryKey, session);
      queryClient.setQueryData(accountQueries.profile().queryKey, (prev) => ({
        ...(prev ?? PROFILE_ACCOUNT),
        name: session.name,
        email: session.email,
      }));
      if (isApiEnabled()) {
        void queryClient.invalidateQueries();
      }
    },
  });
}

/**
 * Выход из аккаунта.
 * В режиме Luminary вызывает `POST /auth/logout` с `Authorization: Bearer <refresh_token>`
 * (как ожидает `AuthController.logout` -> `LogoutCommand(refresh_token=token)`).
 */
export function useLogoutMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (): Promise<AuthSession> => {
      if (!isApiEnabled()) {
        return respond<AuthSession>(UNAUTHENTICATED_SESSION);
      }

      try {
        if (getRefreshToken()) {
          await apiRequest<void>("/auth/logout", {
            method: "POST",
            auth: "refresh",
          });
        }
      } finally {
        clearAuthTokens();
      }
      return UNAUTHENTICATED_SESSION;
    },
    onSuccess: (session) => {
      if (isApiEnabled()) {
        queryClient.clear();
      }
      queryClient.setQueryData(authQueries.session().queryKey, session);
    },
  });
}
