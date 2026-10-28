"use client";

import { useRef, useState } from "react";

import { cn } from "@/lib/utils";

/**
 * Поле на месте названия в строке сайдбара. Enter и уход с поля сохраняют,
 * Escape отменяет; пустое имя не сохраняется.
 */
export function RenameField({
  name,
  label,
  onRename,
  onDone,
  className,
}: {
  name: string;
  /** «Новое название чата». */
  label: string;
  onRename: (name: string) => void;
  onDone: () => void;
  className?: string;
}) {
  const [value, setValue] = useState(name);
  // Поле исчезает после Enter или Escape, и уход с него не должен
  // сохранить ещё раз или отменённое имя.
  const finished = useRef(false);

  const finish = (save: boolean) => {
    if (finished.current) return;
    finished.current = true;
    const trimmed = value.trim();
    if (save && trimmed && trimmed !== name) onRename(trimmed);
    onDone();
  };

  return (
    <input
      aria-label={label}
      value={value}
      // Поле появляется по команде из меню: фокус сразу в нём.
      autoFocus
      onFocus={(event) => event.target.select()}
      onChange={(event) => setValue(event.target.value)}
      onBlur={() => finish(true)}
      onKeyDown={(event) => {
        if (event.key === "Enter") finish(true);
        if (event.key === "Escape") finish(false);
      }}
      className={cn(
        "min-w-0 flex-1 rounded-[5px] border border-accent bg-surface px-1.5 py-px text-ui text-foreground outline-none",
        className
      )}
    />
  );
}
