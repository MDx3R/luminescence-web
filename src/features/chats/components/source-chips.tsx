"use client";

import { MoreToggle, useCollapsedList } from "@/components/ui/more-toggle";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { citedHits } from "@/features/chats/answer";
import { CitationNumber } from "@/features/chats/components/citation";
import type { AssistantMessage, CitedSource } from "@/features/chats/model";
import { cn } from "@/lib/utils";

/** Сколько источников видно в свёрнутом ряду под ответом. */
const VISIBLE_SOURCES = 2;

/** Процитированные источники одной строкой тихих pill; остальные — под «+ ещё N». */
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
    <div
      className={cn("flex min-w-0 gap-1.5", open ? "flex-wrap" : "flex-nowrap")}
    >
      {shown.map(({ source, citation }) => (
        <SourcePill key={source.id} source={source} citation={citation} />
      ))}
      <MoreToggle
        hidden={hidden}
        open={open}
        onToggle={toggle}
        className="h-7 rounded-full border-solid border-border bg-surface px-2.5 py-0 text-label text-muted-foreground hover:bg-chrome"
      />
    </div>
  );
}

function SourcePill({
  source,
  citation,
}: {
  source: CitedSource;
  citation: number;
}) {
  const kind = source.origin === "web" ? "Веб-источник" : "Ваш источник";
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <span className="inline-flex h-7 max-w-full min-w-0 items-center gap-1.5 rounded-full border border-border bg-surface pr-2.5 pl-[5px] text-label text-foreground hover:bg-chrome" />
        }
      >
        <CitationNumber citation={citation} />
        <span className="truncate">{source.name}</span>
        <span className="shrink-0 whitespace-nowrap text-edge">
          {source.location}
        </span>
      </TooltipTrigger>
      <TooltipContent>{kind}</TooltipContent>
    </Tooltip>
  );
}
