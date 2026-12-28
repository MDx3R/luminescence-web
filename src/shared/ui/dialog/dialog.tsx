"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/shared/lib/utils";
import { Icon } from "@/shared/ui/icon";

export function Dialog(props: DialogPrimitive.Root.Props) {
  return <DialogPrimitive.Root {...props} />;
}

/** Окно поверх экрана с затемнением; ширину и раскладку задаёт className. */
export function DialogContent({
  className,
  backdropClassName = "bg-backdrop",
  container,
  ...props
}: DialogPrimitive.Popup.Props & {
  /** Затемнение только этого окна. У остальных остаётся общий слой. */
  backdropClassName?: string;
  /** Контейнер портала (для встраивания в тестовую сцену). */
  container?: HTMLElement | null;
}) {
  return (
    <DialogPrimitive.Portal container={container}>
      <DialogPrimitive.Backdrop
        className={cn(
          "fixed inset-0 z-50 transition-opacity duration-[var(--duration-base)] ease-[var(--ease-standard)] data-[ending-style]:opacity-0 data-[starting-style]:opacity-0",
          backdropClassName
        )}
      />
      <DialogPrimitive.Popup
        data-slot="dialog-content"
        className={cn(
          "fixed top-1/2 left-1/2 z-50 box-border flex max-h-[calc(100%-var(--space-10))] max-w-[calc(100%-var(--space-10))] -translate-1/2 flex-col overflow-hidden rounded-lg border border-line-strong bg-surface shadow-palette transition-[opacity,transform] duration-[var(--duration-base)] ease-[var(--ease-out)] outline-none data-[ending-style]:scale-[0.98] data-[ending-style]:opacity-0 data-[starting-style]:scale-[0.98] data-[starting-style]:opacity-0 max-md:max-h-[calc(100%-var(--space-6))] max-md:max-w-[calc(100%-var(--space-6))]",
          className
        )}
        {...props}
      />
    </DialogPrimitive.Portal>
  );
}

/** Панель справа на всю высоту, поверх лёгкого затемнения: просмотр карточки. */
export function DialogSheet({
  className,
  ...props
}: DialogPrimitive.Popup.Props) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-ink/15 transition-opacity duration-[var(--duration-panel)] ease-[var(--ease-standard)] data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
      <DialogPrimitive.Popup
        data-slot="dialog-sheet"
        className={cn(
          "fixed inset-y-0 right-0 z-50 flex max-w-full flex-col border-l border-line-strong bg-surface shadow-dialog transition-[opacity,transform] duration-[var(--duration-panel)] ease-[var(--ease-out)] outline-none data-[ending-style]:translate-x-[var(--space-4)] data-[ending-style]:opacity-0 data-[starting-style]:translate-x-[var(--space-4)] data-[starting-style]:opacity-0",
          className
        )}
        {...props}
      />
    </DialogPrimitive.Portal>
  );
}

export function DialogTitle({
  className,
  ...props
}: DialogPrimitive.Title.Props) {
  return (
    <DialogPrimitive.Title
      className={cn("text-ui-title", className)}
      {...props}
    />
  );
}

export function DialogClose(props: DialogPrimitive.Close.Props) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />;
}

