"use client";

import type { ReactNode } from "react";

import { Icon, type IconName } from "@/components/icon";
import { IconButton } from "@/components/ui/icon-button";
import { ListRow, ListSection } from "@/components/ui/list-row";
import { Rail } from "@/components/ui/rail";
import { RingSpinner } from "@/components/ui/ring-spinner";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Tile } from "@/components/ui/tile";
import { cn } from "@/lib/utils";

export type SidebarZoneItem = {
  id: string;
  icon: IconName;
  label: string;
  active?: boolean;
};

type SidebarRailShellProps = {
  activeRail: "folders" | "agents" | "sources";
  children: ReactNode;
  className?: string;
};

/** Контейнер боковой панели. */
export function SidebarFrame({
  title,
  children,
  className,
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <aside aria-label={title} className={cn("flex h-full min-w-0 flex-col bg-bg", className)}>
      {children}
    </aside>
  );
}

/** Общая пара левой рельсы (48px) и сайдбара (280px) в 900px высоте макета. */
export function SidebarRailShell({
  activeRail,
  children,
  className,
}: SidebarRailShellProps) {
  return (
    <div className={cn("flex items-stretch", className)}>
      <Rail aria-label="Основные разделы" className="h-[900px]">
        <IconButton size="lg" label="Главная" className="mb-[var(--space-2)]">
          <span
            aria-hidden="true"
            className="size-[var(--icon-sm)] rounded-pill bg-accent shadow-logo"
          />
        </IconButton>
        <IconButton
          size="lg"
          label="Папки и чаты"
          active={activeRail === "folders"}
        >
          <Icon
            name={activeRail === "folders" ? "folder-open" : "folder"}
            size="lg"
          />
        </IconButton>
        <IconButton
          size="lg"
          label="Мои агенты"
          active={activeRail === "agents"}
        >
          <Icon name="agents" size="lg" />
        </IconButton>
        <IconButton size="lg" label="Библиотека агентов">
          <Icon name="layout-grid" size="lg" />
        </IconButton>
        <IconButton
          size="lg"
          label="Источники"
          active={activeRail === "sources"}
        >
          <Icon name="sources" size="lg" />
        </IconButton>
        <div className="flex-1" />
        <IconButton size="lg" label="Настройки">
          <Icon name="settings" size="lg" />
        </IconButton>
        <IconButton size="lg" label="Аккаунт">
          <span
            aria-hidden="true"
            className="inline-flex size-6 items-center justify-center rounded-pill bg-line text-[11px] font-semibold text-muted"
          >
            Д
          </span>
        </IconButton>
      </Rail>
      {children}
    </div>
  );
}

