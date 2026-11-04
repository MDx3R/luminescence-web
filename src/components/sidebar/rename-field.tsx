"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";
import { type RenameTarget, useRenameStore } from "@/stores/rename";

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
  const input = useRef<HTMLInputElement>(null);
  // Поле исчезает после Enter или Escape, и уход с него не должен
  // сохранить ещё раз или отменённое имя.
  const finished = useRef(false);

  // Поле появляется по пункту контекстного меню. Закрываясь, меню возвращает
  // фокус туда, где он был, поэтому поле забирает его кадром позже.
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      input.current?.focus();
      input.current?.select();
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const finish = (save: boolean) => {
    if (finished.current) return;
    finished.current = true;
    const trimmed = value.trim();
    if (save && trimmed && trimmed !== name) onRename(trimmed);
    onDone();
  };

  return (
    <input
      ref={input}
      aria-label={label}
      value={value}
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

/** Поле переименования, если строку сейчас переименовывают; иначе null. */
export function useRenameField({
  target,
  name,
  label,
  onRename,
}: {
  target: RenameTarget;
  name: string;
  label: string;
  onRename: (name: string) => void;
}): ReactNode {
  const renaming = useRenameStore((state) => state.target === target);
  const stopRename = useRenameStore((state) => state.stopRename);
  if (!renaming) return null;
  return (
    <RenameField
      name={name}
      label={label}
      onRename={onRename}
      onDone={stopRename}
    />
  );
}
