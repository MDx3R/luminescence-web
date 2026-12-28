"use client";

import type {
  ComponentProps,
  KeyboardEvent,
  ReactNode,
  RefObject,
} from "react";

import { cn } from "@/shared/lib/utils";
import { Icon } from "@/shared/ui/icon";

export type PickerSearchConfig = {
  value?: string;
  placeholder?: string;
  ariaLabel?: string;
  autoFocus?: boolean;
  leading?: ReactNode;
  prefix?: ReactNode;
  asDiv?: boolean;
  onChange?: (value: string) => void;
  onKeyDown?: (event: KeyboardEvent<HTMLInputElement>) => void;
  onClear?: () => void;
};

export type PickerKbdHint = {
  key?: string;
  label: string;
};

export type PickerProps = Omit<ComponentProps<"div">, "children"> & {
  variant?: "picker" | "wide" | "mention" | "custom";
  search?: PickerSearchConfig;
  header?: ReactNode;
  bodyClassName?: string;
  bodyRole?: ComponentProps<"div">["role"];
  scrollable?: boolean;
  empty?: boolean;
  emptyText?: ReactNode;
  footer?: ReactNode;
  footerClassName?: string;
  footerStack?: boolean;
  kbdHints?: PickerKbdHint[];
  children?: ReactNode;
};

