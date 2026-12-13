"use client";

import type { ReactNode } from "react";

import { IconButton } from "@/components/ui/icon-button";
import { Tile } from "@/components/ui/tile";
import { cn } from "@/shared/lib/utils";
import { Icon, type IconName } from "@/shared/ui/icon";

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
  avatars?: ReactNode;
  actions?: ReactNode;
  className?: string;
};

/** Единая шапка рабочей области (документ, чат, источник, агент). */
function WorkspaceHeader({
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
  avatars,
  actions,
  className,
}: WorkspaceHeaderProps) {
  return (
    <header
      aria-label={ariaLabel}
      className={cn(
        "box-border flex h-[var(--header-h)] w-full shrink-0 items-center gap-[var(--space-1)] border-b border-line bg-bg px-[var(--space-2-5)]",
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
          className="[&_svg]:size-[var(--icon-md)]"
        >
          <Icon name="panel-left" size="md" />
        </IconButton>
      )}

      {title ? (
        <span className="ml-[var(--space-1)] flex min-w-0 flex-1 items-center gap-[var(--space-1-5)] overflow-visible text-ui-row whitespace-nowrap text-ink">
          {breadcrumbs.map((crumb) => (
            <span key={crumb} className="contents">
              <span className="flex-none text-muted">{crumb}</span>
              <span aria-hidden="true" className="flex-none text-faint">
                /
              </span>
            </span>
          ))}
          <span className="inline-flex min-w-0 flex-initial items-center gap-[var(--space-1-5)] overflow-hidden font-medium">
            {icon ? <Icon name={icon} size="lg" className="shrink-0" /> : null}
            {tile ? (
              <Tile
                size={18}
                color={tile.color}
                tint={tile.tint}
                className="text-[length:var(--text-tile-sm)]"
              >
                {tile.letter}
              </Tile>
            ) : null}
            <span className="min-w-0 truncate">{title}</span>
          </span>
          {savedLabel ? (
            <span
              title={savedLabel}
              className="inline-flex flex-none items-center justify-center text-success"
            >
              <Icon name="check" size="md" />
            </span>
          ) : (
            statusSlot
          )}
        </span>
      ) : (
        <span className="flex-1" />
      )}

      {avatars ? (
        <span className="mr-[var(--space-1)] inline-flex flex-none items-center [&>*+*]:-ml-[var(--space-1)] [&>*+*]:shadow-[0_0_0_var(--focus-ring)_var(--bg)]">
          {avatars}
        </span>
      ) : null}

      {actions}
    </header>
  );
}

export { WorkspaceHeader, type WorkspaceHeaderProps };
