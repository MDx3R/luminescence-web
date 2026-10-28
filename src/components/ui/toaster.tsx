"use client";

import { Check } from "lucide-react";

import { useAutoDismiss } from "@/lib/use-auto-dismiss";
import { useToastStore } from "@/stores/toast";

const TOAST_MS = 2800;

/** Уведомление о действии сверху по центру экрана. */
function Toaster() {
  const toast = useToastStore((state) => state.toast);
  const dismissToast = useToastStore((state) => state.dismissToast);
  useAutoDismiss(toast, dismissToast, TOAST_MS);

  return (
    <div role="status" aria-live="polite">
      {toast && (
        <p className="fixed top-14 left-1/2 z-toast flex max-w-[640px] -translate-x-1/2 items-center gap-2.5 rounded-[10px] bg-foreground px-3 py-2 text-ui text-background shadow-dark">
          <Check
            aria-hidden
            className="size-3.5 shrink-0 stroke-[2.2] text-toast-check"
          />
          {toast.text}
        </p>
      )}
    </div>
  );
}

export { Toaster };