/** Универсальный поповер выбора с фиксированными слотами (поиск, шапка, список, подвал). */
export function Picker({
  variant = "picker",
  role = "listbox",
  search,
  header,
  bodyClassName,
  bodyRole,
  scrollable = false,
  empty = false,
  emptyText = "Ничего не нашлось",
  footer,
  footerClassName,
  footerStack = false,
  kbdHints,
  className,
  children,
  ...props
}: PickerProps) {
  const isCustom = variant === "custom";
  const searchHasButton = Boolean(
    search?.asDiv || (search?.onClear && search?.value)
  );
  const SearchWrapper = searchHasButton ? "div" : "label";

  return (
    <div
      role={role}
      data-slot="picker"
      className={cn(
        "box-border flex max-w-[calc(100vw-var(--space-6))] flex-col overflow-hidden rounded-lg border border-line-strong bg-surface shadow-pop",
        variant === "wide" ? "w-[var(--panel-w)]" : "w-[var(--sidebar-w)]",
        className
      )}
      {...props}
    >
      {search ? (
        <SearchWrapper className="box-content flex h-[var(--palette-row-h)] shrink-0 items-center gap-[var(--space-2)] border-b border-line px-[var(--space-3)]">
          {search.leading !== undefined ? (
            search.leading
          ) : (
            <Icon
              name="search"
              size="md"
              className="shrink-0 text-subtle"
              aria-hidden
            />
          )}
          {search.prefix ?? null}
          <input
            type="text"
            value={search.value}
            placeholder={search.placeholder ?? "Найти…"}
            aria-label={search.ariaLabel}
            autoFocus={search.autoFocus}
            onChange={
              search.onChange
                ? (event) => search.onChange?.(event.target.value)
                : undefined
            }
            onKeyDown={search.onKeyDown}
            className="min-w-0 flex-1 border-0 bg-transparent px-[var(--space-0-5)] py-px text-[length:var(--text-sm)] text-ink outline-none placeholder:text-faint"
          />
          {search.onClear && search.value ? (
            <button
              type="button"
              aria-label="Очистить"
              onClick={search.onClear}
              className="inline-flex size-[var(--seg-h)] shrink-0 cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent text-muted hover:bg-hover hover:text-ink"
            >
              <Icon name="close" size="sm" aria-hidden />
            </button>
          ) : null}
        </SearchWrapper>
      ) : null}

      {header ? (
        <div className="flex shrink-0 flex-col gap-[var(--space-1)] border-b border-line p-[var(--space-1-5)]">
          {header}
        </div>
      ) : null}

      {isCustom ? (
        children
      ) : (
        <div
          role={bodyRole}
          className={cn(
            "flex flex-col gap-[var(--space-0-5)] p-[var(--space-1-5)]",
            scrollable && "max-h-[calc(var(--row-h)*7)] overflow-y-auto",
            bodyClassName
          )}
        >
          {empty ? <PickerEmpty>{emptyText}</PickerEmpty> : children}
        </div>
      )}

      {footer ? (
        <div
          className={cn(
            "flex shrink-0 border-t border-line p-[var(--space-1-5)]",
            footerStack
              ? "flex-col items-stretch gap-[var(--space-0-5)]"
              : "items-center gap-[var(--space-2)]",
            footerClassName
          )}
        >
          {footer}
        </div>
      ) : null}

      {kbdHints && kbdHints.length > 0 ? (
        <div className="flex items-center gap-[var(--space-2)] border-t border-line px-[var(--space-3)] py-[var(--space-1-5)] text-[length:var(--text-xs)] text-subtle">
          {kbdHints.map((hint, index) => (
            <span
              key={hint.key ?? `${hint.label}-${index}`}
              className="inline-flex items-center gap-[var(--space-1-5)]"
            >
              {hint.key ? (
                <kbd className="inline-flex h-[var(--status)] items-center rounded-pill border-0 bg-hover px-[var(--space-2)] font-sans text-[length:var(--text-xs)] leading-[var(--leading-none)] font-medium whitespace-nowrap text-muted">
                  {hint.key}
                </kbd>
              ) : null}
              {hint.label}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export type PickerRowProps = {
  selection?: "none" | "single" | "multi" | "locked";
  selected?: boolean;
  checked?: boolean;
  locked?: boolean;
  active?: boolean;
  listbox?: boolean;
  leading?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  meta?: ReactNode;
  trailing?: ReactNode;
  className?: string;
  onClick?: () => void;
  onSelect?: () => void;
};

/** Строка элемента внутри универсального Picker (одиночный/множественный выбор или действие). */
export function PickerRow({
  selection = "none",
  selected = false,
  checked = false,
  locked = false,
  active,
  listbox = false,
  leading,
  title,
  subtitle,
  meta,
  trailing,
  className,
  onClick,
  onSelect,
}: PickerRowProps) {
  const isSingle = selection === "single";
  const isMulti = selection === "multi";
  const isLocked = selection === "locked" || locked;
  const isActive = active ?? (isSingle ? selected : false);
  const role = isLocked
    ? undefined
    : isMulti
      ? "menuitemcheckbox"
      : isSingle
        ? listbox
          ? "option"
          : "menuitemradio"
        : undefined;

  const resolvedTrailing =
    trailing !== undefined ? (
      trailing
    ) : isSingle && selected ? (
      <Icon
        name="check"
        size="sm"
        className="shrink-0 text-accent"
        aria-hidden
      />
    ) : null;

  const content = (
    <>
      {leading}
      {subtitle ? (
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="min-w-0 flex-1 truncate text-ink">{title}</span>
          <span className="truncate text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle">
            {subtitle}
          </span>
        </span>
      ) : (
        <span className="min-w-0 flex-1 truncate text-ink">{title}</span>
      )}
      {meta ? (
        <span className="shrink-0 text-[length:var(--text-xs)] text-faint">
          {meta}
        </span>
      ) : null}
      {resolvedTrailing}
    </>
  );

  const rowClassName = cn(
    "box-border flex min-h-[var(--row-h)] w-full cursor-pointer items-center rounded-sm border-0 bg-transparent px-[var(--space-2)] py-[var(--space-1-5)] text-left text-ui-row text-subtle transition-[background-color,color] duration-[var(--duration-fast)] ease-[var(--ease-standard)] outline-none hover:bg-hover focus-visible:outline-offset-[var(--focus-ring)] focus-visible:outline-[var(--focus-ring)] focus-visible:outline-accent",
    subtitle ? "gap-[var(--space-2-5)]" : "gap-[var(--space-2)]",
    isActive && "bg-selected text-ink hover:bg-selected",
    isLocked && "cursor-default hover:bg-transparent",
    className
  );

  if (isLocked) {
    return <div className={rowClassName}>{content}</div>;
  }

  return (
    <button
      type="button"
      role={role}
      aria-selected={role === "option" ? selected : undefined}
      aria-checked={
        role === "menuitemradio"
          ? selected
          : role === "menuitemcheckbox"
            ? checked
            : undefined
      }
      onClick={onClick ?? onSelect}
      className={rowClassName}
    >
      {content}
    </button>
  );
}

/** Группа строк с заголовком в универсальном пикере. */
export function PickerGroup({
  title,
  children,
  className,
}: {
  title?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  if (title !== undefined) {
    return (
      <>
        <div
          className={cn(
            "px-[var(--space-2)] pt-[var(--space-2)] pb-[var(--space-1)] text-[length:var(--text-xs)] leading-[var(--leading-snug)] font-medium text-subtle",
            className
          )}
        >
          {title}
        </div>
        {children}
      </>
    );
  }
  return (
    <div
      className={cn(
        "px-[var(--space-2)] pt-[var(--space-2)] pb-[var(--space-1)] text-[length:var(--text-xs)] leading-[var(--leading-snug)] font-medium text-subtle",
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
        "px-[var(--space-2)] py-[var(--space-2-5)] text-ui-row text-subtle",
        className
      )}
    >
      {children}
    </div>
  );
}

export type PickerSwitcherTriggerProps = {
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
        "inline-flex h-[var(--row-h)] cursor-pointer items-center gap-[var(--space-2)] rounded-sm border-0 bg-hover px-[var(--space-1-5)] text-left text-ink",
        className
      )}
    >
      <span
        style={{ backgroundColor: tint, color }}
        className="inline-flex size-[var(--status)] shrink-0 items-center justify-center rounded-check text-[length:var(--text-tile-sm)] leading-[var(--leading-none)] font-semibold"
      >
        {letter}
      </span>
      <b className="text-ui-title">{title}</b>
      <Icon name="chevron-down" size="sm" className="text-subtle" />
    </button>
  );
}

export type PickerPanelProps = {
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

/** Обёртка совместимости для legacy-потребителей до полного перехода на Picker. */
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
    <Picker
      aria-label={label}
      search={{
        value: query,
        placeholder,
        ariaLabel: searchLabel,
        onChange: onQueryChange,
      }}
      footer={footer}
      footerClassName={footerAlign === "end" ? "justify-end" : undefined}
      className={className}
    >
      {children}
    </Picker>
  );
}
