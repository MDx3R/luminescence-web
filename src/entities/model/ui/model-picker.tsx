"use client";

import { Fragment, type CSSProperties, type ReactNode } from "react";

import type { ModelTag } from "@/entities/model/model/types";
import { cn } from "@/shared/lib/utils";
import { Icon } from "@/shared/ui/icon";
import { IconButton } from "@/shared/ui/icon-button";
import { Picker } from "@/shared/ui/picker";
import { Tile } from "@/shared/ui/tile";

export type ModelPickerAutoOption = {
  name?: string;
  sub?: string;
  selected?: boolean;
  tile?: ReactNode;
  onSelect?: () => void;
};

export type ModelPickerFilter = {
  id: string;
  label: string;
  active?: boolean;
  onSelect?: () => void;
};

export type ModelPickerItem = {
  id: string;
  tile?: ReactNode;
  name: string;
  sub?: string;
  tag?: ModelTag;
  selected?: boolean;
  onSelect?: () => void;
};

export type ModelPickerGroup = {
  title?: string;
  items: readonly ModelPickerItem[];
};

export type ModelPickerAction = {
  label?: string;
  onClick?: () => void;
};

export type ModelPickerThinkingToggle = {
  label: string;
  checked?: boolean;
  onChange?: () => void;
};

export type ModelPickerProps = {
  mode?: "quick" | "catalog";
  ariaLabel?: string;
  autoOption?: ModelPickerAutoOption;
  models?: readonly ModelPickerItem[];
  groups?: readonly ModelPickerGroup[];
  query?: string;
  onQueryChange?: (value: string) => void;
  onBack?: () => void;
  filters?: readonly ModelPickerFilter[];
  moreAction?: ModelPickerAction;
  allModelsAction?: ModelPickerAction;
  thinkingToggle?: ModelPickerThinkingToggle;
  configureAction?: ModelPickerAction;
  className?: string;
  style?: CSSProperties;
};

const TAG_TONE_CLASS = {
  reason: "bg-accent-tint text-accent-ink",
  fast: "bg-success-tint text-success",
} as const;

type ModelRowProps = {
  leading?: ReactNode;
  title: ReactNode;
  titleClassName?: string;
  subtitle?: string;
  tag?: ModelTag;
  selected?: boolean;
  listbox?: boolean;
  onSelect?: () => void;
};

function ModelRow({
  leading,
  title,
  titleClassName,
  subtitle,
  tag,
  selected = false,
  listbox = false,
  onSelect,
}: ModelRowProps) {
  return (
    <button
      type="button"
      role={listbox ? "option" : "menuitemradio"}
      aria-selected={listbox ? selected : undefined}
      aria-checked={listbox ? undefined : selected}
      onClick={onSelect}
      className={cn(
        "box-border flex min-h-[var(--row-h)] w-full cursor-pointer items-center gap-[var(--space-2-5)] rounded-sm border-0 bg-transparent px-[var(--space-2)] py-[var(--space-1-5)] text-left text-ui-row text-ink outline-offset-[var(--focus-ring)] hover:bg-hover focus-visible:outline focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-accent",
        selected && "bg-selected hover:bg-selected"
      )}
    >
      {leading}
      <span className="flex min-w-0 flex-1 flex-col">
        <span
          className={cn(
            "inline-flex items-center gap-[var(--space-1-5)] text-[length:var(--text-sm)] leading-[var(--leading-ui)] font-medium text-ink",
            titleClassName
          )}
        >
          {title}
        </span>
        {subtitle ? (
          <span className="truncate text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle">
            {subtitle}
          </span>
        ) : null}
      </span>
      {tag ? (
        <span
          className={cn(
            "inline-flex h-[var(--tile-18)] flex-none items-center rounded-pill px-[var(--space-1-5)] text-[length:var(--text-2xs)] font-medium",
            TAG_TONE_CLASS[tag.tone]
          )}
        >
          {tag.label}
        </span>
      ) : null}
      {selected ? (
        <Icon
          name="check"
          size="sm"
          className="shrink-0 text-accent"
          aria-hidden
        />
      ) : null}
    </button>
  );
}

