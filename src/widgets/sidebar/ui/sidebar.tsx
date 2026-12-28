"use client";

import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/shared/lib/utils";
import { Icon, type IconName } from "@/shared/ui/icon";
import { ListRow, type ListRowProps } from "@/shared/ui/list-row";

export interface SidebarProps extends ComponentProps<"aside"> {
  ariaLabel?: string;
  /** Режим полной высоты рабочей оболочки (с правой границей). */
  shell?: boolean;
  /** Оборачивает children в прокручиваемый список `.sidebar-scroll`. */
  scrollable?: boolean;
  head?: ReactNode;
  banner?: ReactNode;
  zones?: ReactNode;
  segmented?: ReactNode;
  paneHead?: ReactNode;
  footer?: ReactNode;
  popovers?: ReactNode;
}

/** Левая навигационная панель (280px) из дизайн-системы. */
export function Sidebar({
  ariaLabel = "Боковая панель",
  shell = false,
  scrollable = false,
  head,
  banner,
  zones,
  segmented,
  paneHead,
  footer,
  popovers,
  className,
  children,
  ...props
}: SidebarProps) {
  return (
    <aside
      aria-label={ariaLabel}
      data-slot="sidebar"
      className={cn(
        "box-border flex w-[var(--sidebar-w)] flex-col gap-[var(--space-1)] rounded-md bg-bg pt-0 pr-0 pb-[var(--space-2)] pl-0",
        shell &&
          "relative h-full flex-[0_0_var(--sidebar-w)] rounded-none border-r border-line max-md:max-w-[calc(100vw-var(--space-10))]",
        className
      )}
      {...props}
    >
      {head ?? null}
      {banner ?? null}
      {zones ?? null}
      {zones && paneHead ? <SidebarDivider /> : null}
      {segmented ?? null}
      {paneHead ?? null}
      {children !== undefined ? (
        scrollable ? (
          <div className="flex min-h-0 flex-1 flex-col gap-[var(--space-0-5)] overflow-y-auto px-[var(--space-2)] pb-[var(--space-4)]">
            {children}
          </div>
        ) : (
          children
        )
      ) : null}
      {footer ? (
        <div className="mt-[var(--space-1)] border-t border-line px-[var(--space-2)] pt-[var(--space-1)]">
          {footer}
        </div>
      ) : null}
      {popovers ?? null}
    </aside>
  );
}

/** Верхняя шапка сайдбара (48px). */
export function SidebarHead({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex h-[var(--header-h)] flex-none items-center gap-[var(--space-2)] pr-[var(--space-2)] pl-[var(--space-4)]",
        className
      )}
      {...props}
    />
  );
}

/** Заголовок в шапке сайдбара. */
export function SidebarTitle({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "min-w-0 flex-1 truncate text-[length:var(--text-sm)] leading-[var(--leading-ui)] font-semibold text-ink",
        className
      )}
      {...props}
    />
  );
}

export interface SidebarFolderButtonProps extends Omit<
  ComponentProps<"button">,
  "title"
> {
  tile?: ReactNode;
  title?: ReactNode;
  status?: ReactNode;
  expanded?: boolean;
}

/** Кнопка выбора текущей папки в шапке сайдбара. */
export function SidebarFolderButton({
  tile,
  title,
  status,
  expanded,
  className,
  children,
  ...props
}: SidebarFolderButtonProps) {
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-expanded={expanded !== undefined ? expanded : undefined}
      className={cn(
        "-ml-[var(--space-2)] inline-flex h-[var(--row-h)] min-w-0 flex-1 cursor-pointer items-center gap-[var(--space-2)] rounded-sm border-0 bg-transparent px-[var(--space-2)] text-left font-[inherit] text-ink hover:bg-hover focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring)] focus-visible:outline-accent",
        className
      )}
      {...props}
    >
      {tile ?? null}
      {title ? <SidebarTitle>{title}</SidebarTitle> : null}
      {status ?? null}
      <Icon name="chevron-down" size="sm" aria-hidden className="shrink-0" />
      {children}
    </button>
  );
}