/** Сайдбар папки с 3 зонами, статусом агента и списком чатов. */
export function FolderZonesSidebar({
  folderName,
  folderLetter,
  runningLabel,
  zones,
  listTitle,
  className,
}: {
  folderName: string;
  folderLetter: string;
  runningLabel?: string;
  zones: SidebarZoneItem[];
  listTitle: string;
  className?: string;
}) {
  const noop = () => {};

  return (
    <aside
      aria-label="Папки и чаты"
      className={cn(
        "relative flex h-[900px] w-[var(--sidebar-w)] flex-col border-r border-line bg-bg text-ui-row",
        className
      )}
    >
      <div className="flex h-12 shrink-0 items-center gap-[2px] px-[var(--space-2)]">
        <button
          type="button"
          className="flex h-[var(--row-h)] min-w-0 flex-1 cursor-pointer items-center gap-[var(--space-2)] rounded-[7px] border-0 bg-transparent px-[6px] text-left text-ink hover:bg-hover"
        >
          <Tile
            size={20}
            radius="check"
            color="var(--accent)"
            tint="var(--accent-tint)"
            className="leading-[1.4]"
          >
            {folderLetter}
          </Tile>
          <span className="min-w-0 flex-1 truncate text-[16px] leading-[1.4] font-semibold">
            {folderName}
          </span>
          <Icon name="chevron-down" size="sm" className="shrink-0 text-subtle" />
        </button>
        <IconButton size="md" label="Настройки папки">
          <Icon name="sliders-horizontal" size="lg" />
        </IconButton>
        <IconButton size="md" label="Поиск">
          <Icon name="search" size="lg" />
        </IconButton>
      </div>

      {runningLabel ? (
        <button
          type="button"
          className="mx-[var(--space-3)] mb-[var(--space-2)] flex w-[calc(100%-24px)] cursor-pointer items-center gap-[var(--space-2)] rounded-md border-0 bg-rail px-[var(--space-2-5)] py-[var(--space-2)] text-left text-ink hover:bg-hover"
        >
          <RingSpinner label="Работает" className="size-3.5" />
          <span className="min-w-0 truncate">{runningLabel}</span>
        </button>
      ) : null}

      <div className="flex flex-col gap-[2px] border-b border-line px-[var(--space-2)] pt-[var(--space-1)] pb-[var(--space-2)]">
        {zones.map((zone) => (
          <button
            key={zone.id}
            type="button"
            aria-pressed={Boolean(zone.active)}
            className={cn(
              "flex h-[var(--zone-h)] w-full cursor-pointer items-center gap-[var(--space-2)] rounded-md border-0 px-[var(--space-2)] text-left text-ui-row font-medium text-ink",
              zone.active ? "bg-selected" : "bg-transparent hover:bg-hover"
            )}
          >
            <span className="inline-flex size-[18px] shrink-0 items-center justify-center">
              <Icon
                name={zone.icon}
                size="md"
                className={zone.active ? "text-ink" : "text-muted"}
              />
            </span>
            <span className="min-w-0 flex-1 truncate">{zone.label}</span>
          </button>
        ))}
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-[2px] overflow-y-auto px-[var(--space-2)] pt-[var(--space-2)] pb-5">
        <div className="flex h-[var(--row-h)] items-center justify-between pr-[2px] pl-[var(--space-2)]">
          <span className="text-[16px] leading-[1.4] font-semibold text-ink">
            {listTitle}
          </span>
          <IconButton size="sm" label="Новый чат" className="size-[var(--seg-h)]">
            <Icon name="plus" size="md" />
          </IconButton>
        </div>

        <ListSection className="pt-[var(--space-3)] leading-[1.35] text-subtle">
          Закреплённые
        </ListSection>
        <ListRow
          icon="chat"
          title="Идеи для методологии"
          selected
          hovered
          pinned
          onPinToggle={noop}
          onActions={noop}
        />

        <ListSection className="pt-[var(--space-3)] leading-[1.35] text-subtle">
          Сегодня
        </ListSection>
        <ListRow
          icon="chat"
          title="Структура введения"
          hovered
          onPinToggle={noop}
          onActions={noop}
          className="[&>svg:first-child]:text-muted"
        />
        <ListRow
          icon="chat"
          title="Формулировка гипотезы"
          className="[&>svg:first-child]:text-muted"
        />
        <ListRow
          icon="chat"
          title="Выбор метрик"
          className="[&>svg:first-child]:text-muted"
        />
        <ListRow
          icon="message-circle-dashed"
          title="Черновик аннотации"
          className="[&>svg:first-child]:text-muted"
        />
        <div className="flex h-[var(--row-h)] items-center pl-[var(--space-8)] text-[12px] leading-[1.35] text-subtle">
          Ещё 4
        </div>
      </div>
    </aside>
  );
}