/** Поповер выбора модели ответа: быстрое меню или расширенный каталог с фильтрами. */
export function ModelPicker({
  mode = "quick",
  ariaLabel = "Выбор модели",
  autoOption,
  models,
  groups,
  query = "",
  onQueryChange,
  onBack,
  filters,
  moreAction,
  allModelsAction,
  thinkingToggle,
  configureAction,
  className,
  style,
}: ModelPickerProps) {
  const isCatalog = mode === "catalog";
  const resolvedGroups: readonly ModelPickerGroup[] =
    groups ?? (models ? [{ items: models }] : []);

  const headerNode =
    !isCatalog && autoOption ? (
      <ModelRow
        selected={autoOption.selected}
        leading={
          autoOption.tile ?? (
            <Tile
              size="md"
              tone="accent"
              icon="quick-actions"
              className="rounded-none bg-transparent [&_svg]:size-[var(--tile-24)]"
            />
          )
        }
        title={autoOption.name ?? "Auto"}
        titleClassName="font-normal text-accent-ink"
        subtitle={autoOption.sub}
        onSelect={autoOption.onSelect}
      />
    ) : isCatalog && filters ? (
      <div className="flex flex-nowrap gap-[var(--space-1)] px-[var(--space-2)] py-[var(--space-0-5)]">
        {filters.map((filter) => (
          <button
            key={filter.id}
            type="button"
            aria-pressed={Boolean(filter.active)}
            onClick={filter.onSelect}
            className={cn(
              "inline-flex h-[var(--tile-24)] flex-none cursor-pointer items-center rounded-pill border-0 px-[var(--space-2-5)] font-[inherit] text-[length:var(--text-xs)] leading-[var(--leading-snug)] font-medium",
              filter.active
                ? "bg-ink text-on-ink"
                : "bg-fill text-muted hover:text-ink"
            )}
          >
            {filter.label}
          </button>
        ))}
      </div>
    ) : null;

  const footerNode =
    thinkingToggle || configureAction ? (
      <>
        {thinkingToggle ? (
          <button
            type="button"
            role="menuitemcheckbox"
            aria-checked={Boolean(thinkingToggle.checked)}
            onClick={thinkingToggle.onChange}
            className="box-border flex min-h-[var(--row-h)] w-full cursor-pointer items-center justify-between gap-[var(--space-2)] rounded-sm border-0 bg-transparent px-[var(--space-2)] py-[var(--space-1-5)] text-left text-[length:var(--text-sm)] leading-[var(--leading-ui)] font-normal text-ink outline-offset-[var(--focus-ring)] hover:bg-hover focus-visible:outline focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-accent"
          >
            <span className="min-w-0 flex-1 truncate">
              {thinkingToggle.label}
            </span>
            <span
              aria-hidden="true"
              className={cn(
                "relative inline-block h-[var(--status)] w-[var(--row-h)] flex-none rounded-pill",
                thinkingToggle.checked ? "bg-accent" : "bg-fill"
              )}
            >
              <span
                className={cn(
                  "absolute top-[var(--space-0-5)] size-[var(--icon-md)] rounded-pill bg-surface shadow-hairline",
                  thinkingToggle.checked
                    ? "right-[var(--space-0-5)]"
                    : "left-[var(--space-0-5)]"
                )}
              />
            </span>
          </button>
        ) : null}
        {configureAction ? (
          <button
            type="button"
            onClick={configureAction.onClick}
            className="box-border flex min-h-[var(--row-h)] w-full cursor-pointer items-center gap-[var(--space-2)] rounded-sm border-0 bg-transparent px-[var(--space-2)] py-[var(--space-1-5)] text-left text-[length:var(--text-sm)] leading-[var(--leading-ui)] font-normal text-ink outline-offset-[var(--focus-ring)] hover:bg-hover focus-visible:outline focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-accent"
          >
            <Icon
              name="sliders-horizontal"
              size="md"
              className="shrink-0 text-subtle"
              aria-hidden
            />
            <span className="min-w-0 flex-1 truncate">
              {configureAction.label ?? "Настроить модель"}
            </span>
          </button>
        ) : null}
      </>
    ) : null;

  return (
    <Picker
      variant="custom"
      role={isCatalog ? "listbox" : "menu"}
      aria-label={ariaLabel}
      className={cn(
        isCatalog ? "w-[var(--panel-w)]" : "w-[var(--sidebar-w)]",
        className
      )}
      style={style}
      search={
        isCatalog
          ? {
              asDiv: Boolean(onBack),
              leading: onBack ? (
                <IconButton
                  size="sm"
                  label="Назад"
                  tooltip={false}
                  onClick={onBack}
                >
                  <Icon name="arrow-left" size="sm" aria-hidden />
                </IconButton>
              ) : (
                <Icon
                  name="search"
                  size="md"
                  className="shrink-0 text-subtle"
                  aria-hidden
                />
              ),
              value: query,
              onChange: onQueryChange,
              placeholder: "Найти модель…",
            }
          : undefined
      }
      header={headerNode}
      footer={footerNode}
      footerStack
    >
      <div className="box-content flex max-h-[calc(var(--row-h)*8)] flex-col gap-[var(--space-0-5)] overflow-y-auto p-[var(--space-1-5)]">
        {resolvedGroups.map((group, groupIndex) => (
          <Fragment key={group.title ?? groupIndex}>
            {group.title ? (
              <div className="px-[var(--space-2)] pt-[var(--space-2)] pb-[var(--space-1)] text-[length:var(--text-xs)] leading-[var(--leading-snug)] font-medium text-subtle">
                {group.title}
              </div>
            ) : null}
            {group.items.map((item) => (
              <ModelRow
                key={item.id}
                leading={item.tile}
                title={item.name}
                subtitle={item.sub}
                tag={item.tag}
                selected={item.selected}
                listbox={isCatalog}
                onSelect={item.onSelect}
              />
            ))}
          </Fragment>
        ))}
        {moreAction ? (
          <button
            type="button"
            onClick={moreAction.onClick}
            className="mt-[var(--space-1)] flex h-[var(--row-h)] w-full cursor-pointer items-center rounded-sm border-0 bg-transparent px-[var(--space-2)] text-left font-[inherit] text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle hover:bg-hover hover:text-ink"
          >
            {moreAction.label ?? "Показать больше"}
          </button>
        ) : null}
        {allModelsAction ? (
          <button
            type="button"
            onClick={allModelsAction.onClick}
            className="box-border flex min-h-[var(--row-h)] w-full cursor-pointer items-center justify-between gap-[var(--space-2-5)] rounded-sm border-0 bg-transparent px-[var(--space-2)] py-[var(--space-1-5)] text-left text-ui-row text-ink outline-offset-[var(--focus-ring)] hover:bg-hover focus-visible:outline focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-accent"
          >
            <span className="min-w-0 flex-1 truncate text-[length:var(--text-sm)] leading-[var(--leading-ui)] font-medium">
              {allModelsAction.label ?? "Все модели"}
            </span>
            <Icon
              name="chevron-right"
              size="sm"
              className="shrink-0 text-faint"
              aria-hidden
            />
          </button>
        ) : null}
      </div>
    </Picker>
  );
}
