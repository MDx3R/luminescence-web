"use client";

import { useSuspenseQuery } from "@tanstack/react-query";

import { Icon } from "@/components/icon";
import { IconButton } from "@/components/ui/icon-button";
import { sourceQueries } from "@/features/sources/api";
import {
  sourceColumnTitle,
  sourceColumnZones,
  type SourceColumnZone,
} from "@/features/sources/zones";
import { cn } from "@/lib/utils";

/** Левая колонка документа в кадре «Источники»: зоны и один список. */
export function SourceColumn({
  folderId,
  zone,
  selectedId,
  onZone,
  onSelect,
}: {
  folderId: string;
  zone: SourceColumnZone;
  selectedId: string | null;
  onZone: (zone: SourceColumnZone) => void;
  onSelect: (id: string) => void;
}) {
  const sources = useSuspenseQuery(sourceQueries.list()).data.filter((item) =>
    item.folderIds.includes(folderId)
  );
  const scopes = useSuspenseQuery(sourceQueries.scopes()).data;
  const tags = useSuspenseQuery(sourceQueries.tags()).data;
  const bases = useSuspenseQuery(sourceQueries.bases()).data;
  const rows =
    zone === "areas"
      ? scopes.map((item) => ({ id: item.id, label: item.name }))
      : zone === "tags"
        ? tags.map((tag) => ({ id: tag, label: `#${tag}` }))
        : zone === "bases"
          ? bases.map((item) => ({ id: item.id, label: item.name }))
          : sources.map((item) => ({ id: item.id, label: item.name }));

  return (
    <aside
      aria-label="Источники"
      className="flex h-full w-[var(--sidebar-sources)] shrink-0 flex-col border-r border-line bg-bg"
    >
      <div className="flex flex-col gap-0.5 border-b border-line px-2 py-1">
        {sourceColumnZones.map((item) => {
          const pressed = item.id === zone;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={pressed}
              onClick={() => onZone(item.id)}
              className={cn(
                "flex h-[var(--row-h)] items-center gap-2 rounded-md px-2 text-left text-ui-row",
                pressed ? "bg-selected text-ink" : "text-muted hover:bg-hover"
              )}
            >
              <Icon name={item.icon} size="md" />
              {item.label}
            </button>
          );
        })}
      </div>
      <div className="flex h-[var(--rail-w)] shrink-0 items-center px-3">
        <h2 className="min-w-0 flex-1 truncate text-ui-title">
          {sourceColumnTitle(zone)}
        </h2>
        <IconButton size="sm" label="Фильтр" aria-expanded={false}>
          <Icon name="funnel" size="md" />
        </IconButton>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-2">
        {rows.map((row) => (
          <button
            key={row.id}
            type="button"
            aria-current={row.id === selectedId ? "true" : undefined}
            onClick={() => onSelect(row.id)}
            className="flex h-[var(--row-h)] w-full items-center rounded-md px-2 text-left text-ui-row text-ink hover:bg-hover aria-[current=true]:bg-selected"
          >
            <span className="min-w-0 flex-1 truncate">{row.label}</span>
          </button>
        ))}
      </div>
    </aside>
  );
}
