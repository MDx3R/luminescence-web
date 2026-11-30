"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { Icon, type IconName } from "@/components/icon";
import { ContextMenu } from "@/components/ui/context-menu";
import { IconButton } from "@/components/ui/icon-button";
import { RingSpinner } from "@/components/ui/ring-spinner";
import { sourceQueries } from "@/features/sources/api";
import type { Source } from "@/features/sources/model";
import { scopesOfTags } from "@/features/sources/scope-tags";
import { useSourceMenu } from "@/features/sources/use-source-menu";
import {
  sourceColumnTitle,
  sourceColumnZones,
  type SourceColumnZone,
} from "@/features/sources/zones";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

const FILE_TILE_CLASS: Record<string, string> = {
  PDF: "bg-danger-tint text-diff-del",
  DOC: "bg-info-tint text-cite",
  CSV: "bg-success-tint text-success",
  XLS: "bg-success-tint text-success",
  PPT: "bg-wait-tint text-wait-ink",
};

const ADD_LABEL: Record<SourceColumnZone, string> = {
  areas: "Новая область",
  tags: "Новый тег",
  bases: "Новая база",
  sources: "Добавить источник · Ctrl + U",
};

/** Панель источников: шапка с поиском, 4 зоны и список с 20px-слотом действий. */
export function SourcesPanel({
  folderId,
  zone: controlledZone,
  selectedId,
  onZone,
  onSelect,
}: {
  folderId?: string;
  zone?: SourceColumnZone;
  selectedId?: string | null;
  onZone?: (zone: SourceColumnZone) => void;
  onSelect?: (id: string) => void;
} = {}) {
  const { data: allSources } = useSuspenseQuery(sourceQueries.list());
  const sources = folderId
    ? allSources.filter((item) => item.folderIds.includes(folderId))
    : allSources;
  const { data: scopes } = useSuspenseQuery(sourceQueries.scopes());
  const { data: tags } = useSuspenseQuery(sourceQueries.tags());
  const { data: bases } = useSuspenseQuery(sourceQueries.bases());
  const [internalZone, setInternalZone] = useState<SourceColumnZone>("sources");
  const zone = controlledZone ?? internalZone;
  const setZone = onZone ?? setInternalZone;
  const [selectedFilter, setSelectedFilter] = useState<string | null>(
    selectedId ?? null
  );
  const currentFilter = selectedId !== undefined ? selectedId : selectedFilter;
  void onSelect;
  void currentFilter;

  return (
    <div className="flex h-full w-[var(--sidebar-w)] min-w-0 shrink-0 flex-col border-r border-line bg-bg">
      <div className="flex h-[var(--rail-w)] shrink-0 items-center gap-[var(--space-0-5)] pr-2 pl-4">
        <h2 className="min-w-0 flex-1 truncate text-ui-title text-ink">
          Источники
        </h2>
        <IconButton label="Найти в источниках" tooltipAlign="end">
          <Icon name="search" size="lg" />
        </IconButton>
      </div>
      <div className="flex shrink-0 flex-col gap-[var(--space-0-5)] border-b border-line px-2 pt-1 pb-2">
        {sourceColumnZones.map((item) => {
          const pressed = item.id === zone;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={pressed}
              onClick={() => setZone(item.id)}
              className={cn(
                "flex h-[var(--zone-h)] w-full cursor-pointer items-center gap-2 rounded-md px-2 text-left text-ui-row text-ink hover:bg-hover",
                pressed && "bg-selected"
              )}
            >
              <span
                aria-hidden
                className="inline-flex size-[18px] shrink-0 items-center justify-center text-muted"
              >
                <Icon name={item.icon} size="md" />
              </span>
              <span className="min-w-0 flex-1 truncate">{item.label}</span>
            </button>
          );
        })}
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-[var(--space-0-5)] overflow-y-auto px-2 pt-2 pb-4">
        <div className="flex h-[var(--row-h)] shrink-0 items-center justify-between pr-[var(--space-0-5)] pl-2">
          <h3 className="min-w-0 truncate text-ui-title text-ink">
            {sourceColumnTitle(zone)}
          </h3>
          <span className="flex items-center gap-[var(--space-0-5)]">
            <IconButton
              label={zone === "sources" ? "Фильтр" : "Сортировка"}
              className="size-[var(--seg-h)]"
            >
              <Icon
                name={zone === "sources" ? "funnel" : "arrow-up-down"}
                size="md"
              />
            </IconButton>
            <IconButton
              label={ADD_LABEL[zone]}
              tooltipAlign="end"
              className="size-[var(--seg-h)]"
            >
              <Icon name="plus" size="md" />
            </IconButton>
          </span>
        </div>
        {zone === "sources" &&
          sources.map((source) => (
            <SourceRow key={source.id} source={source} />
          ))}
        {zone === "areas" &&
          scopes.map((scope) => (
            <ZoneItemRow
              key={scope.id}
              label={scope.name}
              count={
                sources.filter((s) =>
                  scopesOfTags(s.tags, scopes).some((x) => x.id === scope.id)
                ).length
              }
              active={selectedFilter === scope.id}
              onClick={() =>
                setSelectedFilter(selectedFilter === scope.id ? null : scope.id)
              }
              leading={
                <span
                  aria-hidden
                  className="mx-1 size-2 shrink-0 rounded-[3px]"
                  style={{ background: scope.color ?? "var(--cite)" }}
                />
              }
              actionLabel={`Действия с областью ${scope.name}`}
            />
          ))}
        {zone === "tags" &&
          tags.map((tag) => (
            <ZoneItemRow
              key={tag}
              label={tag}
              count={sources.filter((s) => s.tags.includes(tag)).length}
              active={selectedFilter === tag}
              onClick={() =>
                setSelectedFilter(selectedFilter === tag ? null : tag)
              }
              leading={
                <Icon
                  name="hash"
                  size="md"
                  className="shrink-0 text-accent-ink"
                />
              }
              actionLabel={`Действия с тегом ${tag}`}
            />
          ))}
        {zone === "bases" &&
          bases.map((base) => (
            <ZoneItemRow
              key={base.id}
              label={base.name}
              count={0}
              active={selectedFilter === base.id}
              onClick={() =>
                setSelectedFilter(selectedFilter === base.id ? null : base.id)
              }
              leading={
                <Icon
                  name="library"
                  size="md"
                  className="shrink-0 text-muted"
                />
              }
              actionLabel={`Действия с базой ${base.name}`}
            />
          ))}
      </div>
    </div>
  );
}

