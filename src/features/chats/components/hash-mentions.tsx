"use client";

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
      className="absolute bottom-[calc(100%+8px)] left-0 z-popover flex w-[400px] flex-col overflow-hidden rounded-xl border border-border-strong bg-surface shadow-popover"
    >
      <div className="flex h-[34px] items-center gap-1.5 border-b border-separator px-3 text-label text-subtle-foreground">
        <span className="min-w-0 flex-1 truncate">
          {query ? `Источники · «${query}»` : "Источники"}
        </span>
        <span className="tabular-nums">{sources.length}</span>
      </div>
      <div className="max-h-[300px] overflow-y-auto p-1">
        {sources.length === 0 ? (
          <div className="px-2.5 py-2.5 text-ui text-subtle-foreground">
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
                  <span className="truncate text-body">
                    {parts.pre}
                    {parts.hit && <b className="font-semibold">{parts.hit}</b>}
                    {parts.post}
                  </span>
                  <span className="truncate text-meta text-subtle-foreground">
                    {mentionMeta(source.tags)}
                  </span>
                </span>
              </button>
            );
          })
        )}
      </div>
      <div className="flex h-8 items-center gap-1.5 border-t border-separator px-3 text-meta text-subtle-foreground">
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
        "inline-flex h-[18px] items-center rounded-full bg-hover px-[7px] font-medium text-muted-foreground",
        className
      )}
    >
      {children}
    </span>
  );
}

function MentionGlyph({ sheet }: { sheet: boolean }) {
  return (
    <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-label-blue-soft text-label-blue">
      {sheet ? (
        <svg
          viewBox="0 0 24 24"
          className="size-3.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.25"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <rect x="4.5" y="4.5" width="15" height="15" rx="2" />
          <path d="M4.5 10h15M10 10v9.5" />
        </svg>
      ) : (
        <svg
          viewBox="0 0 24 24"
          className="size-3.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.25"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="M14 3.5H7.5A2 2 0 0 0 5.5 5.5v13a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V8z" />
          <path d="M14 3.5V8h4.5" />
        </svg>
      )}
    </span>
  );
}
