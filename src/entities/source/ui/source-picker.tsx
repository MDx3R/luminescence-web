"use client";

import type { ReactNode } from "react";

import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { Icon, type IconName } from "@/shared/ui/icon";
import {
  Picker,
  PickerEmpty,
  PickerGroup,
  type PickerKbdHint,
  PickerRow,
} from "@/shared/ui/picker";
import { Tile, type TileTone } from "@/shared/ui/tile";

export interface SourcePickerLockedRow {
  tile?: ReactNode;
  icon?: IconName;
  title: ReactNode;
  sub?: ReactNode;
  tip?: string;
}

export type SourcePickerLeadTone = TileTone | "web";

export interface SourcePickerItem {
  id?: string;
  tile?: ReactNode;
  lead?: IconName;
  leadTone?: SourcePickerLeadTone;
  name: ReactNode;
  sub?: ReactNode;
  meta?: ReactNode;
  checked?: boolean;
  implied?: boolean;
  impliedTip?: string;
  onToggle?: () => void;
  onSelect?: () => void;
}

export interface SourcePickerSection {
  title?: ReactNode;
  items: SourcePickerItem[];
}

export interface SourcePickerProps {
  variant?: "default" | "mention";
  ariaLabel?: string;
  query?: string;
  searchPlaceholder?: string;
  onQueryChange?: (value: string) => void;
  modeTabs?: ReactNode;
  tagFilters?: string[];
  activeTag?: string | null;
  onTagFilter?: (tag: string | null) => void;
  lockedRows?: SourcePickerLockedRow[];
  sections?: SourcePickerSection[];
  emptyText?: ReactNode;
  footerNote?: ReactNode;
  onClear?: () => void;
  onDone?: () => void;
  kbdHints?: PickerKbdHint[];
  className?: string;
}

/** Декоративный флажок внутри кнопки `menuitemcheckbox` (высота слота `--row-h`, как у `.checkbox` в DS). */
function DecorativeCheckbox({
  checked,
  mixed,
}: {
  checked: boolean;
  mixed: boolean;
}) {
  return (
    <span
      aria-hidden="true"
      className="inline-flex h-[var(--row-h)] shrink-0 items-center"
    >
      <span
        className={cn(
          "box-border inline-flex size-[var(--icon-md)] shrink-0 items-center justify-center rounded-[var(--radius-check)] border-[length:var(--check-border)]",
          mixed
            ? "border-check-via-line bg-check-via text-accent"
            : checked
              ? "border-accent bg-accent text-surface"
              : "border-line-check bg-surface text-transparent"
        )}
      >
        {mixed ? (
          <Icon name="minus" size="12" aria-hidden />
        ) : checked ? (
          <Icon name="check" size="12" aria-hidden />
        ) : null}
      </span>
    </span>
  );
}

