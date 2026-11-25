"use client";

import Link from "next/link";

import { Icon } from "@/components/icon";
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
import type { LibraryPreset, LibrarySource } from "@/features/library/model";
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
  item: LibraryPreset;
  source: LibrarySource;
  actions: ItemActions;
  onOpen: () => void;
}) {
  const face = itemFace(item);
  const author = authorLine(item, source);
  const menu: ContextMenuEntry[] = [
    { kind: "action", label: "Просмотреть", onSelect: onOpen },
    ...actions.menu,
  ];

  return (
    <ContextMenu title={`Пресет · ${face.name}`} entries={menu}>
      <article className="rounded-card border-border-strong hover:border-border-hover hover:shadow-card-hover relative flex min-w-0 flex-1 flex-col gap-2.5 border bg-surface p-3.5">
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
              className="text-title after:rounded-card focus-visible:after:ring-accent-ring cursor-pointer truncate text-left font-semibold outline-none after:absolute after:inset-0 focus-visible:after:ring-2"
            >
              {face.name}
            </button>
            <span className="text-micro text-subtle-foreground truncate font-mono">
              {itemKind(item)}
            </span>
          </span>
          {item.preset.isNew && <NewBadge />}
        </div>
        <p className="text-label text-muted-foreground line-clamp-3 min-h-[34px] flex-1">
          {face.description}
        </p>
        {author && (
          <span
            className={cn(
              "text-meta -mt-1 inline-flex items-center gap-1",
              author.published ? "text-link" : "text-subtle-foreground"
            )}
          >
            {author.published && <Icon name="globe" size="md" aria-hidden />}
            {author.text}
          </span>
        )}
        <div className="flex items-center gap-0.5">
          <span className="text-caption text-subtle-foreground min-w-0 flex-1 truncate font-mono">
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

/** Иконка действия поверх растянутой кнопки карточки. */
function CardAction({ action }: { action: ItemAction }) {
  const { icon } = action;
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
      <Icon name={icon} size="md" />
    </IconButton>
  ) : (
    <IconButton
      label={action.label}
      onClick={action.onSelect}
      className={className}
    >
      <Icon name={icon} size="md" />
    </IconButton>
  );
}
