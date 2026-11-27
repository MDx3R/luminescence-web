"use client";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { CitedSource } from "@/features/chats/model";
import { cn } from "@/lib/utils";

const citationClassName =
  "inline-flex h-4 min-w-4 shrink-0 items-center justify-center rounded bg-label-blue-soft px-1 align-[1px] font-sans text-caption leading-none font-semibold text-label-blue";

/**
 * Номер ссылки в тексте: подсказка с источником. В ответе чата клик
 * открывает карту запроса.
 */
export function CitationButton({
  citation,
  source,
  onClick,
}: {
  citation: number;
  source: CitedSource | undefined;
  onClick?: () => void;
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
          "hover:bg-label-blue-hover mx-px",
          onClick && "cursor-pointer"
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
