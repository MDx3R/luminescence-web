import { QueryClient } from "@tanstack/react-query";

import { isApiEnabled } from "./config";

/**
 * Клиент запросов с общими настройками. На сервере он свой у каждого рендера:
 * в автономном режиме демо-данные кэшируются бессрочно, а при подключении к
 * Luminary (`NEXT_PUBLIC_API_URL`) используется короткий `staleTime`, чтобы
 * данные пользователя обновлялись при навигации и после авторизации.
 */
export function makeQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: isApiEnabled() ? 30_000 : Number.POSITIVE_INFINITY,
      },
    },
  });
}
