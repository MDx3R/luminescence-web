"use client";

import { Icon } from "@/components/icon";
import { Tile } from "@/components/ui/tile";
import { cn } from "@/lib/utils";

export type AgentPickerOption = {
  id: string;
  letter: string;
  name: string;
  meta: string;
  color: string;
  tint: string;
  selected?: boolean;
};

export type AgentPickerGroup = {
  label: string;
  items: AgentPickerOption[];
};

type AgentPickerProps = {
  label: string;
  query: string;
  onQueryChange?: (query: string) => void;
  groups: AgentPickerGroup[];
  onSelect?: (id: string) => void;
  onOpenLibrary?: () => void;
  onOpenChatSettings?: () => void;
  className?: string;
};

/** Меню выбора оркестратора чата или папки с поиском и переходами. */
export function AgentPicker({
  label,
  query,
  onQueryChange,
  groups,
  onSelect,
  onOpenLibrary,
  onOpenChatSettings,
  className,
}: AgentPickerProps) {
  return (
    <div
      role="menu"
      aria-label={label}
      className={cn(
        "flex w-[320px] flex-col overflow-hidden rounded-lg border border-line-strong bg-surface shadow-pop",
        className
      )}
    >
      <div className="box-content flex h-[var(--palette-row-h)] shrink-0 items-center gap-[var(--space-2)] border-b border-line px-[var(--space-3)]">
        <Icon name="search" size="md" className="shrink-0 text-subtle" />
        <input
          value={query}
          onChange={(event) => onQueryChange?.(event.target.value)}
          placeholder="Найти агента"
          aria-label="Поиск агента"
          className="min-w-0 flex-1 border-0 bg-transparent px-[2px] py-px text-ui text-ink outline-none placeholder:text-faint"
        />
      </div>

      <div className="px-[var(--space-1-5)] pt-[2px] pb-[var(--space-1-5)]">
        {groups.map((group) => (
          <div key={group.label}>
            <div className="px-[var(--space-2)] pt-[var(--space-2-5)] pb-[var(--space-1)] text-[12px] leading-[1.35] text-faint">
              {group.label}
            </div>
            {group.items.map((item) => (
              <button
                key={item.id}
                type="button"
                role="menuitemradio"
                aria-checked={Boolean(item.selected)}
                onClick={() => onSelect?.(item.id)}
                className={cn(
                  "flex w-full cursor-pointer items-center gap-[var(--space-2-5)] rounded-md border-0 bg-transparent px-[var(--space-2)] py-[var(--space-1-5)] text-left text-ink",
                  item.selected ? "bg-selected" : "hover:bg-hover"
                )}
              >
                <Tile
                  size={24}
                  color={item.color}
                  tint={item.tint}
                  className="leading-[1.5]"
                >
                  {item.letter}
                </Tile>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-ui-row font-medium">
                    {item.name}
                  </span>
                  <span className="truncate text-[12px] leading-[1.35] text-muted">
                    {item.meta}
                  </span>
                </span>
                {item.selected ? (
                  <span aria-hidden="true" className="inline-flex text-accent">
                    <Icon name="check" size="md" />
                  </span>
                ) : null}
              </button>
            ))}
          </div>
        ))}
      </div>

      {onOpenLibrary || onOpenChatSettings ? (
        <div className="px-[var(--space-1-5)] pb-[var(--space-1-5)]">
          <div className="mx-[2px] my-[var(--space-1)] h-px bg-line" />
          {onOpenLibrary ? (
            <button
              type="button"
              onClick={onOpenLibrary}
              className="flex w-full cursor-pointer items-center gap-[var(--space-2-5)] rounded-sm border-0 bg-transparent px-[var(--space-2)] py-[7px] text-left text-ui-row text-ink hover:bg-hover"
            >
              <span
                aria-hidden="true"
                className="inline-flex size-6 shrink-0 items-center justify-center text-muted"
              >
                <Icon name="layout-grid" size="md" />
              </span>
              <span className="flex-1">Библиотека агентов</span>
            </button>
          ) : null}
          {onOpenChatSettings ? (
            <button
              type="button"
              onClick={onOpenChatSettings}
              className="flex w-full cursor-pointer items-center gap-[var(--space-2-5)] rounded-sm border-0 bg-transparent px-[var(--space-2)] py-[7px] text-left text-ui-row text-ink hover:bg-hover"
            >
              <span
                aria-hidden="true"
                className="inline-flex size-6 shrink-0 items-center justify-center text-muted"
              >
                <Icon name="sliders-horizontal" size="md" />
              </span>
              <span className="flex-1">Настройки чата</span>
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