function SourceRow({ source }: { source: Source }) {
  const href = routes.source(source.id);
  const current = usePathname() === href;
  const menu = useSourceMenu(source);

  return (
    <ContextMenu title={`Источник · ${source.name}`} entries={menu}>
      <div className="group relative">
        <Link
          href={href}
          aria-current={current ? "page" : undefined}
          className={cn(
            "flex h-[var(--row-h)] w-full items-start gap-2 rounded-sm px-2 pt-[7px] text-left text-ui-row hover:bg-hover",
            current && "bg-selected hover:bg-selected"
          )}
        >
          <SourceTile source={source} />
          {source.status === "indexing" && (
            <span className="inline-flex shrink-0 pt-[3px]">
              <RingSpinner className="size-4" />
            </span>
          )}
          {source.status === "error" && (
            <span className="inline-flex shrink-0 pt-[3px] text-danger">
              <Icon name="circle-alert" size="md" />
            </span>
          )}
          <span
            className={cn(
              "min-w-0 flex-1 truncate pr-[18px]",
              source.status === "indexing" ? "text-subtle" : "text-ink"
            )}
          >
            {source.name}
          </span>
        </Link>
        <MoreSlotButton label={`Действия: ${source.name}`} />
      </div>
    </ContextMenu>
  );
}

function SourceTile({ source }: { source: Source }) {
  if (source.kind === "file") {
    const ext = source.ext ?? source.origin ?? "DOC";
    return (
      <span
        aria-hidden
        className={cn(
          "inline-flex size-[22px] shrink-0 items-center justify-center rounded-sm text-[8.5px] font-semibold tracking-[0.02em]",
          FILE_TILE_CLASS[ext] ?? "bg-rail text-muted"
        )}
      >
        {ext}
      </span>
    );
  }
  if (source.kind === "link") {
    return (
      <span
        aria-hidden
        className="inline-flex size-[22px] shrink-0 items-center justify-center rounded-sm bg-cite-tint text-cite"
      >
        <Icon name="globe" size="md" />
      </span>
    );
  }
  const icon: IconName = source.kind === "chat" ? "chat" : "document";
  const tone = source.kind === "chat" ? "text-accent-ink" : "text-wait-ink";
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex size-[22px] shrink-0 items-center justify-center",
        tone
      )}
    >
      <Icon name={icon} size="md" />
    </span>
  );
}

function ZoneItemRow({
  label,
  count,
  active,
  onClick,
  leading,
  actionLabel,
}: {
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
  leading: React.ReactNode;
  actionLabel: string;
}) {
  return (
    <div className="group relative">
      <button
        type="button"
        aria-pressed={active}
        onClick={onClick}
        className={cn(
          "flex h-[var(--row-h)] w-full cursor-pointer items-center gap-2 rounded-sm px-2 text-left text-ui-row text-ink hover:bg-hover",
          active && "bg-selected hover:bg-selected"
        )}
      >
        {leading}
        <span className="min-w-0 flex-1 truncate">{label}</span>
        <span className="w-[22px] text-right text-ui-meta text-faint tabular-nums group-focus-within:invisible group-hover:invisible">
          {count}
        </span>
      </button>
      <MoreSlotButton label={actionLabel} />
    </div>
  );
}

/** Кнопка «…» в 20px-слоте в 8px от правого края строки (DS 2026-11-25.6). */
function MoreSlotButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      className="pointer-events-none absolute top-1/2 right-2 inline-flex size-[var(--status)] -translate-y-1/2 cursor-pointer items-center justify-center rounded-sm text-muted opacity-0 group-focus-within:pointer-events-auto group-focus-within:opacity-100 group-hover:pointer-events-auto group-hover:opacity-100 hover:text-ink focus-visible:pointer-events-auto focus-visible:opacity-100"
    >
      <Icon name="ellipsis" size="md" />
    </button>
  );
}
