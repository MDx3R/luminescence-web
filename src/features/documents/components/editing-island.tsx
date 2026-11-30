"use client";

import type { ReactNode } from "react";

import { Icon } from "@/components/icon";
import { cn } from "@/lib/utils";

/** Выделенный фрагмент текста под островком редактирования. */
export function EditingSelection({
  before,
  selected,
  after,
  className,
}: {
  before: string;
  selected: string;
  after: string;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "m-0 max-w-[560px] text-[16px] leading-[1.6] text-ink",
        className
      )}
    >
      {before}
      <span className="bg-accent-tint">{selected}</span>
      {after}
    </p>
  );
}

/** Всплывающий островок форматирования и быстрых действий над выделением. */
export function EditingIsland({
  onQuickActions,
  onComment,
  onInsert,
  onStyle,
  onMark,
  onList,
  onLink,
  onCite,
  className,
}: {
  onQuickActions?: () => void;
  onComment?: () => void;
  onInsert?: () => void;
  onStyle?: () => void;
  onMark?: (mark: "bold" | "italic" | "underline" | "strike" | "code") => void;
  onList?: () => void;
  onLink?: () => void;
  onCite?: () => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "box-content inline-flex h-9 items-center gap-0.5 rounded-pill border border-line-strong bg-surface px-1 shadow-pop",
        className
      )}
    >
      <ToolbarButton label="Быстрые действия" onClick={onQuickActions}>
        <Icon name="quick-actions" size="lg" />
      </ToolbarButton>
      <ToolbarButton label="Комментарий" onClick={onComment}>
        <Icon name="comment" size="md" />
      </ToolbarButton>
      <ToolbarDivider />
      <ToolbarButton label="Вставить" onClick={onInsert}>
        <Icon name="plus" size="md" />
      </ToolbarButton>
      <ToolbarButton wide label="Стиль" onClick={onStyle}>
        Тт
        <Icon name="chevron-down" size="sm" />
      </ToolbarButton>
      <ToolbarDivider />
      <ToolbarButton
        onClick={() => onMark?.("bold")}
        className="font-bold"
      >
        B
      </ToolbarButton>
      <ToolbarButton
        onClick={() => onMark?.("italic")}
        className="font-[Georgia,serif] italic"
      >
        I
      </ToolbarButton>
      <ToolbarButton
        onClick={() => onMark?.("underline")}
        className="underline"
      >
        U
      </ToolbarButton>
      <ToolbarButton
        onClick={() => onMark?.("strike")}
        className="line-through"
      >
        S
      </ToolbarButton>
      <ToolbarButton
        onClick={() => onMark?.("code")}
        className="font-[monospace] text-[12px]"
      >
        {"{}"}
      </ToolbarButton>
      <ToolbarDivider />
      <ToolbarButton wide label="Список" onClick={onList}>
        <Icon name="list" size="md" />
        <Icon name="chevron-down" size="sm" />
      </ToolbarButton>
      <ToolbarDivider />
      <ToolbarButton label="Ссылка" onClick={onLink}>
        <Icon name="link" size="md" />
      </ToolbarButton>
      <button
        type="button"
        aria-label="Ссылка на источник"
        onClick={onCite}
        className="inline-flex h-[var(--control-sm)] w-auto min-w-[var(--control-sm)] cursor-pointer items-center justify-center gap-0.5 rounded-sm border-0 bg-transparent px-2 text-[12px] font-semibold text-muted"
      >
        <span>[</span>1<span>]</span>
      </button>
    </div>
  );
}

function ToolbarButton({
  label,
  wide = false,
  onClick,
  className,
  children,
}: {
  label?: string;
  wide?: boolean;
  onClick?: () => void;
  className?: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cn(
        "inline-flex min-w-[var(--control-sm)] cursor-pointer items-center justify-center gap-0.5 rounded-sm border-0 bg-transparent text-[14px] text-muted",
        wide
          ? "h-[var(--control-md)] px-1.5"
          : "h-[var(--control-sm)] px-1",
        className
      )}
    >
      {children}
    </button>
  );
}

export function ToolbarDivider() {
  return <i aria-hidden className="mx-1 h-4 w-px bg-line not-italic" />;
}
