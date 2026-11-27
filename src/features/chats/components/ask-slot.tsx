"use client";

import type { KeyboardEvent, ReactNode, RefObject } from "react";

/**
 * Место поля ввода. Радиус карточки на холсте 14px, токена нет:
 * стоит ближайший radius-lg. Ширины колонки 720px в токенах тоже нет,
 * поэтому карточка занимает ширину колонки с отступом space-6.
 */
export function AskSlot({
  label,
  role,
  onKeyDown,
  cardRef,
  children,
}: {
  label: string;
  role: "alertdialog" | "group";
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
  cardRef?: RefObject<HTMLDivElement | null>;
  children: ReactNode;
}) {
  return (
    <div className="shrink-0 px-6 pb-[18px]">
      <div
        ref={cardRef}
        role={role}
        aria-label={label}
        tabIndex={-1}
        onKeyDown={onKeyDown}
        className="mx-auto max-w-[720px] rounded-[var(--radius-xl)] border border-line-control bg-surface p-4 text-ink shadow-hairline outline-none"
      >
        {children}
      </div>
    </div>
  );
}
