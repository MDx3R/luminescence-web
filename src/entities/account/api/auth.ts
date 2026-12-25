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
import { respond } from "@/shared/api/respond";

const INITIAL_AUTH_SESSION: AuthSession = {
  authenticated: true,
  name: DEMO_ACCOUNT.name,
  email: DEMO_ACCOUNT.email,
};

function fetchAuthSession(): Promise<AuthSession> {
  return respond(INITIAL_AUTH_SESSION);
}

export const authQueries = {
  session: () =>
    queryOptions({
      queryKey: [...accountQueries.all(), "session"],
      queryFn: fetchAuthSession,
    }),
};

/** Вход в аккаунт по email и паролю (мок-контракт для замены на реальный API). */
export function useLoginMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: LoginInput) => {
      const email = input.email.trim();
      const name = email.split("@")[0] || DEMO_ACCOUNT.name;
      const nextSession: AuthSession = {
        authenticated: true,
        name: email === DEMO_ACCOUNT.email ? DEMO_ACCOUNT.name : name,
        email,
      };
      return respond(nextSession);
    },
    onSuccess: (session) => {
      queryClient.setQueryData(authQueries.session().queryKey, session);
      queryClient.setQueryData(accountQueries.profile().queryKey, (prev) => ({
        ...(prev ?? PROFILE_ACCOUNT),
        name: session.name,
        email: session.email,
      }));
    },
  });
}

/** Регистрация нового пользователя (мок-контракт для замены на реальный API). */
export function useRegisterMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: RegisterInput) => {
      const nextSession: AuthSession = {
        authenticated: true,
        name: input.name.trim() || DEMO_ACCOUNT.name,
        email: input.email.trim(),
      };
      return respond(nextSession);
    },
    onSuccess: (session) => {
      queryClient.setQueryData(authQueries.session().queryKey, session);
      queryClient.setQueryData(accountQueries.profile().queryKey, (prev) => ({
        ...(prev ?? PROFILE_ACCOUNT),
        name: session.name,
        email: session.email,
      }));
    },
  });
}

/** Выход из аккаунта с очисткой сессии в кэше TanStack Query. */
export function useLogoutMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () =>
      respond<AuthSession>({
        authenticated: false,
        name: "",
        email: "",
      }),
    onSuccess: (session) => {
      queryClient.setQueryData(authQueries.session().queryKey, session);
    },
  });
}
