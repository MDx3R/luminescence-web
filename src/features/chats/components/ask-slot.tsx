"use client";

import type { KeyboardEvent, ReactNode } from "react";

/**
 * Место поля ввода: карточка подтверждения или вопроса той же ширины.
 */
export function AskSlot({
  label,
  role,
  onKeyDown,
  children,
}: {
  label: string;
  role: "alertdialog" | "group";
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
  children: ReactNode;
}) {
  return (
    <div className="shrink-0 pr-8 pb-[18px] pl-6">
      <div
        role={role}
        aria-label={label}
        tabIndex={-1}
        onKeyDown={onKeyDown}
        className="mx-auto max-w-[720px] rounded-[14px] border border-input bg-surface shadow-hairline outline-none"
      >
        {children}
      </div>
    </div>
  );
}
