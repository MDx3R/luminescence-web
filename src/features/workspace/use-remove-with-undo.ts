"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback } from "react";

import { useToastStore } from "@/stores/toast";

/**
 * Удаление с «Отменить» в уведомлении. remove убирает запись и возвращает
 * функцию, которая её вернёт. Если удалён открытый экран, открывается главная.
 */
export function useRemoveWithUndo() {
  const router = useRouter();
  const pathname = usePathname();
  const showToast = useToastStore((state) => state.showToast);

  return useCallback(
    ({
      remove,
      message,
      href,
    }: {
      remove: () => (() => void) | null;
      message: string;
      /** Экран сущности: с него уходим, если он открыт. */
      href?: string;
    }) => {
      const restore = remove();
      if (!restore) return;
      if (href && pathname === href) router.push("/");
      showToast(message, { label: "Отменить", onSelect: restore });
    },
    [router, pathname, showToast]
  );
}
