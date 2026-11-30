"use client";

import type { ReactNode } from "react";

import { Icon, type IconName } from "@/components/icon";
import {
  StatusIndicator,
  type StatusIndicatorKind,
} from "@/components/ui/status-indicator";
import { cn } from "@/lib/utils";

type ListRowProps = {
  icon: IconName;
  title: string;
  selected?: boolean;
  hovered?: boolean;
  bold?: boolean;
  pinned?: boolean;
  status?: StatusIndicatorKind;
  statusLabel?: string;
  meta?: string;
  onPinToggle?: () => void;
  onActions?: () => void;
  onClick?: () => void;
  className?: string;
};

/** Заголовок группы строк в боковой панели. */
export function ListSection({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "px-[var(--space-2)] pt-[var(--space-2-5)] pb-[var(--space-1)] text-[12px] leading-[1.5] font-medium text-subtle",
        className
      )}
    >
      {children}
    </div>
  );
}

/** Строка списка (чат, документ, источник) с закреплением, статусом и меню. */
export function ListRow({
  icon,
  title,
  selected = false,
  hovered = false,
  bold = false,
  pinned = false,
  status,
  statusLabel,
  meta,
  onPinToggle,
  onActions,
  onClick,
  className,
}: ListRowProps) {
  const hasActions = Boolean(onPinToggle || onActions);
  const hasPin = Boolean(onPinToggle);

  return (
    <div
      onClick={onClick}
      className={cn(
        "group relative flex h-[var(--row-h)] items-center gap-[var(--space-2)] rounded-sm px-[var(--space-2)] text-[14px] leading-[1.5] text-subtle",
        onClick && "cursor-pointer",
        !selected && "hover:bg-hover",
        hovered && !selected && "bg-hover",
        selected && "bg-selected [&>svg:first-child]:text-ink",
        hasPin && "hover:pr-[var(--space-8)] focus-within:pr-[var(--space-8)]",
        hasPin && hovered && "pr-[var(--space-8)]",
        className
      )}
    >
      <Icon name={icon} size="md" className="shrink-0" />
      <span
        className={cn("min-w-0 flex-1 truncate text-ink", bold && "font-semibold")}
      >
        {title}
      </span>

      {onPinToggle ? (
        <button
          type="button"
          aria-pressed={pinned}
          aria-label={pinned ? "Открепить" : "Закрепить"}
          onClick={(event) => {
            event.stopPropagation();
            onPinToggle();
          }}
          className={cn(
            "order-1 hidden size-[var(--icon-md)] shrink-0 cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-muted hover:text-ink group-focus-within:inline-flex group-hover:inline-flex",
            hovered && "inline-flex"
          )}
        >
          <Icon name={pinned ? "pin-off" : "pin"} size="md" />
        </button>
      ) : null}

      {onActions ? (
        <button
          type="button"
          aria-label="Действия"
          onClick={(event) => {
            event.stopPropagation();
            onActions();
          }}
          className={cn(
            "absolute top-0 right-[2px] inline-flex h-[var(--row-h)] w-[26px] cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0 text-muted opacity-0 hover:text-ink group-focus-within:opacity-100 group-hover:opacity-100",
            hovered && "opacity-100"
          )}
        >
          <Icon name="ellipsis" size="md" />
        </button>
      ) : null}

      {status === "running" ? (
        <span
          className={cn(
            "inline-flex size-[var(--status)] shrink-0 items-center justify-center",
            hasActions &&
              "group-focus-within:hidden group-hover:hidden",
            hasActions && hovered && "hidden"
          )}
        >
          <StatusIndicator
            kind="running"
            label={statusLabel ?? "Работает"}
          />
        </span>
      ) : status ? (
        <StatusIndicator
          kind={status}
          label={statusLabel ?? ""}
          className={cn(
            "size-[var(--status)] shrink-0",
            hasActions &&
              "group-focus-within:hidden group-hover:hidden",
            hasActions && hovered && "hidden"
          )}
        />
      ) : null}

      {meta ? (
        <span
          className={cn(
            "text-[12px] leading-[1.5] text-faint",
            hasPin && "group-focus-within:hidden group-hover:hidden",
            hasPin && hovered && "hidden"
          )}
        >
          {meta}
        </span>
      ) : null}
    </div>
  );
}
