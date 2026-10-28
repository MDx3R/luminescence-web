"use client";

import { Globe } from "lucide-react";
import Link from "next/link";

import {
  ContextMenu,
  type ContextMenuEntry,
} from "@/components/ui/context-menu";
import { EntityAvatar } from "@/components/ui/entity-avatar";
import { IconButton } from "@/components/ui/icon-button";
import { NewBadge } from "@/components/ui/new-badge";
import {
  authorLine,
  itemFace,
  itemKind,
  itemMeta,
} from "@/features/library/catalog";
import type { ItemAction, ItemActions } from "@/features/library/hooks";
import type { LibraryItem, LibrarySource } from "@/features/library/model";
import { cn } from "@/lib/utils";

/**
 * Карточка библиотеки: клик открывает просмотр, иконки — действия,
 * правая кнопка — меню с теми же действиями.
 */
export function LibraryCard({
  item,
  source,
  actions,
  onOpen,
}: {
  item: LibraryItem;
  source: LibrarySource;
  actions: ItemActions;
  onOpen: () => void;
}) {
  const face = itemFace(item);
  const author = authorLine(item, source);
  const menu: ContextMenuEntry[] = [
    { kind: "action", label: "Просмотреть", onSelect: onOpen },
    ...actions.menu.map(toMenuEntry),
  ];

  return (
    <ContextMenu
      title={`${item.kind === "graph" ? "Агент" : "Пресет"} · ${face.name}`}
      entries={menu}
    >
      <article className="relative flex min-w-0 flex-1 flex-col gap-2.5 rounded-card border border-border-strong bg-surface p-3.5 hover:border-border-hover hover:shadow-card-hover">
        <div className="flex items-center gap-2.5">
          <EntityAvatar
            size="card"
            initial={face.initial}
            color={face.avatar.color}
            tint={face.avatar.tint}
          />
          <span className="flex min-w-0 flex-1 flex-col">
            {/* Растянутая кнопка: вся карточка открывает просмотр. */}
            <button
              type="button"
              onClick={onOpen}
              aria-label={`Открыть карточку ${face.name}`}
              className="cursor-pointer truncate text-left text-title font-semibold outline-none after:absolute after:inset-0 after:rounded-card focus-visible:after:ring-2 focus-visible:after:ring-accent-ring"
            >
              {face.name}
            </button>
            <span className="truncate font-mono text-micro text-subtle-foreground">
              {itemKind(item)}
            </span>
          </span>
          {item.kind === "preset" && item.preset.isNew && <NewBadge />}
        </div>
        <p className="line-clamp-3 min-h-[34px] flex-1 text-label text-muted-foreground">
          {face.description}
        </p>
        {author && (
          <span
            className={cn(
              "-mt-1 inline-flex items-center gap-1 text-meta",
              author.published ? "text-link" : "text-subtle-foreground"
            )}
          >
            {author.published && (
              <Globe aria-hidden className="size-[11px] stroke-[1.8]" />
            )}
            {author.text}
          </span>
        )}
        <div className="flex items-center gap-0.5">
          <span className="min-w-0 flex-1 truncate font-mono text-caption text-subtle-foreground">
            {itemMeta(item)}
          </span>
          {actions.card.map((action) => (
            <CardAction key={action.label} action={action} />
          ))}
        </div>
      </article>
    </ContextMenu>
  );
}

function toMenuEntry(action: ItemAction): ContextMenuEntry {
  return action.href
    ? { kind: "link", label: action.label, href: action.href }
    : { kind: "action", label: action.label, onSelect: action.onSelect };
}

/** Иконка действия поверх растянутой кнопки карточки. */
function CardAction({ action }: { action: ItemAction }) {
  const { icon: ActionIcon } = action;
  const className = cn(
    "relative z-10",
    action.active && "text-accent hover:text-accent"
  );

  return action.href ? (
    <IconButton
      label={action.label}
      render={<Link href={action.href} />}
      className={className}
    >
      <ActionIcon />
    </IconButton>
  ) : (
    <IconButton
      label={action.label}
      onClick={action.onSelect}
      className={className}
    >
      <ActionIcon />
    </IconButton>
  );
}
