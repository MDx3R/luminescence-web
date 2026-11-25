"use client";

import { ContextMenu as ContextMenuPrimitive } from "@base-ui/react/context-menu";
import Link from "next/link";
import type { ReactElement } from "react";

import { Icon, type IconName } from "@/components/icon";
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

const ROW_MENU_ICON: Record<RowMenuIcon, IconName> = {
  rename: "pencil",
  pin: "star",
  move: "folder",
  read: "check",
  source: "sources",
  export: "download",
  chat: "chat",
  dup: "copy",
  plus: "plus",
  trash: "trash-2",
};

function RowMenuGlyph({ name }: { name: RowMenuIcon }) {
  return <Icon name={ROW_MENU_ICON[name]} size="md" className="shrink-0" />;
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
              "border-border-strong shadow-popover flex flex-col border bg-surface outline-none",
              plain ? "rounded-xl w-[232px] p-[5px]" : "rounded-card w-60 p-1"
            )}
          >
            {!plain && (
              <div className="text-caption text-subtle-foreground truncate px-2 py-[5px]">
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
        <span className="text-meta text-subtle-foreground whitespace-nowrap">
          {entry.shortcut}
        </span>
      )}
      {entry.hint && (
        <span className="text-micro text-subtle-foreground font-mono whitespace-nowrap">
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
        "data-disabled:text-subtle-foreground data-disabled:cursor-default",
        entry.danger && (plain ? "text-danger-icon" : "text-danger")
      )}
    >
      {content}
    </MenuItem>
  );
}

export { ContextMenu, RowMenuGlyph };
