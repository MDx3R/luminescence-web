"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback } from "react";

import { routes } from "@/lib/routes";
import { useToastStore } from "@/stores/toast";

/**
 * Удаление с «Отменить» в уведомлении. remove убирает запись и возвращает
 * функцию, которая её вернёт. Если открыт один из экранов удалённого,
 * открывается библиотека: главная могла бы вернуть на удалённый граф.
 */
export function useRemoveWithUndo() {
  const router = useRouter();
  const pathname = usePathname();
  const showToast = useToastStore((state) => state.showToast);

  return useCallback(
    ({
      remove,
      message,
      screens = [],
    }: {
      remove: () => (() => void) | null;
      message: string;
      /** Экраны удалённого: самой сущности и того, что в ней лежит. */
      screens?: string[];
    }) => {
      const restore = remove();
      if (!restore) return;
      if (screens.includes(pathname)) router.push(routes.library);
      showToast(message, { label: "Отменить", onSelect: restore });
    },
    [router, pathname, showToast]
  );
}