/** Сайдбар источников с 4 зонами и списком файлов. */
export function SourcesSidebarFrame({
  zones,
  className,
}: {
  zones: SidebarZoneItem[];
  className?: string;
}) {
  return (
    <aside
      aria-label="Источники"
      className={cn(
        "relative flex h-[900px] w-[var(--sidebar-w)] flex-col border-r border-line bg-bg text-ui-row",
        className
      )}
    >
      <div className="flex h-12 shrink-0 items-center gap-[2px] pr-[var(--space-2)] pl-[var(--space-4)]">
        <span className="min-w-0 flex-1 truncate text-[16px] leading-[1.4] font-semibold text-ink">
          Источники
        </span>
        <IconButton size="md" label="Найти в источниках">
          <Icon name="search" size="lg" />
        </IconButton>
      </div>

      <div className="flex flex-col gap-[2px] border-b border-line px-[var(--space-2)] pt-[var(--space-1)] pb-[var(--space-2)]">
        {zones.map((zone) => (
          <button
            key={zone.id}
            type="button"
            aria-pressed={Boolean(zone.active)}
            className={cn(
              "flex h-[var(--zone-h)] w-full cursor-pointer items-center gap-[var(--space-2)] rounded-md border-0 px-[var(--space-2)] text-left text-ui-row font-medium text-ink",
              zone.active ? "bg-selected" : "bg-transparent hover:bg-hover"
            )}
          >
            <span className="inline-flex size-[18px] shrink-0 items-center justify-center">
              <Icon
                name={zone.icon}
                size="md"
                className={zone.active ? "text-ink" : "text-muted"}
              />
            </span>
            <span className="min-w-0 flex-1 truncate">{zone.label}</span>
          </button>
        ))}
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-[2px] overflow-y-auto px-[var(--space-2)] pt-[var(--space-2)] pb-5">
        <div className="flex h-[var(--row-h)] items-center justify-between pr-[2px] pl-[var(--space-2)]">
          <span className="text-[16px] leading-[1.4] font-semibold text-ink">
            Источники
          </span>
          <div className="flex items-center gap-[2px]">
            <IconButton
              size="sm"
              active
              label="Фильтр"
              className="size-[var(--seg-h)]"
            >
              <Icon name="funnel" size="md" />
            </IconButton>
            <IconButton
              size="sm"
              label="Добавить источник"
              className="size-[var(--seg-h)]"
            >
              <Icon name="plus" size="md" />
            </IconButton>
          </div>
        </div>

        <div className="flex h-[var(--row-h)] items-center gap-[var(--space-2)] rounded-sm px-[var(--space-2)]">
          <Tile
            size={22}
            ext
            color="var(--danger)"
            tint="var(--danger-tint)"
            className="leading-[1.4]"
          >
            PDF
          </Tile>
          <span className="min-w-0 flex-1 truncate text-ink">
            Lewis et al., RAG.pdf
          </span>
        </div>
        <div className="flex h-[var(--row-h)] items-center gap-[var(--space-2)] rounded-sm px-[var(--space-2)]">
          <Tile size={22} color="var(--cite)" tint="var(--cite-tint)">
            <Icon name="globe" size="md" />
          </Tile>
          <span className="min-w-0 flex-1 truncate text-ink">
            arXiv 2409.01234
          </span>
        </div>
        <div className="flex h-[var(--row-h)] items-center gap-[var(--space-2)] rounded-sm px-[var(--space-2)]">
          <Tile
            size={22}
            ext
            color="var(--danger)"
            tint="var(--danger-tint)"
            className="leading-[1.4]"
          >
            PDF
          </Tile>
          <span className="min-w-0 flex-1 truncate text-ink">
            Методичка кафедры.pdf
          </span>
        </div>
      </div>

      <div
        role="menu"
        aria-label="Фильтр и сортировка"
        className="absolute top-[272px] right-2 z-[4] flex w-[216px] flex-col rounded-lg border border-line-strong bg-surface p-[5px] shadow-pop"
      >
        <div className="relative">
          <div className="flex h-[var(--row-h)] items-center gap-[var(--space-2)] rounded-sm px-[var(--space-2)] text-ui-row font-normal text-ink">
            <Icon name="arrow-up-down" size="md" className="text-muted" />
            <span className="min-w-0 flex-1">Сортировка</span>
            <Icon name="chevron-right" size="sm" className="ml-auto text-subtle" />
          </div>
        </div>
        <div className="relative">
          <div className="flex h-[var(--row-h)] items-center gap-[var(--space-2)] rounded-sm bg-hover px-[var(--space-2)] text-ui-row font-normal text-ink">
            <Icon name="eye" size="md" className="text-muted" />
            <span className="min-w-0 flex-1">Показать</span>
            <Icon name="chevron-right" size="sm" className="ml-auto text-subtle" />
          </div>
          <div className="absolute top-0 left-full z-[2] pl-[6px]">
            <div
              role="menu"
              aria-label="Показать"
              className="flex w-[240px] flex-col rounded-lg border border-line-strong bg-surface p-[5px] shadow-pop"
            >
              <div className="px-[var(--space-2)] pt-[var(--space-2)] pb-[2px] text-[12px] leading-[1.35] font-medium text-subtle">
                Тип
              </div>
              {[
                { icon: "layers" as const, label: "Все", checked: true },
                { icon: "file-text" as const, label: "Файлы" },
                { icon: "globe" as const, label: "Ссылки" },
                { icon: "chat" as const, label: "Из чата" },
                { icon: "file-text" as const, label: "Из документа" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex h-[var(--row-h)] items-center gap-[var(--space-2)] rounded-sm px-[var(--space-2)] text-ui-row font-normal text-ink"
                >
                  <Icon name={item.icon} size="md" className="text-muted" />
                  <span className="min-w-0 flex-1">{item.label}</span>
                  {item.checked ? (
                    <Icon name="check" size="md" className="ml-auto text-ink" />
                  ) : null}
                </div>
              ))}
              <div className="mx-[var(--space-1-5)] my-[var(--space-1)] h-px bg-line" />
              <div className="px-[var(--space-2)] pt-[var(--space-2)] pb-[2px] text-[12px] leading-[1.35] font-medium text-subtle">
                Статус
              </div>
              {[
                { icon: "circle-x" as const, label: "С ошибкой" },
                { icon: "sources" as const, label: "Читается" },
                { icon: "bell" as const, label: "Следим за страницей" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex h-[var(--row-h)] items-center gap-[var(--space-2)] rounded-sm px-[var(--space-2)] text-ui-row font-normal text-ink"
                >
                  <Icon name={item.icon} size="md" className="text-muted" />
                  <span className="min-w-0 flex-1">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}

/** Сайдбар «Мои агенты» с фильтром и списком агентов. */
export function MyAgentsSidebarFrame({
  className,
}: {
  className?: string;
}) {
  const noop = () => {};
  return (
    <aside
      aria-label="Мои агенты"
      className={cn(
        "relative flex h-[900px] w-[var(--sidebar-w)] flex-col border-r border-line bg-bg text-ui-row",
        className
      )}
    >
      <div className="flex h-12 shrink-0 items-center gap-[2px] pr-[var(--space-2)] pl-[var(--space-4)]">
        <span className="min-w-0 flex-1 truncate text-[16px] leading-[1.4] font-semibold text-ink">
          Мои агенты
        </span>
        <IconButton size="md" label="Новый агент">
          <Icon name="plus" size="lg" />
        </IconButton>
        <IconButton size="md" label="Найти агента">
          <Icon name="search" size="lg" />
        </IconButton>
      </div>

      <div className="px-[var(--space-2)] pt-[var(--space-1)] pb-[6px]">
        <SegmentedControl
          label="Фильтр агентов"
          value="all"
          onValueChange={noop}
          disableTooltip
          itemClassName="data-pressed:shadow-hairline"
          options={[
            { value: "all", label: "Все", icon: "layout-grid" },
            { value: "folders", label: "В папках", icon: "agents" },
            { value: "library", label: "Библиотека", icon: "layout-grid" },
          ]}
        />
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-[2px] overflow-y-auto px-[var(--space-2)] pb-5">
        <ListSection className="pt-[6px] leading-[1.35] text-subtle">
          В папках
        </ListSection>
        <div className="flex h-[var(--row-h)] items-center gap-[var(--space-2)] rounded-sm px-[var(--space-2)]">
          <Tile
            size={18}
            color="var(--accent-ink)"
            tint="var(--accent-tint)"
            className="text-[10px] leading-[1.5]"
          >
            А
          </Tile>
          <span className="min-w-0 flex-1 truncate text-ink">Аналитик</span>
        </div>
        <div className="flex h-[var(--row-h)] items-center gap-[var(--space-2)] rounded-sm px-[var(--space-2)]">
          <Tile
            size={18}
            color="var(--cite)"
            tint="var(--cite-tint)"
            className="text-[10px] leading-[1.5]"
          >
            Н
          </Tile>
          <span className="min-w-0 flex-1 truncate text-ink">
            Научный руководитель
          </span>
        </div>

        <ListSection className="pt-[var(--space-3)] leading-[1.35] text-subtle">
          Библиотека
        </ListSection>
        <div className="flex h-[var(--row-h)] items-center gap-[var(--space-2)] rounded-sm px-[var(--space-2)]">
          <Tile
            size={18}
            color="var(--info)"
            tint="var(--info-tint)"
            className="text-[10px] leading-[1.5]"
          >
            Р
          </Tile>
          <span className="min-w-0 flex-1 truncate text-ink">Редактор</span>
        </div>
      </div>

      <div className="border-t border-hover p-[var(--space-2)]">
        <button
          type="button"
          className="flex h-[var(--row-h)] w-full cursor-pointer items-center gap-[var(--space-2)] rounded-sm border-0 bg-transparent px-[var(--space-2)] text-left text-ui-row text-muted hover:bg-hover hover:text-ink"
        >
          <Icon name="layout-grid" size="lg" className="size-4" />
          Библиотека агентов
        </button>
      </div>
    </aside>
  );
}
