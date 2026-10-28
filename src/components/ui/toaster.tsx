"use client";

import { Check } from "lucide-react";

import { useAutoDismiss } from "@/lib/use-auto-dismiss";
import { useToastStore } from "@/stores/toast";

const TOAST_MS = 2800;

/** Уведомление о действии сверху по центру экрана; удаление можно отменить. */
function Toaster() {
  const toast = useToastStore((state) => state.toast);
  const dismissToast = useToastStore((state) => state.dismissToast);
  useAutoDismiss(toast, dismissToast, TOAST_MS);

  return (
    <div role="status" aria-live="polite">
      {toast && (
        <div className="fixed top-14 left-1/2 z-toast flex max-w-[640px] -translate-x-1/2 items-center gap-2.5 rounded-card bg-foreground py-2 pr-2 pl-3 text-ui text-background shadow-dark">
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
      )}
    </div>
  );
}

export { Toaster };