/** Значок «Без папки» (пунктирная рамка 24×24 с иконкой чата). */
export function SidebarLooseBadge({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "box-border inline-flex size-[var(--tile-24)] flex-none items-center justify-center rounded-sm border border-dashed border-line-control text-subtle",
        className
      )}
    >
      <Icon name="chat" size="12" />
    </span>
  );
}

export interface SidebarBannerProps {
  icon?: ReactNode;
  text?: ReactNode;
  onClick?: () => void;
  className?: string;
  children?: ReactNode;
}

/** Баннер активного фонового процесса в папке. */
export function SidebarBanner({
  icon,
  text,
  onClick,
  className,
  children,
}: SidebarBannerProps) {
  const classes = cn(
    "mx-[var(--space-2)] flex items-center gap-[var(--space-2)] rounded-md border-0 bg-rail p-[var(--space-2)] text-left text-[length:var(--text-sm)] leading-[var(--leading-ui)] text-ink",
    onClick && "cursor-pointer hover:bg-hover",
    className
  );

  const content = (
    <>
      {icon ?? null}
      {text ? <span className="min-w-0 flex-1 truncate">{text}</span> : null}
      {children}
    </>
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={classes}>
        {content}
      </button>
    );
  }

  return <div className={classes}>{content}</div>;
}

/** Контейнер вкладок-зон сайдбара (Папка или Источники). */
export function SidebarZones({
  role = "tablist",
  className,
  ...props
}: ComponentProps<"div">) {
  return (
    <div
      role={role}
      className={cn(
        "flex flex-col gap-[var(--space-0-5)] px-[var(--space-2)]",
        className
      )}
      {...props}
    />
  );
}

export interface SidebarZoneTabProps {
  icon: IconName;
  label: string;
  active?: boolean;
  onClick?: () => void;
}

/** Вкладка зоны внутри `SidebarZones` с высотой `--zone-h`. */
export function SidebarZoneTab({
  icon,
  label,
  active = false,
  onClick,
}: SidebarZoneTabProps) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={cn(
        "box-border flex min-h-[var(--zone-h)] w-full cursor-pointer items-center gap-[var(--space-2)] rounded-sm border-0 bg-transparent px-[var(--space-2)] text-left text-ui-row text-subtle focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring)] focus-visible:outline-accent",
        active ? "bg-selected text-ink" : "hover:bg-hover"
      )}
    >
      <Icon name={icon} size="md" className="shrink-0" aria-hidden />
      <span className="min-w-0 flex-1 truncate text-ink">{label}</span>
    </button>
  );
}

/** Горизонтальный разделитель секций сайдбара. */
export function SidebarDivider({ className, ...props }: ComponentProps<"hr">) {
  return (
    <hr
      className={cn(
        "my-[var(--space-1)] h-px w-full flex-none border-0 bg-line",
        className
      )}
      {...props}
    />
  );
}

/** Заголовок активной секции под разделителем («Чаты», «Документы», «Базы знаний»). */
export function SidebarPaneHead({
  className,
  ...props
}: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex h-[var(--row-h)] items-center justify-between pr-[var(--space-2)] pl-[var(--space-4)] text-[length:var(--text-sm)] leading-[var(--leading-ui)] font-semibold text-ink",
        className
      )}
      {...props}
    />
  );
}

/** Список строк в сайдбаре. */
export function SidebarList({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex flex-col gap-[var(--space-0-5)] px-[var(--space-2)]",
        className
      )}
      {...props}
    />
  );
}

