"use client";

import { Icon } from "@/components/icon";
import {
  StatusIndicator,
  type StatusIndicatorKind,
} from "@/components/ui/status-indicator";
import { Tile } from "@/components/ui/tile";
import { cn } from "@/lib/utils";

export type FolderPickerItem = {
  id: string;
  name: string;
  letter: string;
  color: string;
  tint: string;
  pinned?: boolean;
  selected?: boolean;
  hovered?: boolean;
  menuOpen?: boolean;
  status?: StatusIndicatorKind;
};

type FolderPickerProps = {
  query: string;
  onQueryChange?: (query: string) => void;
  pinned: FolderPickerItem[];
  recent: FolderPickerItem[];
  onSelect?: (id: string | null) => void;
  onPinToggle?: (id: string) => void;
  onAction?: (id: string, action: "pin" | "rename" | "settings" | "delete") => void;
  onCreate?: () => void;
  className?: string;
};

/** Поповер выбора и управления папками с поиском и контекстным меню. */
export function FolderPicker({
  query,
  onQueryChange,
  pinned,
  recent,
  onSelect,
  onPinToggle,
  onAction,
  onCreate,
  className,
}: FolderPickerProps) {
  return (
    <div
      role="dialog"
      aria-label="Выбор папки"
      className={cn(
        "flex w-[var(--sidebar-w)] flex-col rounded-lg border border-line-strong bg-surface shadow-pop",
        className
      )}
    >
      <label className="box-content flex h-[var(--palette-row-h)] items-center gap-[var(--space-2)] border-b border-line px-[var(--space-3)]">
        <Icon name="search" size="md" className="shrink-0 text-subtle" />
        <input
          value={query}
          onChange={(event) => onQueryChange?.(event.target.value)}
          placeholder="Найти папку…"
          aria-label="Найти папку"
          className="min-w-0 flex-1 border-0 bg-transparent px-[2px] py-px text-ui text-ink outline-none placeholder:text-faint"
        />
      </label>

      <div className="flex flex-col px-[var(--space-1-5)] pt-[var(--space-1)] pb-[var(--space-1-5)]">
        <div className="relative flex items-center">
          <button
            type="button"
            onClick={() => onSelect?.(null)}
            className="flex h-[var(--row-h)] w-full cursor-pointer items-center gap-[var(--space-2)] rounded-[7px] border-0 bg-transparent px-[var(--space-2)] text-left text-ui-row text-ink hover:bg-hover"
          >
            <span
              aria-hidden="true"
              className="flex size-5 shrink-0 items-center justify-center rounded-[5px] border border-dashed border-line-control text-subtle"
            >
              <Icon name="chat" size="sm" />
            </span>
            <span className="min-w-0 flex-1 truncate">Без папки</span>
          </button>
        </div>

        {pinned.length > 0 ? (
          <>
            <div className="flex items-center px-[var(--space-2)] pt-[var(--space-2)] pb-[3px] text-[12px] leading-[1.35] text-faint">
              <span className="flex-1">Закреплённые</span>
            </div>
            {pinned.map((item) => (
              <FolderRow
                key={item.id}
                item={item}
                onSelect={onSelect}
                onPinToggle={onPinToggle}
                onAction={onAction}
              />
            ))}
          </>
        ) : null}

        {recent.length > 0 ? (
          <>
            <div className="flex items-center px-[var(--space-2)] pt-[var(--space-2)] pb-[3px] text-[12px] leading-[1.35] text-faint">
              <span className="flex-1">Недавние</span>
            </div>
            {recent.map((item) => (
              <FolderRow
                key={item.id}
                item={item}
                onSelect={onSelect}
                onPinToggle={onPinToggle}
                onAction={onAction}
              />
            ))}
          </>
        ) : null}
      </div>

      <div className="flex items-center gap-[var(--space-2)] border-t border-line p-[var(--space-1-5)]">
        <button
          type="button"
          onClick={onCreate}
          className="flex h-[var(--row-h)] flex-1 cursor-pointer items-center gap-[var(--space-2)] rounded-[7px] border-0 bg-transparent px-[var(--space-2)] text-left text-ui-row text-ink hover:bg-hover"
        >
          <span
            aria-hidden="true"
            className="inline-flex size-5 items-center justify-center text-muted"
          >
            <Icon name="plus" size="md" />
          </span>
          Новая папка
        </button>
        <span className="pr-[var(--space-2)] text-[12px] leading-[1.35] whitespace-nowrap text-faint">
          <b>↑↓</b> <b>↵</b>
        </span>
      </div>
    </div>
  );
}

