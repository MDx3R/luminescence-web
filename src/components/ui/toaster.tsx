"use client";

import { useState } from "react";

import { Icon } from "@/components/icon";
import { useAutoDismiss } from "@/lib/use-auto-dismiss";
import { cn } from "@/lib/utils";
import {
  type Toast as ToastRecord,
  type ToastAction,
  type ToastPlacement,
  toastDuration,
  useToastStore,
} from "@/stores/toast";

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

/** Визуальная карточка тоста, используемая и в контейнере Toaster, и в Storybook. */
function Toast({
  text,
  action,
  placement = "top",
  className,
  onAction,
}: {
  text: string;
  action?: ToastAction;
  placement?: ToastPlacement;
  className?: string;
  onAction?: () => void;
}) {
  const profile = placement === "bottom";

  return (
    <div
      className={cn(
        "inline-flex items-center bg-ink text-on-ink",
        profile
          ? "h-[38px] gap-3 rounded-[10px] pr-2 pl-3.5 text-ui-row shadow-[0_8px_24px_rgb(31_30_29/0.2)]"
          : "max-w-[640px] gap-[var(--space-2)] rounded-md px-[var(--toast-pad-x)] py-[var(--space-2)] text-body-sm shadow-pop",
        className
      )}
    >
      {profile ? null : action ? (
        <Icon
          name="close"
          size="md"
          className="shrink-0 text-toast-dismiss"
          aria-hidden
        />
      ) : (
        <Icon
          name="check"
          size="md"
          className="shrink-0 text-success-mark"
          aria-hidden
        />
      )}
      <span className="min-w-0">{text}</span>
      {action && (
        <button
          type="button"
          onClick={onAction ?? action.onSelect}
          className={
            profile
              ? "h-[var(--seg-h)] cursor-pointer rounded-md bg-transparent px-2 font-medium text-[#A5A5EC]"
              : "ml-[var(--space-2)] cursor-pointer font-medium text-on-ink underline underline-offset-2"
          }
        >
          {action.label}
        </button>
      )}
      {profile ? <span aria-hidden className="w-1 shrink-0" /> : null}
    </div>
  );
}

function ToastCard({ toast }: { toast: ToastRecord }) {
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
        "z-toast fixed -translate-x-1/2",
        profile
          ? "bottom-7 left-[calc(50%+24px)]"
          : "bottom-[var(--space-6)] left-1/2"
      )}
    >
      <Toast
        text={toast.text}
        action={toast.action}
        placement={toast.placement}
        className={toast.className}
        onAction={
          toast.action
            ? () => {
                toast.action?.onSelect();
                dismissToast(toast.id);
              }
            : undefined
        }
      />
    </div>
  );
}

export { Toast, Toaster };
