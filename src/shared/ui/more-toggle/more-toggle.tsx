"use client";

import { useState } from "react";

import { cn } from "@/shared/lib/utils";

export interface CollapsedListResult<Item> {
  shown: Item[];
  hidden: number;
  open: boolean;
  toggle: () => void;
}

/** Список, свёрнутый до первых visibleCount элементов. */
export function useCollapsedList<Item>(
  items: Item[],
  visibleCount: number
): CollapsedListResult<Item> {
  const [open, setOpen] = useState(false);
  const hidden = Math.max(0, items.length - visibleCount);
  return {
    shown: open || hidden === 0 ? items : items.slice(0, visibleCount),
    hidden,
    open,
    toggle: () => setOpen((value) => !value),
  };
}

export interface MoreToggleProps {
  hidden: number;
  open: boolean;
  onToggle: () => void;
  className?: string;
}

/** Пунктирный чип «+ ещё N» / «− свернуть» в конце ряда чипов. */
export function MoreToggle({
  hidden,
  open,
  onToggle,
  className,
}: MoreToggleProps) {
  if (hidden === 0) return null;
  return (
    <button
      type="button"
      aria-expanded={open}
      onClick={onToggle}
      className={cn(
        "shrink-0 cursor-pointer rounded-sm border border-dashed border-line-control px-[var(--space-1-5)] py-[var(--space-0-5)] text-ui-meta text-muted hover:bg-hover",
        className
      )}
    >
      {open ? "− свернуть" : `+ ещё ${hidden}`}
    </button>
  );
}
