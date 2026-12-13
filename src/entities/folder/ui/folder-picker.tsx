"use client";

import { Fragment, type KeyboardEvent, type ReactNode } from "react";

import type { FolderTone } from "@/entities/folder/model/types";
import { cn } from "@/shared/lib/utils";
import { Icon } from "@/shared/ui/icon";
import { IconButton } from "@/shared/ui/icon-button";
import { Picker, PickerGroup, PickerRow } from "@/shared/ui/picker";
import { StatusIndicator } from "@/shared/ui/status-indicator";
import { Tile } from "@/shared/ui/tile";

export type FolderPickerStatus =
  "running" | "unread" | "new" | "wait" | "waiting" | "error";

export interface FolderPickerItem {
  id?: string;
  name: string;
  initials?: string;
  tone?: FolderTone;
  tile?: ReactNode;
  loose?: boolean;
  active?: boolean;
  status?: FolderPickerStatus;
  waitCount?: number;
  waitTip?: string;
  canPin?: boolean;
  pinned?: boolean;
  onPin?: () => void;
  onMenu?: () => void;
  onSelect?: () => void;
}

export interface FolderPickerGroup {
  title?: ReactNode;
  items: FolderPickerItem[];
}

export interface FolderPickerFooterAction {
  label: string;
  hint?: ReactNode;
  onClick?: () => void;
}

export interface FolderPickerProps {
  ariaLabel?: string;
  query?: string;
  searchPlaceholder?: string;
  onQueryChange?: (value: string) => void;
  onKeyDown?: (event: KeyboardEvent<HTMLInputElement>) => void;
  groups?: FolderPickerGroup[];
  emptyText?: ReactNode;
  footerAction?: FolderPickerFooterAction;
  className?: string;
}

function renderStatus(item: FolderPickerItem): ReactNode {
  if (item.status === "running") {
    return <StatusIndicator status="working" wrapped />;
  }
  if (item.status === "unread" || item.status === "new") {
    return <StatusIndicator status="new" />;
  }
  if (item.status === "wait" || item.status === "waiting") {
    return (
      <span
        role="status"
        aria-label={item.waitTip ?? "Ждёт вас"}
        className="inline-flex shrink-0 items-center gap-[var(--space-1)]"
      >
        <StatusIndicator status="dot-wait" decorative />
        {item.waitCount ? (
          <span className="text-[length:var(--text-xs)] text-faint">
            {item.waitCount}
          </span>
        ) : null}
      </span>
    );
  }
  if (item.status === "error") {
    return <StatusIndicator status="error" />;
  }
  return null;
}

function FolderPickerRow({ item }: { item: FolderPickerItem }) {
  const leading = item.loose ? (
    <span
      aria-hidden="true"
      className="box-border inline-flex size-[var(--tile-24)] shrink-0 items-center justify-center rounded-sm border border-dashed border-line-control text-subtle"
    >
      <Icon name="chat" size="md" />
    </span>
  ) : (
    (item.tile ?? (
      <Tile size="md" tone={item.tone ?? "folder"}>
        {item.initials ?? item.name.slice(0, 1)}
      </Tile>
    ))
  );

  const statusNode = renderStatus(item);
  const hasActions = Boolean(item.canPin || item.onMenu);
  const rowGap = item.loose ? "gap-[var(--space-2)]" : "gap-[var(--space-2-5)]";

  if (!hasActions) {
    return (
      <button
        type="button"
        aria-current={item.active ? "true" : undefined}
        onClick={item.onSelect}
        className={cn(
          "box-border flex min-h-[var(--row-h)] w-full cursor-pointer items-center rounded-sm border-0 bg-transparent px-[var(--space-2)] py-[var(--space-1-5)] text-left text-ui-row text-subtle outline-none hover:bg-hover focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring)] focus-visible:outline-accent",
          rowGap,
          item.active && "bg-selected text-ink hover:bg-selected"
        )}
      >
        {leading}
        <span className="min-w-0 flex-1 truncate text-ink">{item.name}</span>
        {statusNode}
      </button>
    );
  }

  return (
    <div
      className={cn(
        "group box-border flex min-h-[var(--row-h)] w-full items-center rounded-sm px-[var(--space-2)] py-[var(--space-1-5)] text-left text-ui-row text-subtle",
        rowGap,
        item.active ? "bg-selected text-ink" : "hover:bg-hover"
      )}
    >
      <button
        type="button"
        aria-current={item.active ? "true" : undefined}
        onClick={item.onSelect}
        className={cn(
          "flex min-w-0 flex-1 cursor-pointer items-center border-0 bg-transparent p-0 text-left font-sans text-ui-row text-inherit outline-none focus-visible:rounded-xs focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring)] focus-visible:outline-accent",
          rowGap
        )}
      >
        {leading}
        <span className="min-w-0 flex-1 truncate text-ink">{item.name}</span>
      </button>

      {statusNode ? (
        <span className="inline-flex shrink-0 items-center group-focus-within:hidden group-hover:hidden">
          {statusNode}
        </span>
      ) : null}

      <span className="hidden flex-none items-center gap-[var(--space-0-5)] group-focus-within:inline-flex group-hover:inline-flex">
        {item.canPin ? (
          <IconButton
            size="sm"
            active={Boolean(item.pinned)}
            label={item.pinned ? "Открепить" : "Закрепить"}
            tooltip={false}
            onClick={(event) => {
              event.stopPropagation();
              item.onPin?.();
            }}
          >
            <Icon name={item.pinned ? "pin-off" : "pin"} size="md" />
          </IconButton>
        ) : null}
        {item.onMenu ? (
          <IconButton
            size="sm"
            label="Действия"
            tooltip={false}
            onClick={(event) => {
              event.stopPropagation();
              item.onMenu?.();
            }}
          >
            <Icon name="ellipsis" size="md" />
          </IconButton>
        ) : null}
      </span>
    </div>
  );
}

/** Поповер выбора папки на базе универсального `Picker`. */
export function FolderPicker({
  ariaLabel = "Выбор папки",
  query,
  searchPlaceholder = "Найти папку…",
  onQueryChange,
  onKeyDown,
  groups = [],
  emptyText = "Ничего не нашлось",
  footerAction,
  className,
}: FolderPickerProps) {
  const hasItems = groups.some((group) => group.items.length > 0);

  return (
    <Picker
      role="dialog"
      aria-label={ariaLabel}
      className={className}
      search={{
        value: query,
        onChange: onQueryChange,
        onKeyDown,
        placeholder: searchPlaceholder,
        ariaLabel: searchPlaceholder,
      }}
      empty={!hasItems}
      emptyText={emptyText}
      footerStack
      footer={
        footerAction ? (
          <PickerRow
            leading={
              <Icon name="plus" size="md" className="shrink-0" aria-hidden />
            }
            title={footerAction.label}
            trailing={
              footerAction.hint ? (
                <span className="ml-auto text-[length:var(--text-xs)] leading-[var(--leading-snug)] whitespace-nowrap text-faint [&_b]:font-semibold [&_b]:text-muted">
                  {footerAction.hint}
                </span>
              ) : null
            }
            onClick={footerAction.onClick}
          />
        ) : undefined
      }
    >
      {groups.map((group, groupIndex) => {
        const rows = group.items.map((item, itemIndex) => (
          <FolderPickerRow key={item.id ?? itemIndex} item={item} />
        ));
        if (group.title !== undefined) {
          return (
            <PickerGroup key={groupIndex} title={group.title}>
              {rows}
            </PickerGroup>
          );
        }
        return <Fragment key={groupIndex}>{rows}</Fragment>;
      })}
    </Picker>
  );
}
