"use client";

import type { ReactNode, RefObject } from "react";

import { Icon } from "@/components/icon";
import { Tile } from "@/components/ui/tile";
import { cn } from "@/lib/utils";

type PickerSwitcherTriggerProps = {
  buttonRef?: RefObject<HTMLButtonElement | null>;
  letter: string;
  title: string;
  color: string;
  tint: string;
  expanded?: boolean;
  label: string;
  onClick?: () => void;
  className?: string;
};

/** Кнопка-переключатель сущности (папки) в шапке или панели. */
export function PickerSwitcherTrigger({
  buttonRef,
  letter,
  title,
  color,
  tint,
  expanded = false,
  label,
  onClick,
  className,
}: PickerSwitcherTriggerProps) {
  return (
    <button
      ref={buttonRef}
      type="button"
      aria-expanded={expanded}
      aria-label={label}
      onClick={onClick}
      className={cn(
        "inline-flex h-[var(--row-h)] cursor-pointer items-center gap-[var(--space-2)] rounded-[7px] border-0 bg-hover px-[var(--space-1-5)] text-left text-ink",
        className
      )}
    >
      <Tile size={20} color={color} tint={tint} radius="check">
        {letter}
      </Tile>
      <b className="text-ui-title">{title}</b>
      <Icon name="chevron-down" size="sm" className="text-subtle" />
    </button>
  );
}

type PickerPanelProps = {
  label: string;
  query: string;
  onQueryChange?: (query: string) => void;
  placeholder: string;
  searchLabel: string;
  footer?: ReactNode;
  footerAlign?: "start" | "end";
  children: ReactNode;
  className?: string;
};

/** Общий поповер выбора с поиском, списком и нижней панелью действий. */
export function PickerPanel({
  label,
  query,
  onQueryChange,
  placeholder,
  searchLabel,
  footer,
  footerAlign = "start",
  children,
  className,
}: PickerPanelProps) {
  return (
    <div
      role="listbox"
      aria-label={label}
      className={cn(
        "flex w-[var(--sidebar-w)] flex-col overflow-hidden rounded-lg border border-line-strong bg-surface shadow-pop",
        className
      )}
    >
      <div className="box-content flex h-[var(--palette-row-h)] shrink-0 items-center gap-[var(--space-2)] border-b border-line px-[var(--space-3)]">
        <Icon name="search" size="md" className="shrink-0 text-subtle" />
        <input
          value={query}
          onChange={(event) => onQueryChange?.(event.target.value)}
          placeholder={placeholder}
          aria-label={searchLabel}
          className="min-w-0 flex-1 border-0 bg-transparent px-[2px] py-px text-ui text-ink outline-none placeholder:text-faint"
        />
      </div>
      <div className="px-[var(--space-1-5)] pt-[2px] pb-[var(--space-1-5)]">
        {children}
      </div>
      {footer ? (
        <div
          className={cn(
            "flex items-center gap-[var(--space-2)] border-t border-line p-[var(--space-1-5)]",
            footerAlign === "end" && "justify-end"
          )}
        >
          {footer}
        </div>
      ) : null}
    </div>
  );
}

/** Заголовок группы в пикере. */
export function PickerGroup({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "px-[var(--space-2)] pt-[var(--space-2-5)] pb-[var(--space-1)] text-[12px] leading-[1.35] text-faint",
        className
      )}
    >
      {children}
    </div>
  );
}

/** Пустое состояние поиска в пикере. */
export function PickerEmpty({
  children = "Ничего не нашлось",
  className,
}: {
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "px-[var(--space-2-5)] py-3.5 text-ui-row text-subtle",
        className
      )}
    >
      {children}
    </div>
  );
}
