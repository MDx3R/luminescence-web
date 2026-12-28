import {
  queryOptions,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import {
  DEMO_ACCOUNT,
  PROFILE_ACCOUNT,
} from "@/entities/account/api/mocks/account";
import {
  accountQueries,
  type ApiAccountProfileDto,
} from "@/entities/account/api/queries";
import type {
  AuthSession,
  LoginInput,
  RegisterInput,
} from "@/entities/account/model/auth";
import { isApiEnabled } from "@/shared/api/config";
import { apiRequest } from "@/shared/api/http-client";
import { respond } from "@/shared/api/respond";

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

/**
 * В No-Auth Demo Mode бэкенд автоматически подставляет демо-пользователя
 * (`GET /api/v1/account/profile`), поэтому отдельная OAuth2-авторизация не требуется.
 */
async function fetchAuthSession(): Promise<AuthSession> {
  if (!isApiEnabled()) {
    return respond(INITIAL_AUTH_SESSION);
  }
  const profile = await apiRequest<ApiAccountProfileDto>(
    "/api/v1/account/profile"
  );
  return {
    authenticated: true,
    name: profile.name.trim() || DEMO_ACCOUNT.name,
    email: profile.email.trim() || DEMO_ACCOUNT.email,
  };
}

export const authQueries = {
  session: () =>
    queryOptions({
      queryKey: [...accountQueries.all(), "session"],
      queryFn: fetchAuthSession,
    }),
};

/** Вход в демо-сессию: в режиме API подтягивает актуальный профиль `/api/v1/account/profile`. */
export function useLoginMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: LoginInput): Promise<AuthSession> => {
      const email = input.email.trim();
      if (!isApiEnabled()) {
        const name = email.split("@")[0] || DEMO_ACCOUNT.name;
        const nextSession: AuthSession = {
          authenticated: true,
          name: email === DEMO_ACCOUNT.email ? DEMO_ACCOUNT.name : name,
          email,
        };
        return respond(nextSession);
      }

      const profile = await apiRequest<ApiAccountProfileDto>(
        "/api/v1/account/profile"
      );
      return {
        authenticated: true,
        name: profile.name.trim() || DEMO_ACCOUNT.name,
        email: profile.email.trim() || email || DEMO_ACCOUNT.email,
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

/** Регистрация в демо-режиме (без сетевого `/users/register`). */
export function useRegisterMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: RegisterInput): Promise<AuthSession> => {
      const email = input.email.trim();
      const displayName = input.name.trim();
      if (!isApiEnabled()) {
        const nextSession: AuthSession = {
          authenticated: true,
          name: displayName || DEMO_ACCOUNT.name,
          email,
        };
        return respond(nextSession);
      }

      const profile = await apiRequest<ApiAccountProfileDto>(
        "/api/v1/account/profile"
      );
      return {
        authenticated: true,
        name: displayName || profile.name.trim() || DEMO_ACCOUNT.name,
        email: email || profile.email.trim() || DEMO_ACCOUNT.email,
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

/** Локальный выход в экран `/auth` (в No-Auth Demo Mode серверного logout нет). */
export function useLogoutMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (): Promise<AuthSession> => respond(UNAUTHENTICATED_SESSION),
    onSuccess: (session) => {
      queryClient.setQueryData(authQueries.session().queryKey, session);
    },
  });
}