function FolderRow({
  item,
  onSelect,
  onPinToggle,
  onAction,
}: {
  item: FolderPickerItem;
  onSelect?: (id: string | null) => void;
  onPinToggle?: (id: string) => void;
  onAction?: (id: string, action: "pin" | "rename" | "settings" | "delete") => void;
}) {
  const showActions = item.hovered || item.menuOpen;

  return (
    <div
      className={cn(
        "group relative flex items-center",
        item.hovered && "is-hover"
      )}
    >
      <button
        type="button"
        aria-current={item.selected || undefined}
        onClick={() => onSelect?.(item.id)}
        className={cn(
          "flex h-[var(--row-h)] w-full cursor-pointer items-center gap-[var(--space-2)] rounded-[7px] border-0 bg-transparent px-[var(--space-2)] text-left text-ui-row text-ink group-hover:bg-hover group-hover:pr-[calc(var(--space-8)+24px+var(--space-2))] group-focus-within:pr-[calc(var(--space-8)+24px+var(--space-2))]",
          item.hovered && "bg-hover",
          showActions && "pr-[calc(var(--space-8)+24px+var(--space-2))]",
          item.selected &&
            "bg-selected group-hover:bg-selected"
        )}
      >
        <Tile
          size={20}
          radius="check"
          color={item.color}
          tint={item.tint}
          className="leading-[1.5]"
        >
          {item.letter}
        </Tile>
        <span className="min-w-0 flex-1 truncate">{item.name}</span>
        {item.status === "running" ? (
          <StatusIndicator
            kind="running"
            label="Работает"
            className={cn(
              "group-focus-within:hidden group-hover:hidden",
              showActions && "hidden"
            )}
          />
        ) : item.status ? (
          <StatusIndicator
            kind={item.status}
            label="Новое"
            className={cn(
              "group-focus-within:hidden group-hover:hidden",
              showActions && "hidden"
            )}
          />
        ) : null}
      </button>

      <button
        type="button"
        aria-pressed={Boolean(item.pinned)}
        aria-label={item.pinned ? "Открепить" : "Закрепить"}
        onClick={() => onPinToggle?.(item.id)}
        className={cn(
          "absolute right-[var(--space-8)] inline-flex size-6 cursor-pointer items-center justify-center rounded-[5px] border-0 bg-transparent p-0 text-muted opacity-0 hover:text-ink group-focus-within:opacity-100 group-hover:opacity-100",
          showActions && "opacity-100"
        )}
      >
        <Icon name={item.pinned ? "pin-off" : "pin"} size="md" />
      </button>

      <button
        type="button"
        aria-label={`Действия: ${item.name}`}
        className={cn(
          "absolute top-0 right-[2px] inline-flex h-[var(--row-h)] w-[26px] cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0 text-muted opacity-0 hover:text-ink group-focus-within:opacity-100 group-hover:opacity-100",
          showActions && "opacity-100"
        )}
      >
        <Icon name="ellipsis" size="md" />
      </button>

      {item.menuOpen ? (
        <div
          role="menu"
          className="absolute top-0 left-[calc(100%+var(--space-2))] z-[2] flex w-[200px] flex-col rounded-lg border border-line-strong bg-surface p-[var(--menu-pad)] shadow-pop"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => onAction?.(item.id, "pin")}
            className="flex h-[var(--row-h)] cursor-pointer items-center gap-[var(--space-2)] rounded-sm border-0 bg-transparent px-[var(--space-2)] text-left text-ui-row text-ink hover:bg-hover"
          >
            <Icon name="pin" size="md" className="shrink-0 text-muted" />
            Закрепить
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => onAction?.(item.id, "rename")}
            className="flex h-[var(--row-h)] cursor-pointer items-center gap-[var(--space-2)] rounded-sm border-0 bg-transparent px-[var(--space-2)] text-left text-ui-row text-ink hover:bg-hover"
          >
            <Icon name="pencil" size="md" className="shrink-0 text-muted" />
            Переименовать
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => onAction?.(item.id, "settings")}
            className="flex h-[var(--row-h)] cursor-pointer items-center gap-[var(--space-2)] rounded-sm border-0 bg-transparent px-[var(--space-2)] text-left text-ui-row text-ink hover:bg-hover"
          >
            <Icon
              name="sliders-horizontal"
              size="md"
              className="shrink-0 text-muted"
            />
            Настройки
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => onAction?.(item.id, "delete")}
            className="flex h-[var(--row-h)] cursor-pointer items-center gap-[var(--space-2)] rounded-sm border-0 bg-transparent px-[var(--space-2)] text-left text-ui-row text-danger hover:bg-danger-tint"
          >
            <Icon name="trash-2" size="md" className="shrink-0 text-danger" />
            Удалить
          </button>
        </div>
      ) : null}
    </div>
  );
}
