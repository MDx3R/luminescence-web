"use client";

import { Fragment, type ReactNode } from "react";

import { cn } from "@/shared/lib/utils";
import { Icon, type IconName } from "@/shared/ui/icon";
import { Kbd } from "@/shared/ui/kbd";
import { ListRow } from "@/shared/ui/list-row";
import {
  Picker,
  PickerGroup,
  PickerRow,
  type PickerKbdHint,
} from "@/shared/ui/picker";
import { Tile, type TileTone } from "@/shared/ui/tile";

export type AgentPickerVariant = "picker" | "select" | "mention";

export interface AgentPickerItem {
  id: string;
  name: string;
  /** Символ плитки агента (используется вместе с tone, если не передан tile). */
  initial?: string;
  tone?: TileTone;
  /** Произвольная плитка агента (должна быть Tile size="md"). */
  tile?: ReactNode;
  sub?: string;
  meta?: string;
  selected?: boolean;
  onSelect?: () => void;
}

export interface AgentPickerGroup {
  title?: string;
  items: readonly AgentPickerItem[];
}

export interface AgentPickerFooterAction {
  icon?: IconName;
  label: string;
  meta?: ReactNode;
  onClick?: () => void;
}

export interface AgentPickerProps {
  variant?: AgentPickerVariant;
  wide?: boolean;
  ariaLabel?: string;
  query?: string;
  onQueryChange?: (value: string) => void;
  searchPlaceholder?: string;
  scrollable?: boolean;
  emptyText?: ReactNode;
  groups: readonly AgentPickerGroup[];
  footerActions?: readonly AgentPickerFooterAction[];
  kbdHints?: PickerKbdHint[];
  onSelect?: (id: string) => void;
  className?: string;
}

/** Поповер выбора оркестратора или упоминания @агента поверх универсального Picker. */
export function AgentPicker({
  variant = "picker",
  wide = false,
  ariaLabel = "Выбор агента",
  query = "",
  onQueryChange,
  searchPlaceholder = "Найти агента…",
  scrollable = false,
  emptyText = "Ничего не нашлось",
  groups,
  footerActions,
  kbdHints,
  onSelect,
  className,
}: AgentPickerProps) {
  const isSelect = variant === "select";
  const isMention = variant === "mention";
  const hasItems = groups.some((group) => group.items.length > 0);

  const resolvedFooterActions =
    footerActions && footerActions.length > 0 ? footerActions : null;
  const resolvedKbdHints =
    !resolvedFooterActions && kbdHints && kbdHints.length > 0 ? kbdHints : null;

  return (
    <Picker
      variant={isMention ? "mention" : wide ? "wide" : "picker"}
      role={isSelect || isMention ? "listbox" : "menu"}
      aria-label={ariaLabel}
      search={
        !isSelect && !isMention && onQueryChange !== undefined
          ? {
              value: query,
              onChange: onQueryChange,
              placeholder: searchPlaceholder,
              ariaLabel: searchPlaceholder,
            }
          : undefined
      }
      scrollable={scrollable}
      empty={!hasItems}
      emptyText={emptyText}
      footer={
        resolvedFooterActions
          ? resolvedFooterActions.map((action, index) => (
              <ListRow
                key={`${action.label}-${index}`}
                leading={
                  action.icon ? (
                    <Icon
                      name={action.icon}
                      size="md"
                      className="shrink-0"
                      aria-hidden
                    />
                  ) : undefined
                }
                title={action.label}
                meta={action.meta}
                onClick={action.onClick}
                className="py-[var(--space-1-5)]"
              />
            ))
          : resolvedKbdHints
            ? resolvedKbdHints.map((hint, index) => (
                <Fragment key={hint.key ?? `${hint.label}-${index}`}>
                  {hint.key ? <Kbd>{hint.key}</Kbd> : null}
                  {hint.label}
                </Fragment>
              ))
            : undefined
      }
      footerStack={Boolean(resolvedFooterActions)}
      footerClassName={
        resolvedKbdHints
          ? "px-[var(--space-3)] py-[var(--space-1-5)] text-[length:var(--text-xs)] text-subtle"
          : undefined
      }
      className={cn(isMention && "w-[var(--dialog-w)]", className)}
    >
      {groups.map((group, groupIndex) => {
        const rows = group.items.map((item) => {
          const leadingTile =
            item.tile ??
            (item.initial ? (
              <Tile size="md" tone={item.tone ?? "accent"}>
                {item.initial}
              </Tile>
            ) : undefined);

          return (
            <PickerRow
              key={item.id}
              selection="single"
              listbox={isSelect || isMention}
              selected={item.selected}
              leading={leadingTile}
              title={item.name}
              subtitle={item.sub}
              meta={
                isMention && item.meta ? (
                  <span className="whitespace-nowrap text-subtle">
                    {item.meta}
                  </span>
                ) : (
                  item.meta
                )
              }
              className="gap-[var(--space-2-5)]"
              onSelect={() => {
                item.onSelect?.();
                onSelect?.(item.id);
              }}
            />
          );
        });

        if (group.title !== undefined) {
          return (
            <PickerGroup
              key={group.title || `group-${groupIndex}`}
              title={group.title}
            >
              {rows}
            </PickerGroup>
          );
        }

        return <Fragment key={`group-${groupIndex}`}>{rows}</Fragment>;
      })}
    </Picker>
  );
}
