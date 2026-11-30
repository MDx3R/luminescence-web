"use client";

import { Icon, type IconName } from "@/components/icon";
import { Tile } from "@/components/ui/tile";
import { cn } from "@/lib/utils";

export type SourcePickerLockedItem = {
  id: string;
  icon: IconName;
  title: string;
  subtitle: string;
  color?: string;
  tint?: string;
};

export type SourcePickerAreaItem = {
  id: string;
  letter: string;
  name: string;
  count: number;
  selected?: boolean;
};

export type SourcePickerTagItem = {
  id: string;
  name: string;
  count: number;
  selected?: boolean;
};

type SourcePickerPanelProps = {
  label: string;
  query: string;
  onQueryChange?: (query: string) => void;
  lockedItems?: SourcePickerLockedItem[];
  allSelected: boolean;
  allCountLabel: string;
  onSelectAll?: () => void;
  areas: SourcePickerAreaItem[];
  onToggleArea?: (id: string) => void;
  tags?: SourcePickerTagItem[];
  onToggleTag?: (id: string) => void;
  summaryText: string;
  showReset?: boolean;
  onReset?: () => void;
  onDone?: () => void;
  className?: string;
};

/** Поповер выбора источников для папки или чата с поиском и областями. */
export function SourcePickerPanel({
  label,
  query,
  onQueryChange,
  lockedItems = [],
  allSelected,
  allCountLabel,
  onSelectAll,
  areas,
  onToggleArea,
  tags = [],
  onToggleTag,
  summaryText,
  showReset = false,
  onReset,
  onDone,
  className,
}: SourcePickerPanelProps) {
  return (
    <div
      role="dialog"
      aria-label={label}
      className={cn(
        "box-border flex w-[384px] flex-col overflow-hidden rounded-lg border border-line-strong bg-surface shadow-pop",
        className
      )}
    >
      <div className="box-content flex h-[var(--palette-row-h)] items-center gap-[var(--space-2)] border-b border-fill px-[var(--space-3)]">
        <Icon name="search" size="md" className="shrink-0 text-subtle" />
        <input
          value={query}
          onChange={(event) => onQueryChange?.(event.target.value)}
          placeholder="Источник, область или тег"
          aria-label="Поиск источников"
          className="min-w-0 flex-1 border-0 bg-transparent px-[2px] py-px text-ui text-ink outline-none placeholder:text-faint"
        />
      </div>

      <div className="box-content max-h-[400px] overflow-y-auto px-[5px] pt-[5px] pb-[6px] [scrollbar-width:none]">
        {lockedItems.map((item) => (
          <div
            key={item.id}
            className="flex w-full items-center gap-[var(--space-2-5)] rounded-md px-[var(--space-2)] py-[6px] text-left text-ink"
          >
            <Tile
              size={24}
              color={item.color ?? "var(--accent-ink)"}
              tint={item.tint ?? "var(--accent-tint)"}
            >
              <Icon name={item.icon} size="md" />
            </Tile>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-[14px] leading-[1.4] font-medium">
                {item.title}
              </span>
              <span className="text-[12px] leading-[1.35] text-subtle">
                {item.subtitle}
              </span>
            </span>
            <span aria-hidden="true" className="inline-flex text-faint">
              <Icon name="lock" size="md" />
            </span>
          </div>
        ))}

        {lockedItems.length > 0 ? (
          <div className="mx-[6px] my-[var(--space-1)] h-px bg-hover" />
        ) : null}

        <button
          type="button"
          onClick={onSelectAll}
          className={cn(
            "flex w-full cursor-pointer items-center gap-[var(--space-2-5)] rounded-md border-0 px-[var(--space-2)] py-[6px] text-left text-ink",
            allSelected ? "bg-fill" : "bg-transparent hover:bg-rail"
          )}
        >
          <Tile size={24} color="var(--cite)" tint="var(--cite-tint)">
            <Icon name="sources" size="md" />
          </Tile>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-[14px] leading-[1.4] font-medium">
              Все источники
            </span>
            <span className="text-[12px] leading-[1.35] text-subtle">
              {allCountLabel}
            </span>
          </span>
          {allSelected ? (
            <span aria-hidden="true" className="inline-flex shrink-0 text-accent">
              <Icon name="check" size="md" />
            </span>
          ) : null}
        </button>

        {areas.length > 0 ? (
          <>
            <div className="px-[var(--space-2)] pt-[var(--space-2-5)] pb-[var(--space-1)] text-[12px] leading-[1.35] text-faint">
              Области
            </div>
            {areas.map((area) => {
              const checked = !allSelected && Boolean(area.selected);
              return (
                <button
                  key={area.id}
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  onClick={() => onToggleArea?.(area.id)}
                  className={cn(
                    "flex w-full cursor-pointer items-center gap-[var(--space-2-5)] rounded-md border-0 px-[var(--space-2)] py-[5px] text-left text-ink",
                    checked ? "bg-fill" : "bg-transparent hover:bg-rail"
                  )}
                >
                  <Tile
                    size={22}
                    color="var(--cite)"
                    tint="var(--cite-tint)"
                    className="leading-[1.5]"
                  >
                    {area.letter}
                  </Tile>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-[14px] leading-[1.4] text-cite">
                      {area.name}
                    </span>
                  </span>
                  <span className="text-[12px] leading-[1.35] whitespace-nowrap text-faint">
                    {area.count}
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "inline-flex size-4 shrink-0 items-center justify-center rounded-[5px] border-[1.5px]",
                      checked
                        ? "border-accent bg-accent text-surface"
                        : "border-line-check bg-surface text-surface"
                    )}
                  >
                    {checked ? <Icon name="check" size="sm" /> : null}
                  </span>
                </button>
              );
            })}
          </>
        ) : null}

        {tags.length > 0 ? (
          <>
            <div className="px-[var(--space-2)] pt-[var(--space-2-5)] pb-[var(--space-1)] text-[12px] leading-[1.35] text-faint">
              Теги
            </div>
            {tags.map((tag) => {
              const checked = !allSelected && Boolean(tag.selected);
              return (
                <button
                  key={tag.id}
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  onClick={() => onToggleTag?.(tag.id)}
                  className={cn(
                    "flex w-full cursor-pointer items-center gap-[var(--space-2-5)] rounded-md border-0 px-[var(--space-2)] py-[5px] text-left text-ink",
                    checked ? "bg-fill" : "bg-transparent hover:bg-rail"
                  )}
                >
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-[14px] leading-[1.4] text-tag">
                      {tag.name}
                    </span>
                  </span>
                  <span className="text-[12px] leading-[1.35] whitespace-nowrap text-faint">
                    {tag.count}
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "inline-flex size-4 shrink-0 items-center justify-center rounded-[5px] border-[1.5px]",
                      checked
                        ? "border-accent bg-accent text-surface"
                        : "border-line-check bg-surface text-surface"
                    )}
                  >
                    {checked ? <Icon name="check" size="sm" /> : null}
                  </span>
                </button>
              );
            })}
          </>
        ) : null}
      </div>

      <div className="flex items-center gap-[var(--space-2)] border-t border-fill py-[var(--space-2)] pr-[var(--space-2)] pl-[var(--space-3)]">
        <p className="m-0 min-w-0 flex-1 truncate text-[12px] leading-[1.35] text-subtle">
          {summaryText}
        </p>
        {showReset ? (
          <button
            type="button"
            onClick={onReset}
            className="flex h-7 cursor-pointer items-center rounded-md border-0 bg-transparent px-[var(--space-2)] text-[12px] leading-[1.35] text-muted hover:bg-rail hover:text-ink"
          >
            Сбросить
          </button>
        ) : null}
        <button
          type="button"
          onClick={onDone}
          className="h-7 cursor-pointer rounded-md border-0 bg-ink px-[var(--space-3)] text-[12px] leading-[1.35] font-medium text-on-ink"
        >
          Готово
        </button>
      </div>
    </div>
  );
}
