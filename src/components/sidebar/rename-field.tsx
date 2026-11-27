"use client";

import {
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import { cn } from "@/lib/utils";
import { type RenameTarget, useRenameStore } from "@/stores/rename";

/**
 * Поле на месте названия в строке сайдбара. Enter сохраняет, Escape
 * отменяет. Уход с поля имя не сохраняет; пустое имя тоже не сохраняется.
 * Макет не ставит фокус и не выделяет текст: первая буква не затирает имя.
 */
export function RenameField({
  name,
  label,
  onRename,
  onDone,
  className,
}: {
  name: string;
  /** «Новое название». */
  label: string;
  onRename: (name: string) => void;
  onDone: () => void;
  className?: string;
}) {
  const [value, setValue] = useState(name);
  const setCommit = useRenameStore((state) => state.setCommit);
  // Поле исчезает после Enter, Escape или записи с подложки меню,
  // и повторный вызов не должен сохранить ещё раз или отменённое имя.
  const finished = useRef(false);

  const finish = useCallback(
    (save: boolean) => {
      if (finished.current) return;
      finished.current = true;
      const trimmed = value.trim();
      if (save && trimmed && trimmed !== name) onRename(trimmed);
      onDone();
    },
    [name, onDone, onRename, value]
  );

  useEffect(() => {
    setCommit(() => finish(true));
    return () => setCommit(() => {});
  }, [finish, setCommit]);

  return (
    <input
      aria-label={label}
      value={value}
      onChange={(event) => setValue(event.target.value)}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          finish(true);
        }
        if (event.key === "Escape") {
          event.preventDefault();
          finish(false);
        }
      }}
      className={cn(
        "text-foreground -mx-1 h-[22px] min-w-0 flex-1 rounded-[5px] border border-accent bg-surface px-1 py-0 text-ui outline-none",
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
