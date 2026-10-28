"use client";

import { ContextMenu as ContextMenuPrimitive } from "@base-ui/react/context-menu";
import Link from "next/link";
import type { ReactElement } from "react";

import { MenuItem, MenuSeparator } from "@/components/ui/menu";
import type { ScreenHref } from "@/lib/routes";
import { cn } from "@/lib/utils";

type ContextMenuAction = {
  label: string;
  /** Подсказка справа моноширинным: клавиша или формат файла. */
  hint?: string;
  /** Удаление: красным. */
  danger?: boolean;
  disabled?: boolean;
};

/** Пункт меню: переход, действие или разделитель групп. */
export type ContextMenuEntry =
  | (ContextMenuAction & { kind: "link"; href: ScreenHref })
  | (ContextMenuAction & { kind: "action"; onSelect: () => void })
  | { kind: "separator"; id: string };

/**
 * Меню по правой кнопке у строки сайдбара или карточки. Строка остаётся
 * собой: ссылкой или кнопкой; меню — дополнительный способ действовать.
 */
function ContextMenu({
  title,
  entries,
  children,
}: {
  /** «Чат · Выбор темы»: что за сущность и какая. */
  title: string;
  entries: ContextMenuEntry[];
  children: ReactElement;
}) {
  return (
    <ContextMenuPrimitive.Root>
      <ContextMenuPrimitive.Trigger render={children} />
      <ContextMenuPrimitive.Portal>
        <ContextMenuPrimitive.Positioner className="z-popover">
          <ContextMenuPrimitive.Popup
            aria-label={title}
            className="flex w-60 flex-col rounded-card border border-border-strong bg-surface p-1 shadow-popover outline-none"
          >
            <div className="truncate px-2 py-[5px] text-caption text-subtle-foreground">
              {title}
            </div>
            {entries.map((entry) =>
              entry.kind === "separator" ? (
                <MenuSeparator key={entry.id} />
              ) : (
                <ContextMenuItem key={entry.label} entry={entry} />
              )
            )}
          </ContextMenuPrimitive.Popup>
        </ContextMenuPrimitive.Positioner>
      </ContextMenuPrimitive.Portal>
    </ContextMenuPrimitive.Root>
  );
}

function ContextMenuItem({
  entry,
}: {
  entry: Exclude<ContextMenuEntry, { kind: "separator" }>;
}) {
  const className = cn(
    "data-disabled:cursor-default data-disabled:text-subtle-foreground",
    entry.danger && "text-danger"
  );
  const content = (
    <>
      <span className="min-w-0 flex-1 truncate">{entry.label}</span>
      {entry.hint && (
        <span className="font-mono text-micro whitespace-nowrap text-subtle-foreground">
          {entry.hint}
        </span>
      )}
    </>
  );

  return entry.kind === "link" ? (
    <MenuItem
      disabled={entry.disabled}
      render={<Link href={entry.href} />}
      className={className}
    >
      {content}
    </MenuItem>
  ) : (
    <MenuItem
      disabled={entry.disabled}
      onClick={entry.onSelect}
      className={className}
    >
      {content}
    </MenuItem>
  );
}

export { ContextMenu };
