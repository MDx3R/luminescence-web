import type { ReactNode } from "react";

import { cn } from "@/shared/lib/utils";
import { Icon } from "@/shared/ui/icon";
import { Tile, type TileTone } from "@/shared/ui/tile";

export interface CitationProps {
  mode?: "badge" | "card" | "anchor";
  /** Элемент бейджа: "span" когда бейдж лежит внутри интерактивной кнопки. */
  as?: "button" | "span";
  index?: number;
  title?: ReactNode;
  tone?: TileTone;
  sourceType?: "library" | "web";
  quote?: ReactNode;
  ariaLabel?: string;
  onClick?: () => void;
  className?: string;
  children?: ReactNode;
}

const BADGE_CLASS =
  "cite-badge box-border inline-flex h-[var(--status)] flex-none m-0 cursor-pointer items-center justify-center gap-[var(--space-0-5)] rounded-sm border-0 bg-cite-tint px-[var(--space-1-5)] font-mono text-[length:var(--text-2xs)] leading-none font-medium text-cite transition-colors duration-[var(--duration-fast)] ease-[var(--ease-standard)] hover:bg-info-tint before:content-['['] after:content-[']'] [p_&]:mx-[var(--space-0-5)] [p_&]:align-[1px]";

/** Ссылка-индекс [n] или всплывающая карточка источника с цитатой. */
export function Citation({
  mode = "badge",
  as = "button",
  index,
  title,
  tone = "info",
  sourceType = "library",
  quote,
  ariaLabel,
  onClick,
  className,
  children,
}: CitationProps) {
  const CardTag = mode === "card" ? "div" : "span";
  const TopTag = mode === "card" ? "div" : "span";
  const QuoteTag = mode === "card" ? "p" : "span";

  const cardEl = (
    <CardTag
      className={cn(
        "box-border block w-max max-w-full rounded-lg border border-line-strong bg-surface p-[var(--space-3)] shadow-pop",
        mode === "anchor" &&
          "ds-pop-up absolute bottom-[calc(100%+var(--space-1-5))] left-0 z-[70] hidden w-[var(--panel-w)] max-w-none group-focus-within/cite-anchor:block group-hover/cite-anchor:block max-md:w-[min(var(--panel-w),calc(100vw-var(--space-8)))]",
        mode === "card" && className
      )}
    >
      <TopTag className="flex items-start gap-[var(--space-2)]">
        {index !== undefined ? (
          <span className={cn(BADGE_CLASS, "m-0 flex-none")}>{index}</span>
        ) : null}
        <button
          type="button"
          onClick={onClick}
          className="group/cite-link flex max-w-full min-w-0 cursor-pointer items-start gap-[var(--space-2)] border-0 bg-transparent p-0 text-left font-[inherit] text-[length:var(--text-sm)] leading-[var(--leading-ui)] font-medium text-ink hover:text-cite"
        >
          <span className="min-w-0">{title}</span>
          <Tile size="sm" tone={tone}>
            <Icon
              name={sourceType === "web" ? "globe" : "book"}
              size="sm"
              className="group-hover/cite-link:hidden"
            />
            <Icon
              name="arrow-up-right"
              size="sm"
              className="hidden group-hover/cite-link:block"
            />
          </Tile>
        </button>
      </TopTag>
      {quote ? (
        <QuoteTag className="mt-[var(--space-2)] mb-0 block text-[length:var(--text-sm)] leading-[var(--leading-normal)] [&_mark]:bg-highlight [&_mark]:text-inherit">
          {quote}
        </QuoteTag>
      ) : null}
    </CardTag>
  );

  if (mode === "card") return cardEl;

  const badgeEl =
    as === "span" ? (
      <span className={cn(BADGE_CLASS, "m-0", className)}>
        {index !== undefined ? index : children}
      </span>
    ) : (
      <button
        type="button"
        aria-label={ariaLabel ?? `Источник ${index ?? 1}`}
        onClick={onClick}
        className={cn(BADGE_CLASS, className)}
      >
        {index !== undefined ? index : children}
      </button>
    );

  if (mode === "anchor") {
    return (
      <span className="group/cite-anchor relative inline-flex">
        {badgeEl}
        {cardEl}
      </span>
    );
  }

  return badgeEl;
}
