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
              "flex flex-col rounded-lg border border-line-strong bg-surface shadow-pop outline-none",
              plain
                ? "w-[232px] p-[var(--menu-pad)]"
                : "w-[var(--popover-w)] p-[var(--space-1)]"
            )}
          >
            {!plain && (
              <div className="truncate px-[var(--space-2)] py-[var(--space-1)] text-ui-meta text-subtle">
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
  plain: _plain = false,
}: {
  entry: Exclude<ContextMenuEntry, { kind: "separator" }>;
  plain?: boolean;
}) {
  const content = (
    <>
      {entry.icon && <RowMenuGlyph name={entry.icon} />}
      <span className="min-w-0 flex-1 truncate">{entry.label}</span>
      {entry.shortcut && (
        <span className="text-ui-meta whitespace-nowrap text-subtle">
          {entry.shortcut}
        </span>
      )}
      {entry.hint && (
        <span className="font-mono text-ui-meta whitespace-nowrap text-subtle">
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
        "data-disabled:cursor-default data-disabled:text-subtle",
        entry.danger && "text-danger"
      )}
    >
      {content}
    </MenuItem>
  );
}

export { ContextMenu, RowMenuGlyph };
