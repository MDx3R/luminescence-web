"use client";

import type { ReactNode } from "react";

import { cn } from "@/shared/lib/utils";
import { Icon } from "@/shared/ui/icon";

export type AgentCardBadge =
  | string
  | {
      icon?: ReactNode;
      label: string;
      tip?: string;
    };

export type AgentCardProps = {
  as?: "article" | "button";
  ariaLabel?: string;
  name: string;
  author?: string;
  official?: boolean;
  avatar?: ReactNode;
  badge?: AgentCardBadge | null;
  role?: string;
  model?: ReactNode;
  isAuto?: boolean;
  toolsCount?: number;
  toolsTip?: string;
  copiesCount?: number;
  freshBadge?: string;
  actionLabel?: string | false;
  onAction?: () => void;
  onClick?: () => void;
  className?: string;
};

/** Карточка агента в каталоге библиотеки. */
export function AgentCard({
  as,
  ariaLabel,
  name,
  author,
  official = false,
  avatar,
  badge,
  role,
  model,
  isAuto = false,
  toolsCount,
  toolsTip,
  copiesCount,
  freshBadge,
  actionLabel = "Открыть",
  onAction,
  onClick,
  className,
}: AgentCardProps) {
  const isButton = as === "button" || (Boolean(onClick) && as !== "article");

  const badgeEl = badge ? (
    typeof badge === "string" ? (
      <span className="inline-flex h-[var(--status)] shrink-0 items-center gap-[var(--space-1)] rounded-pill bg-csv-tint px-[var(--space-2)] text-[length:var(--text-xs)] font-medium whitespace-nowrap text-csv">
        {badge}
      </span>
    ) : (
      <span
        title={badge.tip}
        className="inline-flex h-[var(--status)] shrink-0 items-center gap-[var(--space-1)] rounded-pill bg-csv-tint px-[var(--space-2)] text-[length:var(--text-xs)] font-medium whitespace-nowrap text-csv"
      >
        {badge.icon ?? null}
        {badge.label}
      </span>
    )
  ) : null;

  const actionEl =
    actionLabel !== false ? (
      isButton ? (
        <span className="ml-auto inline-flex flex-none items-center gap-[var(--space-1)] font-medium text-accent-ink">
          {actionLabel}
          <Icon name="arrow-right" size="sm" aria-hidden />
        </span>
      ) : (
        <button
          type="button"
          onClick={onAction}
          className="ml-auto inline-flex flex-none cursor-pointer items-center gap-[var(--space-1)] border-0 bg-transparent p-0 font-[inherit] font-medium text-accent-ink"
        >
          {actionLabel}
          <Icon name="arrow-right" size="sm" aria-hidden />
        </button>
      )
    ) : null;

  const content = (
    <>
      <div className="flex items-center gap-[var(--space-3)]">
        {avatar ?? null}
        <div className="flex min-w-0 flex-1 flex-col gap-[var(--space-0-5)]">
          <div className="truncate text-[length:var(--text-sm)] leading-[var(--leading-ui)] font-semibold">
            {name}
          </div>
          {author ? (
            <div className="inline-flex items-center gap-[var(--space-1)] text-[length:var(--text-xs)] leading-[var(--leading-snug)] whitespace-nowrap text-subtle">
              {author}
              {official ? (
                <span
                  title="Официальный агент"
                  className="inline-flex items-center text-info"
                >
                  <Icon name="shield-check" size="sm" aria-hidden />
                </span>
              ) : null}
            </div>
          ) : null}
        </div>
        {badgeEl}
      </div>

      {role ? (
        <p className="m-0 line-clamp-2 min-h-[var(--palette-row-h)] text-[length:var(--text-sm)] leading-[var(--leading-normal)] text-ink-body">
          {role}
        </p>
      ) : null}

      <div className="flex min-w-0 items-center gap-[var(--space-3)] text-[length:var(--text-xs)] leading-[var(--leading-snug)] whitespace-nowrap text-subtle">
        {model ? (
          <span
            className={cn(
              "inline-flex flex-none items-center gap-[var(--space-1)]",
              isAuto && "text-accent-ink"
            )}
          >
            {model}
          </span>
        ) : null}
        {toolsCount !== undefined ? (
          // В luminescence-design@97e716f tipProps(toolsTip) перетирает .agent-meta-item,
          // оставляя inline-контейнер без flex-gap.
          <span
            title={toolsTip}
            className={cn(
              !toolsTip &&
                "inline-flex flex-none items-center gap-[var(--space-1)]"
            )}
          >
            <Icon
              name="pencil"
              size="sm"
              className={toolsTip ? "align-baseline" : undefined}
              aria-hidden
            />
            {`${toolsCount}`}
          </span>
        ) : null}
        {copiesCount !== undefined ? (
          <span className="inline-flex flex-none items-center gap-[var(--space-1)]">
            <Icon name="copy" size="sm" aria-hidden />
            {`${copiesCount}`}
          </span>
        ) : null}
        {freshBadge ? (
          <span className="inline-flex h-[var(--status)] shrink-0 items-center gap-[var(--space-1)] rounded-pill bg-info-tint px-[var(--space-2)] text-[length:var(--text-xs)] font-medium whitespace-nowrap text-info">
            {freshBadge}
          </span>
        ) : null}
        {actionEl}
      </div>
    </>
  );

  const cardClassName = cn(
    "box-border flex w-full min-w-0 flex-col gap-[var(--space-2-5)] overflow-hidden rounded-lg border border-line bg-surface p-[var(--space-4)] text-left text-ink transition-[border-color,box-shadow] duration-[var(--duration-fast)] ease-[var(--ease-standard)] hover:border-scroll hover:shadow-card",
    isButton && "cursor-pointer font-[inherit]",
    className
  );

  if (isButton) {
    return (
      <button
        type="button"
        aria-label={ariaLabel ?? name}
        onClick={onClick}
        className={cardClassName}
      >
        {content}
      </button>
    );
  }

  return (
    <article aria-label={ariaLabel ?? name} className={cardClassName}>
      {content}
    </article>
  );
}
