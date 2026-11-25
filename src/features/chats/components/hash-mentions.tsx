"use client";

import { Icon } from "@/components/icon";
import {
  highlightName,
  isSpreadsheet,
  mentionMeta,
} from "@/features/chats/mentions";
import type { Source } from "@/features/sources/model";
import { cn } from "@/lib/utils";

/** Список источников по «#»: Enter вставляет выбранную строку, Esc закрывает. */
export function HashMentionList({
  query,
  sources,
  selected,
  onHover,
  onPick,
}: {
  query: string;
  sources: Source[];
  selected: number;
  onHover: (index: number) => void;
  onPick: (source: Source) => void;
}) {
  return (
    <div
      role="listbox"
      aria-label="Источники"
      className="z-popover rounded-xl border-border-strong shadow-popover absolute bottom-[calc(100%+8px)] left-0 flex w-[400px] flex-col overflow-hidden border bg-surface"
    >
      <div className="border-separator text-label text-subtle-foreground flex h-[34px] items-center gap-1.5 border-b px-3">
        <span className="min-w-0 flex-1 truncate">
          {query ? `Источники · «${query}»` : "Источники"}
        </span>
        <span className="tabular-nums">{sources.length}</span>
      </div>
      <div className="max-h-[300px] overflow-y-auto p-1">
        {sources.length === 0 ? (
          <div className="text-subtle-foreground px-2.5 py-2.5 text-ui">
            Ничего не нашлось
          </div>
        ) : (
          sources.map((source, index) => {
            const parts = highlightName(source.name, query);
            const on = index === selected;
            return (
              <button
                key={source.id}
                type="button"
                role="option"
                aria-selected={on}
                onMouseDown={(event) => {
                  event.preventDefault();
                  onPick(source);
                }}
                onMouseEnter={() => onHover(index)}
                className={cn(
                  "flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-left",
                  on ? "bg-separator" : "hover:bg-chrome"
                )}
              >
                <MentionGlyph sheet={isSpreadsheet(source.name)} />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-body truncate">
                    {parts.pre}
                    {parts.hit && <b className="font-semibold">{parts.hit}</b>}
                    {parts.post}
                  </span>
                  <span className="text-meta text-subtle-foreground truncate">
                    {mentionMeta(source.tags)}
                  </span>
                </span>
              </button>
            );
          })
        )}
      </div>
      <div className="border-separator text-meta text-subtle-foreground flex h-8 items-center gap-1.5 border-t px-3">
        <KeyHint>Enter</KeyHint>
        вставить
        <KeyHint className="ml-2">Esc</KeyHint>
        закрыть
      </div>
    </div>
  );
}

function KeyHint({
  children,
  className,
}: {
  children: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "text-muted-foreground inline-flex h-[18px] items-center rounded-full bg-hover px-[7px] font-medium",
        className
      )}
    >
      {children}
    </span>
  );
}

function MentionGlyph({ sheet }: { sheet: boolean }) {
  return (
    <span className="bg-label-blue-soft text-label-blue inline-flex size-6 shrink-0 items-center justify-center rounded-md">
      <Icon name={sheet ? "layout-grid" : "document"} size="sm" />
    </span>
  );
}
