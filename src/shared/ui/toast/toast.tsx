"use client";

import type { ComponentProps, ReactNode } from "react";
import { useState } from "react";

import { useAutoDismiss } from "@/shared/lib/use-auto-dismiss";
import { cn } from "@/shared/lib/utils";
import {
  type Toast as ToastRecord,
  type ToastAction,
  type ToastPlacement,
  toastDuration,
  useToastStore,
} from "@/shared/model/toast";
import { Icon } from "@/shared/ui/icon";

export type ToastTone = "ok" | "no" | "none";

export type ToastProps = Omit<ComponentProps<"div">, "children"> & {
  /** Тон иконки: подтверждение (`ok`), удаление/отказ (`no`) или без иконки (`none`). */
  tone?: ToastTone;
  /** Текст уведомления (альтернатива `children` для совместимости с Toaster). */
  text?: string;
  /** Подпись действия в каноническом контракте DS. */
  actionLabel?: string;
  /** Действие в формате стора (`Toaster`). */
  action?: ToastAction;
  placement?: ToastPlacement;
  onAction?: () => void;
  children?: ReactNode;
};

/** Визуальная карточка тоста из дизайн-системы (используется и в Toaster, и в Storybook). */
export function Toast({
  tone,
  text,
  actionLabel,
  action,
  placement = "top",
  className,
  onAction,
  children,
  role = "status",
  ...props
}: ToastProps) {
  const profile = placement === "bottom";
  const resolvedTone: ToastTone =
    tone ?? (profile ? "none" : action ? "no" : "ok");
  const resolvedActionLabel = actionLabel ?? action?.label;
  const resolvedOnAction = onAction ?? action?.onSelect;

  return (
    <div
      role={role}
      data-slot="toast"
      className={cn(
        "inline-flex items-center bg-ink text-on-ink",
        profile
          ? "min-h-[var(--row-h)] gap-[var(--space-3)] rounded-card py-[var(--space-2)] pr-[var(--space-2)] pl-[var(--toast-pad-x)] text-ui-row shadow-palette"
          : "gap-[var(--space-2)] rounded-md px-[var(--toast-pad-x)] py-[var(--space-2)] text-ui-row shadow-pop",
        className
      )}
      {...props}
    >
      {resolvedTone === "ok" ? (
        <span className="inline-flex size-[var(--icon-md)] shrink-0 items-center justify-center text-success-mark">
          <Icon name="check" size="md" aria-hidden />
        </span>
      ) : resolvedTone === "no" ? (
        <span className="inline-flex size-[var(--icon-md)] shrink-0 items-center justify-center text-toast-dismiss">
          <Icon name="close" size="md" aria-hidden />
        </span>
      ) : null}
      {children ?? text}
      {resolvedActionLabel ? (
        <button
          type="button"
          onClick={resolvedOnAction}
          className={
            profile
              ? "h-[var(--seg-h)] cursor-pointer rounded-md bg-transparent px-[var(--space-2)] font-medium text-ai-line"
              : "ml-[var(--space-1)] h-auto cursor-pointer border-0 bg-transparent p-0 font-medium text-on-ink underline underline-offset-[var(--space-0-5)]"
          }
        >
          {resolvedActionLabel}
        </button>
      ) : null}
      {profile ? (
        <span aria-hidden className="w-[var(--space-1)] shrink-0" />
      ) : null}
    </div>
  );
}

/** Уведомление о действии: обычное сверху, профиль — снизу в колонке справа от рейки. */
export function Toaster() {
  const toast = useToastStore((state) => state.toast);

  return (
    <div role="status" aria-live="polite">
      {/* Новое уведомление — новый отсчёт и снятая пауза. */}
      {toast ? <ToastCard key={toast.id} toast={toast} /> : null}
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
        "ds-toast-in fixed bottom-[var(--space-6)] z-50 -translate-x-1/2",
        profile ? "left-[calc(50%+var(--rail-w)/2)]" : "left-1/2"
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
