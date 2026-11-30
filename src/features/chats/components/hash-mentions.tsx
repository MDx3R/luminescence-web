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
  className,
}: {
  query: string;
  sources: Source[];
  selected: number;
  onHover: (index: number) => void;
  onPick: (source: Source) => void;
  className?: string;
}) {
  return (
    <div
      role="listbox"
      aria-label="Источники"
      className={cn(
        "z-50 flex w-[400px] flex-col overflow-hidden rounded-[var(--radius-lg)] border border-line-strong bg-surface shadow-pop",
        className ?? "absolute bottom-[calc(100%+8px)] left-0"
      )}
    >
      <div className="px-[var(--space-1-5)] pt-[2px] pb-[var(--space-1-5)]">
        <div className="px-[var(--space-2)] pt-[10px] pb-[var(--space-1)] text-[12px] leading-[1.35] text-faint">
          Источники
        </div>
        {sources.length === 0 ? (
          <div className="px-[var(--space-2)] py-[var(--space-2)] text-[14px] text-subtle">
            Ничего не нашлось
          </div>
        ) : (
          sources.map((source, index) => {
            const parts = highlightName(source.name, query);
            const on = index === selected;
            const isWeb = source.origin === "WEB";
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
                  "flex min-h-[var(--row-h)] w-full cursor-pointer items-center gap-[10px] rounded-[var(--radius-sm)] border-0 px-[var(--space-2)] text-left text-[14px] leading-[1.4] text-ink",
                  on ? "bg-selected" : "bg-transparent hover:bg-hover"
                )}
              >
                <span
                  className={cn(
                    "inline-flex size-[22px] shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-[8.5px] font-semibold tracking-[0.02em]",
                    isWeb ? "bg-cite-tint text-cite" : "bg-danger-tint text-danger"
                  )}
                >
                  {source.origin ?? (isSpreadsheet(source.name) ? "XLS" : "PDF")}
                </span>
                <span className="min-w-0 flex-1 truncate">
                  {parts.pre}
                  {parts.hit && <b className="font-semibold">{parts.hit}</b>}
                  {parts.post}
                </span>
                <span className="min-w-0 flex-initial truncate text-right text-[12px] leading-[1.35] font-normal text-subtle">
                  {source.folderIds.length > 0 && (
                    <>
                      <span className="text-cite">{source.folderIds.join(", ")}</span>
                      {source.tags.length > 0 && (
                        <span className="text-faint"> · </span>
                      )}
                    </>
                  )}
                  <span className="text-tag">
                    {source.tags[0]?.startsWith("#")
                      ? source.tags.join(", ")
                      : mentionMeta(source.tags)}
                  </span>
                </span>
              </button>
            );
          })
        )}
      </div>
      <div className="flex items-center gap-[var(--space-1-5)] border-t border-line p-[var(--space-1-5)] text-[12px] leading-[1.35] text-subtle">
        <KeyHint>Enter</KeyHint> вставить <KeyHint>Esc</KeyHint> закрыть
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
    <kbd
      className={cn(
        "inline-flex h-5 items-center rounded-pill bg-hover px-[var(--space-2)] font-sans text-[12px] leading-none font-medium text-muted",
        className
      )}
    >
      {children}
    </kbd>
  );
}

/** Список агентов по «@» в панели чата. */
export function AgentMentionList({
  agents,
  selected,
  onPick,
  className,
}: {
  agents: readonly {
    id: string;
    initial: string;
    name: string;
    description: string;
  }[];
  selected: number;
  onPick: (id: string) => void;
  className?: string;
}) {
  return (
    <div
      role="listbox"
      aria-label="Позвать агента"
      className={cn(
        "flex w-[400px] flex-col overflow-hidden rounded-[var(--radius-lg)] border border-line-strong bg-surface shadow-pop",
        className
      )}
    >
      <div className="px-[var(--space-1-5)] pt-[2px] pb-[var(--space-1-5)]">
        <div className="px-[var(--space-2)] pt-[10px] pb-[var(--space-1)] text-[12px] leading-[1.35] text-faint">
          Позвать в чат
        </div>
        {agents.map((agent, index) => {
          const on = index === selected;
          return (
            <button
              key={agent.id}
              type="button"
              role="option"
              aria-selected={on}
              onClick={() => onPick(agent.id)}
              className={cn(
                "flex min-h-[var(--row-h)] w-full cursor-pointer items-center gap-[10px] rounded-[var(--radius-sm)] border-0 px-[var(--space-2)] text-left text-[14px] leading-[1.4] text-ink",
                on ? "bg-selected" : "bg-transparent hover:bg-hover"
              )}
            >
              <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-[5px] bg-accent-tint text-[11px] font-semibold text-accent-ink">
                {agent.initial}
              </span>
              <span className="min-w-0 flex-1 truncate">{agent.name}</span>
              <span className="min-w-0 flex-initial truncate text-right text-[12px] leading-[1.35] font-normal text-subtle">
                {agent.description}
              </span>
            </button>
          );
        })}
      </div>
      <div className="flex items-center gap-[var(--space-1-5)] border-t border-line p-[var(--space-1-5)] text-[12px] leading-[1.35] text-subtle">
        <KeyHint>Enter</KeyHint> вставить <KeyHint>Esc</KeyHint> закрыть
      </div>
    </div>
  );
}
