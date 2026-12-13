"use client";

import { useEffect, useRef } from "react";

import { cn } from "@/shared/lib/utils";

export interface RenameFieldProps {
  value: string;
  ariaLabel?: string;
  onChange: (value: string) => void;
  onCommit: () => void;
  onCancel: () => void;
  className?: string;
}

/** Инлайн-поле переименования в строке сайдбара или шапке диалога. */
export function RenameField({
  value,
  ariaLabel = "Новое название",
  onChange,
  onCommit,
  onCancel,
  className,
}: RenameFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const cancelledRef = useRef(false);

  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.focus();
    el.select();
  }, []);

  return (
    <input
      ref={inputRef}
      type="text"
      value={value}
      aria-label={ariaLabel}
      onChange={(event) => onChange(event.target.value)}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          onCommit();
        } else if (event.key === "Escape") {
          event.preventDefault();
          cancelledRef.current = true;
          onCancel();
        }
      }}
      onBlur={() => {
        if (cancelledRef.current) {
          cancelledRef.current = false;
          return;
        }
        onCommit();
      }}
      className={cn(
        "box-border h-[var(--seg-h)] min-w-0 flex-1 rounded-sm border border-accent bg-surface px-[var(--space-2)] font-sans text-ui-row text-ink outline-none",
        className
      )}
    />
  );
}
