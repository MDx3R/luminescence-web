"use client";

import { Check } from "lucide-react";
import { useState } from "react";

import { useAutoDismiss } from "@/lib/use-auto-dismiss";
import { cn } from "@/lib/utils";
import { type Toast, toastDuration, useToastStore } from "@/stores/toast";

/** Уведомление о действии: обычное сверху, профиль — снизу по центру. */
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
  const profile = toast.placement === "bottom";
  useAutoDismiss(
    paused ? null : toast,
    dismissToast,
    toastDuration(toast.placement, Boolean(toast.action))
  );

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={cn(
        "fixed left-1/2 z-toast flex -translate-x-1/2 items-center bg-foreground text-ui text-background",
        profile
          ? "bottom-7 h-[38px] gap-3 rounded-[10px] pr-2 pl-3.5 shadow-[0_8px_24px_rgb(31_30_29/0.2)]"
          : "top-14 max-w-[640px] gap-2.5 rounded-card py-2 pr-2 pl-3 shadow-dark"
      )}
    >
      {profile ? null : (
        <Check
          aria-hidden
          className="size-3.5 shrink-0 stroke-[2.2] text-toast-check"
        />
      )}
      <span className="min-w-0">{toast.text}</span>
      {toast.action && (
        <button
          type="button"
          onClick={() => {
            toast.action?.onSelect();
            dismissToast(toast.id);
          }}
          className={
            profile
              ? "h-[26px] cursor-pointer rounded-md bg-transparent px-2 font-medium text-[#A5A5EC]"
              : "h-[26px] cursor-pointer rounded-md bg-toolbar-raised px-2.5 text-label text-toolbar-accent hover:bg-toolbar-hover"
          }
        >
          {toast.action.label}
        </button>
      )}
    </div>
  );
}

export { Toaster };
