"use client";

import { X } from "lucide-react";
import { type ReactNode, useState } from "react";

import { LayersIcon } from "@/components/icons";
import { IconButton } from "@/components/ui/icon-button";
import { TAG_TONE_CLASS } from "@/features/sources/components/tag-label";
import {
  type SourceFilter,
  isInScope,
  isTagActive,
} from "@/features/sources/filter";
import type { KnowledgeScope, Source } from "@/features/sources/model";
import { tagTone } from "@/features/sources/tags";
import { cn } from "@/lib/utils";

/** Сколько чипов видно до «+ ещё N»: два ряда при обычной ширине панели. */
const VISIBLE_SCOPES = 3;
const VISIBLE_TAGS = 3;

const chipClassName =
  "cursor-pointer rounded border border-border-strong bg-surface";

type SourceFiltersProps = {
  sources: Source[];
  scopes: KnowledgeScope[];
  tags: string[];
  filter: SourceFilter | null;
  onFilterChange: (filter: SourceFilter | null) => void;
};

/** Фильтры панели источников: области знаний и теги, выбран один фильтр. */
export function SourceFilters({
  sources,
  scopes,
  tags,
  filter,
  onFilterChange,
}: SourceFiltersProps) {
  const toggle = (next: SourceFilter, active: boolean) =>
    onFilterChange(active ? null : next);

  return (
    <>
      <FilterGroup title="области знаний">
        <Collapsible items={scopes} visibleCount={VISIBLE_SCOPES} mono={false}>
          {(scope) => {
            const active =
              filter?.kind === "scope" && filter.scopeId === scope.id;
            return (
              <button
                key={scope.id}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  toggle({ kind: "scope", scopeId: scope.id }, active)
                }
                className={cn(
                  chipClassName,
                  "inline-flex items-center gap-1 py-0.5 pr-[7px] pl-[5px] text-meta",
                  active &&
                    "border-transparent bg-label-blue-soft text-label-blue"
                )}
              >
                <LayersIcon aria-hidden className="size-[13px] text-group" />
                {scope.name}
                <span className="text-subtle-foreground">
                  {sources.filter((source) => isInScope(source, scope)).length}
                </span>
              </button>
            );
          }}
        </Collapsible>
      </FilterGroup>
      <FilterGroup
        title="теги"
        action={
          filter && (
            <IconButton
              size="xs"
              label="Сбросить фильтр"
              onClick={() => onFilterChange(null)}
            >
              <X />
            </IconButton>
          )
        }
      >
        <Collapsible items={tags} visibleCount={VISIBLE_TAGS} mono>
          {(tag) => {
            const active = isTagActive(tag, filter, scopes);
            return (
              <button
                key={tag}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  toggle(
                    { kind: "tag", tag },
                    filter?.kind === "tag" && filter.tag === tag
                  )
                }
                className={cn(
                  chipClassName,
                  "px-1.5 py-0.5 font-mono text-micro text-muted-foreground",
                  active && ["border-transparent", TAG_TONE_CLASS[tagTone(tag)]]
                )}
              >
                {tag}
              </button>
            );
          }}
        </Collapsible>
      </FilterGroup>
    </>
  );
}

function FilterGroup({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-1.5 px-2.5">
      <div className="flex h-[22px] items-center justify-between">
        <h3 className="font-mono text-caption font-normal text-subtle-foreground">
          {title}
        </h3>
        {action}
      </div>
      {children}
    </section>
  );
}

/** Ряд чипов, который сворачивается до первых visibleCount и «+ ещё N». */
function Collapsible<Item>({
  items,
  visibleCount,
  mono,
  children,
}: {
  items: Item[];
  visibleCount: number;
  mono: boolean;
  children: (item: Item) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const hidden = items.length - visibleCount;
  const shown = open || hidden <= 0 ? items : items.slice(0, visibleCount);

  return (
    <div className="flex flex-wrap gap-1">
      {shown.map(children)}
      {hidden > 0 && (
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className={cn(
            "cursor-pointer rounded border border-dashed border-input px-1.5 py-0.5 text-muted-foreground hover:bg-hover",
            mono ? "font-mono text-micro" : "text-meta"
          )}
        >
          {open ? "− свернуть" : `+ ещё ${hidden}`}
        </button>
      )}
    </div>
  );
}
