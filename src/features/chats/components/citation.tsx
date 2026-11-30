"use client";

import type { ReactNode } from "react";

import { Icon } from "@/components/icon";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { CitedSource } from "@/features/chats/model";
import { cn } from "@/lib/utils";

const citationClassName =
  "inline-flex h-[var(--status)] shrink-0 items-center justify-center gap-[var(--space-0-5)] rounded-sm border-0 bg-cite-tint px-[var(--space-1-5)] mx-[var(--space-0-5)] align-[1px] font-mono text-[10.5px] leading-none font-medium text-cite before:content-['['] after:content-[']']";

/**
 * Номер ссылки в тексте: подсказка с источником. В ответе чата клик
 * открывает карту запроса.
 */
export function CitationButton({
  citation,
  source,
  onClick,
  showTooltip = true,
  className,
}: {
  citation: number;
  source?: CitedSource;
  onClick?: () => void;
  showTooltip?: boolean;
  className?: string;
}) {
  const label = source
    ? `${source.name} · ${source.location}`
    : `Источник ${citation}`;
  const button = (
    <button
      type="button"
      aria-label={`${citation}: ${label}`}
      onClick={onClick}
      className={cn(
        citationClassName,
        "cursor-pointer hover:bg-info-tint",
        className
      )}
    >
      {citation}
    </button>
  );

  if (!showTooltip) return button;

  return (
    <Tooltip>
      <TooltipTrigger render={button} />
      <TooltipContent side="top">{label}</TooltipContent>
    </Tooltip>
  );
}

/** Тот же номер без действия: в чипах источников и списке карты. */
export function CitationNumber({
  citation,
  className,
}: {
  citation: number;
  className?: string;
}) {
  return <span className={cn(citationClassName, className)}>{citation}</span>;
}

type CitationCardProps = {
  citation: number;
  title: string;
  quote: ReactNode;
  external?: boolean;
  onOpen?: () => void;
  className?: string;
};

/** Карточка цитаты источника с переходом к фрагменту или внешнему URL. */
export function CitationCard({
  citation,
  title,
  quote,
  external = false,
  onOpen,
  className,
}: CitationCardProps) {
  return (
    <div
      className={cn(
        "box-border w-max max-w-full rounded-lg border border-line-strong bg-surface p-[var(--space-3)] shadow-pop",
        className
      )}
    >
      <div className="flex items-start gap-[var(--space-2)]">
        <CitationNumber citation={citation} className="mx-0 shrink-0" />
        <button
          type="button"
          onClick={onOpen}
          className={cn(
            "group flex min-w-0 max-w-full cursor-pointer items-start gap-[var(--space-2)] border-0 bg-transparent p-0 text-left text-ui-row font-medium text-ink",
            external ? "hover:text-info" : "hover:text-cite"
          )}
        >
          <span className="min-w-0">{title}</span>
          <span
            aria-hidden="true"
            className={cn(
              "inline-flex size-[var(--space-5)] shrink-0 items-center justify-center rounded-sm",
              external
                ? "bg-info-tint text-info"
                : "bg-cite-tint text-cite"
            )}
          >
            <Icon
              name={external ? "globe" : "sources"}
              size="md"
              className="group-hover:hidden"
            />
            <Icon
              name="arrow-up-right"
              size="md"
              className="hidden group-hover:block"
            />
          </span>
        </button>
      </div>
      <p className="mt-[var(--space-2)] mb-0 text-body-sm text-ink">{quote}</p>
    </div>
  );
}
