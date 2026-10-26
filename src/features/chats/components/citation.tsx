"use client";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { CitedSource } from "@/features/chats/model";
import { cn } from "@/lib/utils";

const citationClassName =
  "inline-flex h-4 min-w-4 shrink-0 items-center justify-center rounded px-1 align-[1px] font-mono text-micro leading-none font-medium text-label-blue bg-label-blue-soft";

/** Номер ссылки в тексте ответа: подсказка с источником, клик — карта запроса. */
export function CitationButton({
  citation,
  source,
  onClick,
}: {
  citation: number;
  source: CitedSource | undefined;
  onClick: () => void;
}) {
  const label = source
    ? `${source.name} · ${source.location}`
    : `Источник ${citation}`;
  return (
    <Tooltip>
      <TooltipTrigger
        aria-label={label}
        onClick={onClick}
        className={cn(
          citationClassName,
          "mx-px cursor-pointer hover:bg-label-blue-hover"
        )}
      >
        {citation}
      </TooltipTrigger>
      <TooltipContent side="top">{label}</TooltipContent>
    </Tooltip>
  );
}

/** Тот же номер без действия: в чипах источников и списке карты. */
export function CitationNumber({ citation }: { citation: number }) {
  return <span className={citationClassName}>{citation}</span>;
}
