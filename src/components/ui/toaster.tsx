"use client";

import { useState } from "react";

import { Icon } from "@/components/icon";
import { useAutoDismiss } from "@/lib/use-auto-dismiss";
import { cn } from "@/lib/utils";
import { type Toast, toastDuration, useToastStore } from "@/stores/toast";

/** Уведомление о действии: обычное сверху, профиль — снизу в колонке справа от рейки. */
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
  const profile = toast.placement === "bottom";
  // Обычное уведомление ждёт, пока курсор уйдёт. Профиль гаснет по сроку макета.
  const [paused, setPaused] = useState(false);
  useAutoDismiss(
    profile || !paused ? toast : null,
    dismissToast,
    toastDuration(toast.placement, Boolean(toast.action))
  );

  return (
    <div
      onMouseEnter={profile ? undefined : () => setPaused(true)}
      onMouseLeave={profile ? undefined : () => setPaused(false)}
      onFocus={profile ? undefined : () => setPaused(true)}
      onBlur={profile ? undefined : () => setPaused(false)}
      className={cn(
        "z-toast fixed flex -translate-x-1/2 items-center bg-ink text-ui-row text-on-ink",
        profile
          ? "bottom-7 left-[calc(50%+24px)] h-[38px] gap-3 rounded-[10px] pr-2 pl-3.5 shadow-[0_8px_24px_rgb(31_30_29/0.2)]"
          : "rounded-card shadow-dark top-14 left-1/2 max-w-[640px] gap-2.5 py-2 pr-2 pl-3",
        toast.className
      )}
    >
      {profile ? null : (
        <Icon
          name="check"
          size="md"
          className="text-toast-check shrink-0"
          aria-hidden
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
              ? "h-[var(--seg-h)] cursor-pointer rounded-md bg-transparent px-2 font-medium text-[#A5A5EC]"
              : "bg-toolbar-raised text-label text-toolbar-accent hover:bg-toolbar-hover h-[var(--seg-h)] cursor-pointer rounded-md px-2.5"
          }
        >
          {toast.action.label}
        </button>
      )}
      {profile ? <span aria-hidden className="w-1 shrink-0" /> : null}
    </div>
  );
}

export { Toaster };
