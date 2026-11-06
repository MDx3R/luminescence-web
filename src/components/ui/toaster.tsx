"use client";

import { Check } from "lucide-react";
import { useState } from "react";

import { useAutoDismiss } from "@/lib/use-auto-dismiss";
import { cn } from "@/lib/utils";
import { type Toast, useToastStore } from "@/stores/toast";

const TOAST_MS = 2800;

/** Уведомление о действии сверху по центру экрана; удаление можно отменить. */
function Toaster() {
  const toast = useToastStore((state) => state.toast);

  return (
    <div role="status" aria-live="polite">
      {/* Новое уведомление — новый отсчёт и снятая пауза. */}
      {toast && <ToastCard key={toast.id} toast={toast} />}
    </div>
  );
}

function ToastCard({ toast }: { toast: Toast }) {
  const dismissToast = useToastStore((state) => state.dismissToast);
  // Пока на уведомлении курсор или фокус, оно не исчезает: успеть «Отменить».
  const [paused, setPaused] = useState(false);
  useAutoDismiss(paused ? null : toast, dismissToast, TOAST_MS);

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={cn(
        "fixed top-14 left-1/2 z-toast flex max-w-[640px] -translate-x-1/2 items-center gap-2.5 rounded-card bg-foreground py-2 pr-2 pl-3 text-ui text-background shadow-dark",
        toast.className
      )}
    >
      <Check
        aria-hidden
        className="size-3.5 shrink-0 stroke-[2.2] text-toast-check"
      />
      <span className="min-w-0">{toast.text}</span>
      {toast.action && (
        <button
          type="button"
          onClick={() => {
            toast.action?.onSelect();
            dismissToast(toast.id);
          }}
          className="h-[26px] cursor-pointer rounded-md bg-toolbar-raised px-2.5 text-label text-toolbar-accent hover:bg-toolbar-hover"
        >
          {toast.action.label}
        </button>
      )}
    </div>
  );
}

export { Toaster };