/** Поповер выбора баз знаний и источников (`default`) или быстрой вставки (`mention`). */
export function SourcePicker({
  variant = "default",
  ariaLabel = "Источники",
  query = "",
  searchPlaceholder = "Найти источник…",
  onQueryChange,
  modeTabs,
  tagFilters,
  activeTag = null,
  onTagFilter,
  lockedRows = [],
  sections = [],
  emptyText = "Ничего не нашлось",
  footerNote,
  onClear,
  onDone,
  kbdHints,
  className,
}: SourcePickerProps) {
  const isMention = variant === "mention";
  const hasItems = sections.some((section) => section.items.length > 0);
  const visibleLockedRows = activeTag ? [] : lockedRows;

  const tagBarEl =
    !isMention && tagFilters && tagFilters.length > 0 ? (
      <div className="flex items-center justify-between gap-[var(--space-2)] px-[var(--space-1)] py-[var(--space-0-5)]">
        <div
          className="flex min-w-0 flex-wrap items-center gap-[var(--space-1)]"
          role="group"
          aria-label="Фильтр по тегам"
        >
          <button
            type="button"
            aria-pressed={!activeTag}
            onClick={onTagFilter ? () => onTagFilter(null) : undefined}
            className={cn(
              "inline-flex h-[var(--tile-24)] flex-none cursor-pointer items-center justify-center rounded-pill border px-[var(--space-2-5)] font-[inherit] text-[length:var(--text-xs)] leading-[var(--leading-none)] font-medium whitespace-nowrap",
              !activeTag
                ? "border-ink bg-ink text-on-ink"
                : "border-transparent bg-fill text-muted hover:bg-hover hover:text-ink"
            )}
          >
            Все
          </button>
          {tagFilters.map((tag) => {
            const on = activeTag === tag;
            return (
              <button
                key={tag}
                type="button"
                aria-pressed={on}
                onClick={
                  onTagFilter ? () => onTagFilter(on ? null : tag) : undefined
                }
                className={cn(
                  "inline-flex h-[var(--tile-24)] flex-none cursor-pointer items-center justify-center rounded-pill border px-[var(--space-2-5)] font-[inherit] text-[length:var(--text-xs)] leading-[var(--leading-none)] font-medium whitespace-nowrap",
                  on
                    ? "border-tag bg-tag text-on-ink"
                    : "border-transparent bg-tag-tint text-tag hover:border-tag"
                )}
              >
                {tag}
              </button>
            );
          })}
        </div>
      </div>
    ) : null;

  const headerEl =
    !isMention && (modeTabs || tagBarEl) ? (
      <>
        {modeTabs ?? null}
        {tagBarEl}
      </>
    ) : null;

  const footerEl =
    !isMention && (footerNote || onClear || onDone) ? (
      <>
        {footerNote ? (
          <span className="min-w-0 flex-1 pl-[var(--space-2)] text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle">
            {footerNote}
          </span>
        ) : null}
        {onClear ? (
          <Button variant="ghost" size="sm" onClick={onClear}>
            Сбросить
          </Button>
        ) : null}
        {onDone ? (
          <Button variant="primary" size="sm" onClick={onDone}>
            Готово
          </Button>
        ) : null}
      </>
    ) : null;

  return (
    <Picker
      variant={isMention ? "mention" : "picker"}
      role={isMention ? "listbox" : "dialog"}
      aria-label={ariaLabel}
      className={cn(
        isMention ? "w-[var(--dialog-w)]" : "w-[var(--chat-panel-w)]",
        className
      )}
      bodyClassName={
        isMention
          ? undefined
          : "max-h-[calc(var(--space-10)*10)] overflow-y-auto"
      }
      bodyRole={isMention ? undefined : "menu"}
      search={
        !isMention && onQueryChange !== undefined
          ? {
              value: query,
              onChange: onQueryChange,
              placeholder: searchPlaceholder,
              ariaLabel: searchPlaceholder,
            }
          : undefined
      }
      header={headerEl}
      footer={footerEl}
      kbdHints={isMention ? kbdHints : undefined}
    >
      {visibleLockedRows.map((row, index) => (
        <PickerRow
          key={`locked-${index}`}
          selection="locked"
          leading={row.tile ?? <Icon name={row.icon ?? "lock"} size="md" />}
          title={row.title}
          subtitle={row.sub}
          className="gap-[var(--space-2-5)]"
        />
      ))}

      {hasItems ? (
        sections.map((section, sectionIndex) => (
          <PickerGroup key={sectionIndex} title={section.title}>
            {section.items.map((item, itemIndex) => {
              const leading = item.lead ? (
                <Tile
                  size="md"
                  tone={
                    item.leadTone === "web"
                      ? "info"
                      : (item.leadTone ?? "neutral")
                  }
                  icon={item.lead}
                />
              ) : (
                item.tile
              );

              return (
                <PickerRow
                  key={item.id ?? itemIndex}
                  selection={isMention ? "none" : "multi"}
                  checked={Boolean(item.checked)}
                  leading={leading}
                  title={item.name}
                  subtitle={item.sub}
                  meta={isMention ? undefined : item.meta}
                  trailing={
                    isMention ? (
                      item.meta ? (
                        <span className="shrink-0 text-[length:var(--text-xs)] whitespace-nowrap text-subtle">
                          {item.meta}
                        </span>
                      ) : null
                    ) : (
                      <DecorativeCheckbox
                        checked={Boolean(item.checked)}
                        mixed={Boolean(item.implied)}
                      />
                    )
                  }
                  className="gap-[var(--space-2-5)]"
                  onClick={item.onToggle ?? item.onSelect}
                />
              );
            })}
          </PickerGroup>
        ))
      ) : visibleLockedRows.length === 0 ? (
        <PickerEmpty>{emptyText}</PickerEmpty>
      ) : null}
    </Picker>
  );
}