export const dialogSurfaceVariants = cva(
  "box-border flex flex-col rounded-lg border border-line-strong bg-surface shadow-palette",
  {
    variants: {
      variant: {
        default:
          "w-[var(--dialog-w)] max-w-full gap-[var(--space-3)] p-[var(--space-4)]",
        wide: "w-[var(--palette-w)] max-w-full gap-[var(--space-3)] p-[var(--space-4)]",
        "folder-settings":
          "w-[var(--sidebar-w)] max-w-full gap-0 overflow-hidden p-0",
        publish: "w-[var(--modal-md-w)] max-w-full gap-0 overflow-hidden p-0",
        update: "w-[var(--modal-md-w)] max-w-full gap-0 overflow-hidden p-0",
        "create-agent":
          "w-[var(--modal-md-w)] max-w-full gap-[var(--space-4)] p-[var(--space-4)]",
        plans: "w-[var(--modal-wide-w)] max-w-full gap-0 overflow-hidden p-0",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export type DialogSurfaceProps = Omit<ComponentProps<"div">, "title"> &
  VariantProps<typeof dialogSurfaceVariants> & {
    title?: ReactNode;
    subtitle?: ReactNode;
    headerExtra?: ReactNode;
    closable?: boolean;
    onBack?: () => void;
    onClose?: () => void;
    footer?: ReactNode;
  };

/** Каноническая поверхность диалога DS (подтверждение, настройки папки, публикация и обновление агента). */
export function DialogSurface({
  variant = "default",
  role = "dialog",
  title,
  subtitle,
  headerExtra,
  closable = false,
  onBack,
  onClose,
  footer,
  className,
  children,
  "aria-label": ariaLabel,
  ...props
}: DialogSurfaceProps) {
  const isRichModal = variant === "publish" || variant === "update";
  const hasHeader = Boolean(title || onBack || headerExtra || closable);
  const resolvedAriaLabel =
    ariaLabel ?? (typeof title === "string" ? title : undefined);

  return (
    <div
      role={role}
      aria-label={resolvedAriaLabel}
      data-slot="dialog-surface"
      className={cn(dialogSurfaceVariants({ variant }), className)}
      {...props}
    >
      {hasHeader ? (
        <div
          className={
            isRichModal
              ? "flex items-start gap-[var(--space-2)] pt-[var(--space-5)] pr-[var(--space-4)] pb-[var(--space-3)] pl-[var(--space-5)]"
              : "flex items-start justify-between gap-[var(--space-3)]"
          }
        >
          {onBack ? (
            <button
              type="button"
              aria-label="Назад"
              onClick={onBack}
              className="inline-flex size-[var(--seg-h)] shrink-0 cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0 text-muted hover:bg-hover hover:text-ink"
            >
              <Icon name="arrow-left" size="sm" aria-hidden />
            </button>
          ) : null}
          <div className="min-w-0 flex-1">
            {title ? (
              <h2
                className={cn(
                  "m-0 font-semibold text-ink",
                  isRichModal
                    ? "text-[length:var(--text-lg)] leading-[var(--leading-snug)]"
                    : "text-[length:var(--text-base)] leading-[var(--leading-ui)]"
                )}
              >
                {title}
              </h2>
            ) : null}
            {subtitle ? (
              <p className="mt-[var(--space-0-5)] mb-0 text-[length:var(--text-caption)] leading-[var(--leading-ui)] font-normal text-subtle">
                {subtitle}
              </p>
            ) : null}
          </div>
          {headerExtra ?? null}
          {closable ? (
            <button
              type="button"
              aria-label="Закрыть"
              onClick={onClose}
              className="inline-flex size-[var(--seg-h)] shrink-0 cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0 text-muted hover:bg-hover hover:text-ink"
            >
              <Icon name="close" size="sm" aria-hidden />
            </button>
          ) : null}
        </div>
      ) : null}

      {children}

      {footer ? (
        <div
          className={
            isRichModal
              ? "flex items-center justify-between gap-[var(--space-3)] border-t border-line px-[var(--space-5)] pt-[var(--space-3)] pb-[var(--space-4)]"
              : "flex items-center justify-end gap-[var(--space-2)] border-t border-line pt-[var(--space-2)]"
          }
        >
          {footer}
        </div>
      ) : null}
    </div>
  );
}

/** Текст пояснения в теле простого диалога подтверждения. */
export function DialogBody({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      className={cn(
        "m-0 text-[length:var(--text-sm)] leading-[var(--leading-normal)] text-muted",
        className
      )}
      {...props}
    />
  );
}

/** Подпись приватности слева в футере диалогов публикации и обновления. */
export function DialogFooterNote({
  className,
  children,
  ...props
}: ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-[var(--space-1-5)] text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle",
        className
      )}
      {...props}
    >
      <Icon name="lock" size="12" aria-hidden />
      {children}
    </span>
  );
}

/** Группа кнопок действий справа в футере диалога. */
export function DialogFooterActions({
  className,
  ...props
}: ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "ml-auto inline-flex shrink-0 items-center gap-[var(--space-2)]",
        className
      )}
      {...props}
    />
  );
}
