import { QueryClient } from "@tanstack/react-query";

/**
 * Клиент запросов с общими настройками. На сервере он свой у каждого рендера:
 * страница заранее загружает данные и передаёт их браузеру через
 * HydrationBoundary, поэтому клиент не запрашивает их второй раз.
 */
export function makeQueryClient(): QueryClient {
  // Демо-данные не меняются на «сервере», перезапрашивать их незачем.
  return new QueryClient({
    defaultOptions: { queries: { staleTime: Number.POSITIVE_INFINITY } },
  });
}
