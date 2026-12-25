"use client";

import type { ReactNode } from "react";

import { cn } from "@/shared/lib/utils";
import { Icon, type IconName } from "@/shared/ui/icon";
import { IconButton } from "@/shared/ui/icon-button";
import {
  StatusIndicator,
  type StatusIndicatorKind,
} from "@/shared/ui/status-indicator";

type ListRowProps = {
  /** Произвольный ведущий слот (иконка, плитка). */
  leading?: ReactNode;
  /** Удобный алиас для ведущей иконки 16px. */
  icon?: IconName;
  title?: string;
  subtitle?: string;
  active?: boolean;
  /** Устаревший алиас active для совместимости с legacy-вызовами. */
  selected?: boolean;
  hover?: boolean;
  /** Устаревший алиас hover для совместимости с legacy-вызовами. */
  hovered?: boolean;
  bold?: boolean;
  pinned?: boolean;
  more?: boolean;
  status?: StatusIndicatorKind;
  statusLabel?: string;
  meta?: ReactNode;
  actions?: ReactNode;
  onPinToggle?: () => void;
  onActions?: () => void;
  onClick?: () => void;
  children?: ReactNode;
  className?: string;
};

type ListSectionProps = {
  children: ReactNode;
  className?: string;
};

/** Заголовок группы строк в боковой панели. */
function ListSection({ children, className }: ListSectionProps) {
  return (
    <div
      className={cn(
        "px-[var(--space-2)] pt-[var(--space-2-5)] pb-[var(--space-1)] text-[length:var(--text-xs)] leading-[var(--leading-normal)] font-medium text-subtle",
        className
      )}
    >
      {children}
    </div>
  );
}

/** Строка списка (чат, документ, источник) с действиями по наведению и метаданными. */
function ListRow({
  leading,
  icon,
  title,
  subtitle,
  active,
  selected,
  hover,
  hovered,
  bold = false,
  pinned = false,
  more = false,
  status,
  statusLabel,
  meta,
  actions,
  onPinToggle,
  onActions,
  onClick,
  children,
  className,
}: ListRowProps) {
  const isActive = Boolean(active ?? selected);
  const isHovered = Boolean(hover ?? hovered);

  const resolvedActions =
    actions ??
    (onPinToggle || onActions ? (
      <>
        {onPinToggle ? (
          <IconButton
            size="sm"
            aria-pressed={pinned}
            label={pinned ? "Открепить" : "Закрепить"}
            onClick={(event) => {
              event.stopPropagation();
              onPinToggle();
            }}
          >
            <Icon name={pinned ? "pin-off" : "pin"} size="md" />
          </IconButton>
        ) : null}
        {onActions ? (
          <IconButton
            size="sm"
            label="Действия"
            onClick={(event) => {
              event.stopPropagation();
              onActions();
            }}
          >
            <Icon name="ellipsis" size="md" />
          </IconButton>
        ) : null}
      </>
    ) : null);

  const hasActions = Boolean(resolvedActions);

  if (more) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={cn(
          "box-border flex min-h-[var(--row-h)] w-fit cursor-pointer items-center gap-[var(--space-2)] rounded-sm border-0 bg-transparent px-[var(--space-2-5)] text-left text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle hover:bg-hover focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring)] focus-visible:outline-accent",
          isHovered && "bg-hover",
          className
        )}
      >
        {children}
      </button>
    );
  }

  const baseClassName = cn(
    "group box-border flex min-h-[var(--row-h)] w-full cursor-pointer items-center gap-[var(--space-2)] rounded-sm border-0 bg-transparent px-[var(--space-2)] text-left text-ui-row text-subtle transition-[background-color,color] duration-[var(--duration-fast)] ease-[var(--ease-standard)] focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring)] focus-visible:outline-accent",
    subtitle && "py-[var(--space-1-5)]",
    !isActive && "hover:bg-hover",
    isHovered && !isActive && "bg-hover",
    isActive && "bg-selected text-ink",
    className
  );

  const primaryContent =
    children !== undefined ? (
      children
    ) : (
      <>
        {leading ??
          (icon ? <Icon name={icon} size="md" className="shrink-0" /> : null)}
        {title !== undefined ? (
          subtitle !== undefined ? (
            <span className="flex min-w-0 flex-1 flex-col">
              <span
                className={cn(
                  "min-w-0 truncate text-ink",
                  bold && "font-semibold"
                )}
              >
                {title}
              </span>
              <span className="truncate text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle">
                {subtitle}
              </span>
            </span>
          ) : (
            <span
              className={cn(
                "min-w-0 flex-1 truncate text-ink",
                bold && "font-semibold"
              )}
            >
              {title}
            </span>
          )
        ) : null}

        {meta !== undefined ? (
          typeof meta === "string" || typeof meta === "number" ? (
            <span
              className={cn(
                "flex-none text-[length:var(--text-xs)] text-faint",
                hasActions && "group-focus-within:hidden group-hover:hidden",
                hasActions && isHovered && "hidden"
              )}
            >
              {meta}
            </span>
          ) : (
            meta
          )
        ) : null}

        {status === "running" ? (
          <span
            className={cn(
              "inline-flex size-[var(--status)] shrink-0 items-center justify-center",
              hasActions && "group-focus-within:hidden group-hover:hidden",
              hasActions && isHovered && "hidden"
            )}
          >
            <StatusIndicator kind="running" label={statusLabel ?? "Работает"} />
          </span>
        ) : status ? (
          <StatusIndicator
            kind={status}
            label={statusLabel ?? ""}
            className={cn(
              "size-[var(--status)] shrink-0",
              hasActions && "group-focus-within:hidden group-hover:hidden",
              hasActions && isHovered && "hidden"
            )}
          />
        ) : null}
      </>
    );

  // Вложенные кнопки действий запрещены внутри <button>: основное действие
  // рендерим нативной кнопкой-соседом рядом с контейнером действий.
  if (hasActions) {
    return (
      <div className={baseClassName}>
        <button
          type="button"
          onClick={onClick}
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-[var(--space-2)] border-0 bg-transparent p-0 text-left font-sans text-ui-row text-inherit focus-visible:rounded-xs focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring)] focus-visible:outline-accent"
        >
          {primaryContent}
        </button>
        <span
          className={cn(
            "hidden flex-none items-center gap-[var(--space-0-5)] group-focus-within:inline-flex group-hover:inline-flex",
            isHovered && "inline-flex"
          )}
        >
          {resolvedActions}
        </span>
      </div>
    );
  }

  return (
    <button type="button" onClick={onClick} className={baseClassName}>
      {primaryContent}
    </button>
  );
}

export { ListRow, ListSection, type ListRowProps, type ListSectionProps };
