"use client";

import { type QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { type ReactNode, useEffect } from "react";

import { isApiEnabled } from "@/shared/api/config";
import { makeQueryClient } from "@/shared/api/query-client";
import { subscribeAuthTokens } from "@/shared/api/token-storage";
import { TooltipProvider } from "@/shared/ui/tooltip";

let browserQueryClient: QueryClient | undefined;

function getQueryClient() {
  // На сервере клиент свой у каждого запроса, в браузере — один на вкладку.
  if (typeof window === "undefined") return makeQueryClient();
  browserQueryClient ??= makeQueryClient();
  return browserQueryClient;
}

export function Providers({ children }: { children: ReactNode }) {
  const queryClient = getQueryClient();

  useEffect(() => {
    if (!isApiEnabled()) return;
    // При смене или принудительном сбросе токенов (например, после неудачного 401 refresh)
    // инвалидируем кэш TanStack Query, чтобы UI отразил актуальное состояние сессии.
    return subscribeAuthTokens(() => {
      void queryClient.invalidateQueries();
    });
  }, [queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>{children}</TooltipProvider>
    </QueryClientProvider>
  );
}
