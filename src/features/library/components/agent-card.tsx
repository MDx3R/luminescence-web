"use client";

import { Icon } from "@/components/icon";
import { GlyphIcon } from "@/features/agents/glyphs";
import { hueOf, type AgentGlyph } from "@/features/agents/model";
import { cn } from "@/lib/utils";

export type AgentCardBadge = {
  label: string;
  icon: "check" | "globe";
  tip?: string;
};

export type AgentCardProps = {
  name: string;
  author: string;
  official?: boolean;
  role: string;
  glyph: AgentGlyph;
  hue?: number;
  tileBg?: string;
  tileColor?: string;
  model: string;
  toolsCount: number;
  toolsTitle?: string;
  copiesLabel: string | number;
  badge?: AgentCardBadge | null;
  updateBadge?: boolean;
  hovered?: boolean;
  onClick?: () => void;
  className?: string;
};

/** Карточка агента в каталоге библиотеки. */
export function AgentCard({
  name,
  author,
  official = false,
  role,
  glyph,
  hue = 0,
  tileBg,
  tileColor,
  model,
  toolsCount,
  toolsTitle,
  copiesLabel,
  badge,
  updateBadge = false,
  hovered = false,
  onClick,
  className,
}: AgentCardProps) {
  const palette = hueOf(hue);
  const bg = tileBg ?? palette.tint;
  const color = tileColor ?? palette.color;

  return (
    <button
      type="button"
      aria-label={name}
      onClick={onClick}
      className={cn(
        "group box-border flex w-full min-w-0 cursor-pointer flex-col gap-2.5 overflow-hidden rounded-lg border border-line bg-surface p-4 text-left text-ink transition-[border-color,box-shadow] duration-fast ease-standard hover:border-scroll hover:shadow-card",
        hovered && "border-scroll shadow-card",
        className
      )}
    >
      <span className="flex items-center gap-3">
        <span
          aria-hidden
          className="inline-flex size-[var(--row-h)] shrink-0 items-center justify-center rounded-card"
          style={{ backgroundColor: bg, color }}
        >
          <GlyphIcon glyph={glyph} size={18} />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="truncate text-[14px] leading-[1.4] font-semibold">
            {name}
          </span>
          <span className="inline-flex items-center gap-[5px] text-[12px] leading-[1.35] whitespace-nowrap text-subtle">
            {author}
            {official && (
              <span
                aria-label="Шаблон Luminescence"
                title="Шаблон Luminescence"
                className="inline-flex size-3.5 items-center justify-center rounded-pill bg-accent text-on-ink"
              >
                <Icon name="check" size="xs" />
              </span>
            )}
          </span>
        </span>
        {badge && (
          <span
            title={badge.tip}
            className="inline-flex h-5 shrink-0 items-center gap-1 rounded-pill bg-csv-tint px-[7px] text-[11px] text-csv"
          >
            <Icon name={badge.icon === "globe" ? "globe" : "check"} size="xs" />
            {badge.label}
          </span>
        )}
      </span>
      <span className="line-clamp-2 min-h-[var(--palette-row-h)] text-[16px] leading-[1.6] text-ink-body">
        {role}
      </span>
      <span className="mt-auto flex min-w-0 items-center gap-3 text-[12px] leading-[1.35] whitespace-nowrap text-subtle">
        {model === "Auto" ? (
          <span
            title="Auto"
            className="inline-flex shrink-0 items-center gap-1 text-accent-ink"
          >
            <Icon name="quick-actions" size="md" />
            {model}
          </span>
        ) : (
          <span className="min-w-0 flex-1 truncate text-muted">{model}</span>
        )}
        <span
          title={toolsTitle}
          className="inline-flex shrink-0 items-center gap-1"
        >
          <Icon name="pencil" size="sm" />
          {toolsCount}
        </span>
        <span className="inline-flex shrink-0 items-center gap-1">
          <Icon name="copy" size="sm" />
          {copiesLabel}
        </span>
        {updateBadge && (
          <span className="ml-auto inline-flex h-5 shrink-0 items-center rounded-pill bg-accent-tint px-[7px] text-[11px] text-accent-ink group-hover:hidden">
            новая версия
          </span>
        )}
        <span
          className={cn(
            "ml-auto shrink-0 items-center gap-1 font-medium text-accent-ink",
            hovered ? "inline-flex" : "hidden group-hover:inline-flex"
          )}
        >
          Открыть
          <Icon name="chevron-right" size="sm" />
        </span>
      </span>
    </button>
  );
}
