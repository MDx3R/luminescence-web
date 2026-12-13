"use client";

import type { ComponentProps, KeyboardEvent, ReactNode } from "react";

import { cn } from "@/shared/lib/utils";
import { Icon, type IconName } from "@/shared/ui/icon";

export type CommandPaletteScope = {
  /** Плитка области в каноническом контракте DS. */
  tile?: ReactNode;
  /** Буквенная метка области (legacy-алиас). */
  badge?: string;
  label: string;
  removeTip?: string;
  onRemove?: () => void;
  /** Legacy-алиас для `onRemove`. */
  onDismiss?: () => void;
};

export type CommandPaletteItem = {
  id: string;
  icon: IconName;
  /** Заголовок строки (канонический DS-проп). */
  title?: ReactNode;
  /** Legacy-алиас для `title`. */
  label?: ReactNode;
  active?: boolean;
  /** Мета-подпись справа (канонический DS-проп). */
  meta?: ReactNode;
  /** Legacy-алиас для `meta`. */
  where?: string;
  /** Сочетание клавиш справа (канонический DS-проп). */
  kbd?: string;
  /** Legacy-алиас для `kbd`. */
  shortcut?: string;
  onSelect?: () => void;
  onHover?: () => void;
};

export type CommandPaletteGroup = {
  /** Заголовок группы (канонический DS-проп). */
  title?: string;
  /** Legacy-алиас для `title`. */
  label?: string;
  items: CommandPaletteItem[];
};

export type CommandPaletteProps = Omit<ComponentProps<"div">, "children"> & {
  open?: boolean;
  scope?: CommandPaletteScope;
  query: string;
  placeholder?: string;
  showCaret?: boolean;
  onQueryChange?: (value: string) => void;
  onKeyDown?: (event: KeyboardEvent<HTMLInputElement>) => void;
  onClear?: () => void;
  groups: CommandPaletteGroup[];
  emptyText?: ReactNode;
  footerHints?: ReactNode;
};

