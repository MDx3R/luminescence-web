"use client";

import { ContextMenu as ContextMenuPrimitive } from "@base-ui/react/context-menu";
import Link from "next/link";
import type { ReactElement } from "react";

import { MenuItem, MenuLinkItem, MenuSeparator } from "@/components/ui/menu";
import type { ScreenHref } from "@/lib/routes";
import { cn } from "@/lib/utils";

export type RowMenuIcon =
  | "rename"
  | "pin"
  | "move"
  | "read"
  | "source"
  | "export"
  | "chat"
  | "dup"
  | "plus"
  | "trash";

type ContextMenuItemBase = {
  label: string;
  /** Подсказка справа моноширинным: формат файла или почему пункт недоступен. */
  hint?: string;
  icon?: RowMenuIcon;
  shortcut?: string;
};

/** Пункт меню: переход, действие или разделитель групп. */
export type ContextMenuEntry =
  | (ContextMenuItemBase & { kind: "link"; href: ScreenHref })
  | (ContextMenuItemBase & {
      kind: "action";
      onSelect: () => void;
      /** Удаление: красным. */
      danger?: boolean;
      disabled?: boolean;
    })
  | { kind: "separator"; id: string };

const ROW_MENU_PATH: Record<Exclude<RowMenuIcon, "dup">, string> = {
  rename: "M12 20h8 M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z",
  pin: "m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z",
  move: "M3.5 7.5A2.5 2.5 0 0 1 6 5h3.2a2 2 0 0 1 1.5.7l1.3 1.5h6A2.5 2.5 0 0 1 20.5 9.7v7.8A2.5 2.5 0 0 1 18 20H6a2.5 2.5 0 0 1-2.5-2.5z",
  read: "m5 12 4.5 4.5L19 7",
  source:
    "M12 6.5C10.5 5 8.5 4.5 5 4.5a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1c3.5 0 5.5.5 7 2 1.5-1.5 3.5-2 7-2a1 1 0 0 0 1-1v-12a1 1 0 0 0-1-1c-3.5 0-5.5.5-7 2z M12 6.5v14",
  export: "M12 4v11 M7 10l5 5 5-5 M5 20h14",
  chat: "M20 14.5a3 3 0 0 1-3 3H9.3l-4.5 3.2a.5.5 0 0 1-.8-.4V7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3z",
  plus: "M12 5v14 M5 12h14",
  trash:
    "M4 7h16 M9.5 7V5.5A1.5 1.5 0 0 1 11 4h2a1.5 1.5 0 0 1 1.5 1.5V7 M6 7l.8 11.2A2 2 0 0 0 8.8 20h6.4a2 2 0 0 0 2-1.8L18 7",
};

function RowMenuGlyph({ name }: { name: RowMenuIcon }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.95}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="size-4 shrink-0"
    >
      {name === "dup" ? (
        <>
          <rect x="8" y="8" width="12" height="12" rx="2.5" />
          <path d="M16 8V6.5A2.5 2.5 0 0 0 13.5 4h-7A2.5 2.5 0 0 0 4 6.5v7A2.5 2.5 0 0 0 6.5 16H8" />
        </>
      ) : (
        <path d={ROW_MENU_PATH[name]} />
      )}
    </svg>
  );
}

/**
 * Меню по правой кнопке у строки сайдбара или карточки. Строка остаётся
 * собой: ссылкой или кнопкой; меню — дополнительный способ действовать.
 * `plain` — меню строки сайдбара: без подписи сущности, радиус 12.
 */
function ContextMenu({
  title,
  entries,
  children,
  plain = false,
  onOpenChange,
}: {
  /** «Чат · Выбор темы»: что за сущность и какая. */
  title: string;
  entries: ContextMenuEntry[];
  children: ReactElement;
  plain?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  return (
    <ContextMenuPrimitive.Root onOpenChange={onOpenChange}>
      <ContextMenuPrimitive.Trigger render={children} />
      <ContextMenuPrimitive.Portal>
        <ContextMenuPrimitive.Positioner className="z-popover">
          <ContextMenuPrimitive.Popup
            aria-label={title}
            className={cn(
              "flex flex-col border border-border-strong bg-surface shadow-popover outline-none",
              plain ? "w-[232px] rounded-xl p-[5px]" : "w-60 rounded-card p-1"
            )}
          >
            {!plain && (
              <div className="truncate px-2 py-[5px] text-caption text-subtle-foreground">
                {title}
              </div>
            )}
            {entries.map((entry) =>
              entry.kind === "separator" ? (
                <MenuSeparator key={entry.id} />
              ) : (
                <ContextMenuItem
                  key={entry.label}
                  entry={entry}
                  plain={plain}
                />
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
  plain = false,
}: {
  entry: Exclude<ContextMenuEntry, { kind: "separator" }>;
  plain?: boolean;
}) {
  const content = (
    <>
      {entry.icon && <RowMenuGlyph name={entry.icon} />}
      <span className="min-w-0 flex-1 truncate">{entry.label}</span>
      {entry.shortcut && (
        <span className="text-meta whitespace-nowrap text-subtle-foreground">
          {entry.shortcut}
        </span>
      )}
      {entry.hint && (
        <span className="font-mono text-micro whitespace-nowrap text-subtle-foreground">
          {entry.hint}
        </span>
      )}
    </>
  );

  return entry.kind === "link" ? (
    <MenuLinkItem render={<Link href={entry.href} />}>{content}</MenuLinkItem>
  ) : (
    <MenuItem
      disabled={entry.disabled}
      onClick={entry.onSelect}
      className={cn(
        "data-disabled:cursor-default data-disabled:text-subtle-foreground",
        entry.danger && (plain ? "text-danger-icon" : "text-danger")
      )}
    >
      {content}
    </MenuItem>
  );
}

export { ContextMenu, RowMenuGlyph };
