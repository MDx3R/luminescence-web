"use client";

import type { ReactNode } from "react";

import { Icon, type IconName } from "@/components/icon";
import { IconButton } from "@/components/ui/icon-button";
import { Tile } from "@/components/ui/tile";
import { cn } from "@/lib/utils";

type WorkspaceHeaderProps = {
  ariaLabel: string;
  sidebarOpen?: boolean;
  onToggleSidebar?: () => void;
  sidebarToggle?: ReactNode;
  breadcrumbs?: readonly string[];
  icon?: IconName;
  tile?: { letter: string; color: string; tint: string };
  title: string;
  savedLabel?: string;
  statusSlot?: ReactNode;
  actions?: ReactNode;
  className?: string;
};

/** Единая шапка рабочей области (документ, чат, источник, пресет). */
export function WorkspaceHeader({
  ariaLabel,
  sidebarOpen = true,
  onToggleSidebar,
  sidebarToggle,
  breadcrumbs = [],
  icon,
  tile,
  title,
  savedLabel,
  statusSlot,
  actions,
  className,
}: WorkspaceHeaderProps) {
  return (
    <header
      aria-label={ariaLabel}
      className={cn(
        "box-border flex h-[var(--rail-w)] w-full shrink-0 items-center gap-[var(--space-1)] border-b border-hover bg-bg px-[var(--space-2-5)]",
        className
      )}
    >
      {sidebarToggle ?? (
        <IconButton
          size="md"
          label={sidebarOpen ? "Скрыть панель" : "Показать панель"}
          tooltip={
            sidebarOpen
              ? "Скрыть панель · Ctrl + \\"
              : "Показать панель · Ctrl + \\"
          }
          onClick={onToggleSidebar}
        >
          <Icon name="panel-left" size="lg" />
        </IconButton>
      )}

      {title ? (
        <span className="ml-[var(--space-1)] inline-flex min-w-0 items-center overflow-hidden text-[16px] leading-[1.4] whitespace-nowrap">
          {breadcrumbs.map((crumb) => (
            <span key={crumb} className="contents">
              <span className="text-subtle">{crumb}</span>
              <i aria-hidden="true" className="mx-[var(--space-2)] not-italic text-faint">
                /
              </i>
            </span>
          ))}
          <span className="inline-flex min-w-0 items-center gap-[var(--space-2)]">
            {icon ? (
              <span className="inline-flex shrink-0 text-muted">
                <Icon name={icon} size="lg" />
              </span>
            ) : null}
            {tile ? (
              <Tile size={18} color={tile.color} tint={tile.tint}>
                {tile.letter}
              </Tile>
            ) : null}
            <b className="min-w-0 truncate font-medium text-ink">{title}</b>
          </span>
        </span>
      ) : null}

      {savedLabel ? (
        <span
          title={savedLabel}
          className="ml-[6px] inline-flex shrink-0 text-success"
        >
          <Icon name="check" size="md" />
        </span>
      ) : (
        statusSlot
      )}

      <span className="flex-1" />

      {actions}
    </header>
  );
}