/** Командная палитра поиска по чатам, документам и действиям (Ctrl + K). */
export function CommandPalette({
  open = true,
  scope,
  query,
  placeholder = "Поиск и команды…",
  showCaret: _showCaret,
  onQueryChange,
  onKeyDown,
  onClear,
  groups,
  emptyText = "Ничего не нашлось",
  footerHints,
  className,
  "aria-label": ariaLabel = "Поиск и команды",
  ...props
}: CommandPaletteProps) {
  if (!open) return null;

  const hasItems = groups.some((group) => group.items.length > 0);
  const handleRemoveScope = scope?.onRemove ?? scope?.onDismiss;

  return (
    <div
      role="dialog"
      aria-label={ariaLabel}
      data-slot="command-palette"
      className={cn(
        "box-border w-[var(--palette-w)] max-w-full overflow-hidden rounded-lg border border-line-strong bg-surface shadow-palette",
        className
      )}
      {...props}
    >
      <div className="box-content flex h-[var(--space-14)] shrink-0 items-center gap-[var(--space-2-5)] border-b border-line pr-[var(--space-3)] pl-[var(--space-4)]">
        <Icon
          name="search"
          size="lg"
          className="shrink-0 text-subtle"
          aria-hidden
        />
        {scope ? (
          <span
            className={cn(
              "inline-flex h-[var(--seg-h)] items-center gap-[var(--space-1-5)] rounded-pill bg-fill px-[var(--space-2)] text-[length:var(--text-sm)] font-medium whitespace-nowrap text-ink",
              (scope.tile || scope.badge) && "pl-[var(--space-1)]",
              handleRemoveScope && "pr-[var(--space-1)]"
            )}
          >
            {scope.tile ??
              (scope.badge ? (
                <span className="inline-flex size-[var(--tile-18)] shrink-0 items-center justify-center rounded-check bg-success-tint text-[length:var(--text-tile-sm)] leading-[var(--leading-none)] font-semibold text-success">
                  {scope.badge}
                </span>
              ) : null)}
            {scope.label}
            {handleRemoveScope ? (
              <button
                type="button"
                aria-label={scope.removeTip ?? "Убрать фильтр"}
                onClick={handleRemoveScope}
                className="inline-flex size-[var(--tile-18)] cursor-pointer items-center justify-center rounded-pill border-0 bg-transparent p-0 text-subtle"
              >
                <Icon name="close" size="xs" aria-hidden />
              </button>
            ) : null}
          </span>
        ) : null}
        <input
          type="text"
          value={query}
          placeholder={placeholder}
          onChange={
            onQueryChange
              ? (event) => onQueryChange(event.target.value)
              : undefined
          }
          onKeyDown={onKeyDown}
          readOnly={!onQueryChange}
          aria-label={ariaLabel}
          className="min-w-0 flex-1 border-0 bg-transparent px-[var(--space-0-5)] py-px text-[length:var(--text-base)] text-ink outline-none placeholder:text-faint"
        />
        {query && onClear ? (
          <button
            type="button"
            aria-label="Очистить"
            onClick={onClear}
            className="inline-flex size-[var(--seg-h)] shrink-0 cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0 text-muted hover:bg-hover hover:text-ink"
          >
            <Icon name="close" size="sm" aria-hidden />
          </button>
        ) : null}
      </div>

      <div
        role="listbox"
        aria-label="Результаты поиска"
        className="flex max-h-[calc(var(--space-10)*10)] flex-col overflow-y-auto px-[var(--space-2)] pt-[var(--space-1-5)] pb-[var(--space-2)] [&_mark]:rounded-xs [&_mark]:bg-highlight [&_mark]:text-inherit"
      >
        {hasItems ? (
          groups.map((group, groupIndex) => {
            const groupTitle = group.title ?? group.label;
            return (
              <div key={groupTitle ?? `group-${groupIndex}`}>
                {groupTitle ? (
                  <div className="px-[var(--space-3)] pt-[var(--space-2-5)] pb-[var(--space-1)] text-[length:var(--text-xs)] leading-[var(--leading-snug)] font-medium text-subtle">
                    {groupTitle}
                  </div>
                ) : null}
                {group.items.map((item) => {
                  const itemTitle = item.title ?? item.label;
                  const itemMeta = item.meta ?? item.where;
                  const itemKbd = item.kbd ?? item.shortcut;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="option"
                      aria-selected={Boolean(item.active)}
                      onClick={item.onSelect}
                      onMouseEnter={item.onHover}
                      className={cn(
                        "box-border flex min-h-[var(--palette-row-h)] w-full cursor-pointer items-center gap-[var(--space-2-5)] rounded-md border-0 bg-transparent px-[var(--space-3)] text-left text-ui-row text-subtle outline-none hover:bg-hover",
                        item.active && "bg-fill text-ink hover:bg-fill"
                      )}
                    >
                      <Icon
                        name={item.icon}
                        size="md"
                        className={cn(
                          "shrink-0",
                          item.active ? "text-ink" : "text-subtle"
                        )}
                        aria-hidden
                      />
                      <span className="min-w-0 flex-1 truncate text-ink">
                        {itemTitle}
                      </span>
                      {itemMeta ? (
                        <span className="shrink-0 text-[length:var(--text-xs)] text-faint">
                          {itemMeta}
                        </span>
                      ) : null}
                      {itemKbd ? (
                        <kbd className="inline-flex h-[var(--status)] shrink-0 items-center rounded-pill border-0 bg-hover px-[var(--space-2)] font-sans text-[length:var(--text-xs)] leading-[var(--leading-none)] font-medium whitespace-nowrap text-muted">
                          {itemKbd}
                        </kbd>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            );
          })
        ) : (
          <div className="px-[var(--space-2)] py-[var(--space-2-5)] text-ui-row text-subtle">
            {emptyText}
          </div>
        )}
      </div>

      <div className="box-content flex h-[var(--control-lg)] items-center justify-center gap-[var(--space-4)] border-t border-line text-[length:var(--text-xs)] text-subtle">
        {footerHints ?? (
          <>
            <span>
              <b className="font-semibold text-muted">↑↓</b> навигация
            </span>
            <span>
              <b className="font-semibold text-muted">↵</b> открыть
            </span>
            <span>
              <b className="font-semibold text-muted">Esc</b> отмена
            </span>
            {scope ? (
              <span>
                <b className="font-semibold text-muted">Backspace</b> искать
                везде
              </span>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
