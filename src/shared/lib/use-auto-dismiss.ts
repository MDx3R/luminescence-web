"use client";

import { useEffect } from "react";

/** Убирает уведомление через ms; новое уведомление запускает отсчёт заново. */
export function useAutoDismiss(
  toast: { id: number } | null,
  dismiss: (id: number) => void,
  ms: number
): void {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => dismiss(toast.id), ms);
    return () => clearTimeout(timer);
  }, [toast, dismiss, ms]);
}
