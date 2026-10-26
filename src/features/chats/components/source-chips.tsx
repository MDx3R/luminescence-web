"use client";

import { Globe } from "lucide-react";

import { LibraryDocumentIcon } from "@/components/icons";
import { MoreToggle, useCollapsedList } from "@/components/ui/more-toggle";
import { citedHits } from "@/features/chats/answer";
import { CitationNumber } from "@/features/chats/components/citation";
import type { AssistantMessage } from "@/features/chats/model";
import { cn } from "@/lib/utils";

/** Сколько источников видно в свёрнутом ряду под ответом. */
const VISIBLE_SOURCES = 2;

/** Процитированные источники одной строкой; остальные — под «+ ещё N». */
export function SourceChips({
  message,
  visible = VISIBLE_SOURCES,
}: {
  message: AssistantMessage;
  /** Сколько чипов в свёрнутом ряду: в узкой панели меньше. */
  visible?: number;
}) {
  const { shown, hidden, open, toggle } = useCollapsedList(
    citedHits(message),
    visible
  );
  if (shown.length === 0) return null;

  return (
    <div className={cn("flex min-w-0 gap-1.5", open && "flex-wrap")}>
      {shown.map(({ source, citation }) => (
        <span
          key={source.id}
          className="inline-flex max-w-full min-w-0 items-center gap-1.5 rounded-md border border-border bg-surface py-[3px] pr-2 pl-1 text-meta"
        >
          <CitationNumber citation={citation} />
          <span
            role="img"
            aria-label={source.origin === "web" ? "веб" : "ваш источник"}
            className="inline-flex shrink-0"
          >
            {source.origin === "web" ? (
              <Globe aria-hidden className="size-[13px] text-tool" />
            ) : (
              <LibraryDocumentIcon className="size-[13px] text-source" />
            )}
          </span>
          <span className="truncate">{source.name}</span>
          {/* Место в источнике сжимается раньше названия. */}
          <span className="shrink-[3] truncate text-subtle-foreground">
            {source.location}
          </span>
        </span>
      ))}
      <MoreToggle
        hidden={hidden}
        open={open}
        onToggle={toggle}
        className="rounded-md px-2 py-[3px]"
      />
    </div>
  );
}