/** Подзаголовок группы в списке («Закреплённые», «Сегодня», «Главы», «В папках»). */
export function SidebarGroup({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "px-[var(--space-2)] pt-[var(--space-2)] pb-[var(--space-1)] text-[length:var(--text-xs)] leading-[var(--leading-snug)] font-medium text-subtle first:pt-[var(--space-1)]",
        className
      )}
      {...props}
    />
  );
}

export interface SidebarActionRowProps {
  rowProps: ListRowProps;
  hovered?: boolean;
  pinned?: boolean;
  onPin?: () => void;
  onMenu?: () => void;
  className?: string;
}

/** Строка списка с накладываемыми при наведении действиями закрепления и меню. */
export function SidebarActionRow({
  rowProps,
  hovered = false,
  pinned = false,
  onPin,
  onMenu,
  className,
}: SidebarActionRowProps) {
  const showOverlay = Boolean(onPin || onMenu);

  return (
    <div
      className={cn(
        "group/frow relative flex items-center",
        hovered && "is-hover",
        className
      )}
    >
      <ListRow
        {...rowProps}
        className={cn(
          "h-[var(--row-h)] w-full gap-[var(--space-2)] px-[var(--space-2)]",
          showOverlay &&
            !rowProps.active &&
            "group-hover/frow:bg-hover group-hover/frow:pr-[calc(var(--space-8)+var(--tile-24)+var(--space-2))]",
          hovered &&
            !rowProps.active &&
            "bg-hover pr-[calc(var(--space-8)+var(--tile-24)+var(--space-2))]",
          rowProps.active && "bg-selected hover:bg-selected",
          rowProps.className
        )}
      />
      {onPin ? (
        <button
          type="button"
          aria-label={pinned ? "Открепить" : "Закрепить"}
          onClick={(event) => {
            event.stopPropagation();
            onPin();
          }}
          className={cn(
            "absolute right-[calc(var(--space-6)+var(--space-1))] inline-flex size-[var(--tile-24)] cursor-pointer items-center justify-center rounded-check border-0 bg-transparent p-0 text-muted opacity-0 group-focus-within/frow:opacity-100 group-hover/frow:opacity-100 hover:bg-selected hover:text-ink",
            hovered && "opacity-100"
          )}
        >
          <Icon name={pinned ? "pin-off" : "pin"} size="md" />
        </button>
      ) : null}
      {onMenu ? (
        <button
          type="button"
          aria-label="Действия"
          onClick={(event) => {
            event.stopPropagation();
            onMenu();
          }}
          className={cn(
            "absolute right-[var(--space-1-5)] inline-flex size-[var(--tile-24)] cursor-pointer items-center justify-center rounded-check border-0 bg-transparent p-0 text-muted opacity-0 group-focus-within/frow:opacity-100 group-hover/frow:opacity-100 hover:bg-selected hover:text-ink",
            hovered && "opacity-100"
          )}
        >
          <Icon name="ellipsis" size="md" />
        </button>
      ) : null}
    </div>
  );
}

/** Кнопка раскрытия скрытых строк («Ещё 4»). */
export function SidebarMore({ className, ...props }: ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={cn(
        "flex h-[var(--row-h)] w-full cursor-pointer items-center rounded-sm border-0 bg-transparent px-[var(--space-2)] text-left font-[inherit] text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle hover:bg-hover hover:text-ink focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring)] focus-visible:outline-accent",
        className
      )}
      {...props}
    />
  );
}

/** Пустое состояние списка сайдбара. */
export function SidebarEmpty({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "px-[var(--space-3)] py-[var(--space-6)] text-center text-[length:var(--text-sm)] leading-[var(--leading-normal)] text-subtle",
        className
      )}
      {...props}
    />
  );
}

/** Обёртка сегментированного фильтра в сайдбаре «Мои агенты». */
export function SidebarSegmentedWrap({
  className,
  ...props
}: ComponentProps<"div">) {
  return (
    <div
      className={cn("px-[var(--space-2)] pb-[var(--space-2)]", className)}
      {...props}
    />
  );
}
