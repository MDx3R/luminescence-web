"use client";

import type { ReactNode } from "react";

import { Icon, type IconName } from "@/components/icon";
import { Chip } from "@/components/ui/chip";
import { IconButton } from "@/components/ui/icon-button";
import { Kbd } from "@/components/ui/kbd";
import { cn } from "@/lib/utils";

export type CommandPaletteItem = {
  id: string;
  icon: IconName;
  label: ReactNode;
  active?: boolean;
  where?: string;
  shortcut?: string;
  onSelect?: () => void;
};

export type CommandPaletteGroup = {
  label: string;
  items: CommandPaletteItem[];
};

type CommandPaletteProps = {
  scope?: { badge: string; label: string; onDismiss?: () => void };
  query: string;
  showCaret?: boolean;
  onClear?: () => void;
  groups: CommandPaletteGroup[];
  className?: string;
};

/** Командная палитра поиска по чатам, документам и действиям (Ctrl + K). */
export function CommandPalette({
  scope,
  query,
  showCaret = false,
  onClear,
  groups,
  className,
}: CommandPaletteProps) {
  return (
    <div
      role="dialog"
      aria-label="Командная палитра"
      className={cn(
        "w-[640px] overflow-hidden rounded-lg bg-surface shadow-[0_0_0_1px_rgba(31,30,29,0.06),var(--shadow-palette)]",
        className
      )}
    >
      <div className="box-content flex h-14 items-center gap-[var(--space-2-5)] border-b border-fill pr-3.5 pl-[18px]">
        <span aria-hidden="true" className="inline-flex text-subtle">
          <Icon name="search" size="lg" />
        </span>
        {scope ? (
          <Chip
            variant="scope"
            badge={scope.badge}
            dismissLabel="Убрать фильтр папки"
            onDismiss={scope.onDismiss}
          >
            {scope.label}
          </Chip>
        ) : null}
        <span className="flex-1 text-ui text-ink">
          {query}
          {showCaret ? (
            <span
              aria-hidden="true"
              className="ml-px inline-block h-[18px] w-px bg-ink align-[-3px]"
            />
          ) : null}
        </span>
        <IconButton
          label="Очистить"
          onClick={onClear}
          className="[&_svg]:size-[var(--icon-md)]"
        >
          <Icon name="close" size="md" />
        </IconButton>
      </div>

      <div className="px-[var(--space-2)] pt-[var(--space-1-5)] pb-[var(--space-2)]">
        {groups.map((group) => (
          <div key={group.label}>
            <div className="px-[var(--space-3)] pt-[var(--space-2-5)] pb-[var(--space-1)] text-[12px] leading-[1.5] text-faint">
              {group.label}
            </div>
            {group.items.map((item) => (
              <div
                key={item.id}
                onClick={item.onSelect}
                className={cn(
                  "flex h-[var(--palette-row-h)] items-center gap-[var(--space-3)] rounded-md px-[var(--space-3)] text-[14px] leading-[1.5] text-ink",
                  item.onSelect && "cursor-pointer",
                  item.active && "bg-fill"
                )}
              >
                <Icon
                  name={item.icon}
                  size="md"
                  className="shrink-0 text-subtle"
                />
                <span>{item.label}</span>
                <span className="flex-1" />
                {item.where ? (
                  <span className="text-[12px] leading-[1.5] text-faint">
                    {item.where}
                  </span>
                ) : null}
                {item.shortcut ? <Kbd>{item.shortcut}</Kbd> : null}
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="flex h-[34px] items-center justify-center gap-[18px] text-[12px] leading-[1.5] text-faint">
        <span>
          <b className="font-semibold text-muted">↑↓</b> навигация
        </span>
        <span>
          <b className="font-semibold text-muted">↵</b> открыть
        </span>
        <span>
          <b className="font-semibold text-muted">Esc</b> отмена
        </span>
        <span>
          <b className="font-semibold text-muted">Backspace</b> искать везде
        </span>
      </div>
    </div>
  );
}
