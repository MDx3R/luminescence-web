"use client";

import { ChevronRight, Folder as FolderIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactElement, ReactNode } from "react";

import { ChatIcon, DocumentIcon, GraphChatIcon } from "@/components/icons";
import { RenameField } from "@/components/sidebar/rename-field";
import { sidebarRowClassName } from "@/components/sidebar/sidebar-panel";
import { ContextMenu } from "@/components/ui/context-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { chatActivityLabel } from "@/features/folders/activity";
import { useRenameEntry } from "@/features/folders/api";
import { ChatStatusIcon } from "@/features/folders/components/chat-status-icon";
import type {
  ChatEntry,
  DocumentEntry,
  Folder,
  FolderEntry,
  FolderTree as FolderTreeData,
} from "@/features/folders/model";
import {
  type StatusBadge,
  summarizeFolderStatuses,
  toStatusBadge,
} from "@/features/folders/status";
import {
  entryMenuTitle,
  useEntryMenu,
} from "@/features/folders/use-entry-menu";
import { getNow } from "@/lib/clock";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { renameTarget, useRenameStore } from "@/stores/rename";

type FolderTreeProps = {
  tree: FolderTreeData;
  expandedIds: ReadonlySet<string>;
  onToggleFolder: (folderId: string) => void;
};

export function FolderTree({
  tree,
  expandedIds,
  onToggleFolder,
}: FolderTreeProps) {
  return (
    <div className="flex flex-col gap-px">
      {tree.folders.map((folder) => (
        <FolderBranch
          key={folder.id}
          folder={folder}
          expandedIds={expandedIds}
          onToggleFolder={onToggleFolder}
        />
      ))}
      {tree.looseChats.map((chat) => (
        <ChatRow key={chat.id} chat={chat} loose />
      ))}
    </div>
  );
}

type FolderBranchProps = Omit<FolderTreeProps, "tree"> & {
  folder: Folder;
  nested?: boolean;
};

function FolderBranch({
  folder,
  expandedIds,
  onToggleFolder,
  nested = false,
}: FolderBranchProps) {
  const open = expandedIds.has(folder.id);
  const rowClassName = cn(
    sidebarRowClassName,
    "gap-1.5",
    nested ? "px-2 py-[5px]" : "px-2 py-1.5"
  );
  const renameField = useRenameField(folder, "Новое название папки");

  return (
    <>
      {renameField ? (
        <div className={rowClassName}>
          <FolderIcon
            aria-hidden
            className="ml-[18px] size-[15px] shrink-0 text-muted-foreground"
          />
          {renameField}
        </div>
      ) : (
        <EntryContextMenu entry={folder}>
          <button
            type="button"
            aria-expanded={open}
            onClick={() => onToggleFolder(folder.id)}
            className={rowClassName}
          >
            <ChevronRight
              aria-hidden
              className={cn(
                "size-[18px] shrink-0 p-[3px] text-muted-foreground transition-transform",
                open && "rotate-90"
              )}
            />
            <FolderIcon
              aria-hidden
              className="size-[15px] shrink-0 text-muted-foreground"
            />
            <span className="min-w-0 flex-1 truncate font-medium">
              {folder.name}
            </span>
            {nested ? (
              <span className="text-caption text-subtle-foreground">
                {folder.entries.length}
              </span>
            ) : (
              !open && <FolderStatuses folder={folder} />
            )}
          </button>
        </EntryContextMenu>
      )}
      {open && (
        <div className="flex flex-col gap-px pl-[18px]">
          {folder.entries.map((entry) => (
            <EntryRow
              key={entry.id}
              entry={entry}
              expandedIds={expandedIds}
              onToggleFolder={onToggleFolder}
            />
          ))}
        </div>
      )}
    </>
  );
}

function EntryRow({
  entry,
  ...branchProps
}: Omit<FolderBranchProps, "folder"> & { entry: FolderEntry }) {
  switch (entry.kind) {
    case "folder":
      return <FolderBranch folder={entry} nested {...branchProps} />;
    case "chat":
      return <ChatRow chat={entry} />;
    case "document":
      return <DocumentRow document={entry} />;
  }
}

/** Строка указывает на открытый сейчас экран. */
function useIsCurrent(href: string): boolean {
  return usePathname() === href;
}

function ChatRow({
  chat,
  loose = false,
}: {
  chat: ChatEntry;
  loose?: boolean;
}) {
  const href = routes.chat(chat.id);
  const current = useIsCurrent(href);
  const Icon = chat.startedFromGraph ? GraphChatIcon : ChatIcon;
  const activity = chatActivityLabel(chat, getNow());
  const badge = toStatusBadge(chat);
  const renameField = useRenameField(chat, "Новое название чата");
  const rowClassName = cn(
    sidebarRowClassName,
    loose ? "gap-1.5 px-2 py-1.5" : "gap-[7px] px-2 py-[5px]"
  );
  const icon = (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center text-muted-foreground",
        loose && "size-[18px]"
      )}
    >
      <Icon className="size-[15px]" />
    </span>
  );

  if (renameField) {
    return (
      <div className={rowClassName}>
        {icon}
        {renameField}
      </div>
    );
  }
  return (
    <EntryContextMenu entry={chat}>
      <Link
        href={href}
        aria-current={current ? "page" : undefined}
        className={rowClassName}
      >
        {icon}
        <span
          className={cn(
            "min-w-0 flex-1 truncate",
            chat.status === "unread" && "font-semibold"
          )}
        >
          {chat.name}
        </span>
        {activity && (
          <span className="text-caption text-subtle-foreground">
            {activity}
          </span>
        )}
        {badge && <StatusWithTooltip badge={badge} />}
      </Link>
    </EntryContextMenu>
  );
}

function DocumentRow({ document }: { document: DocumentEntry }) {
  const href = routes.document(document.id);
  const current = useIsCurrent(href);
  const renameField = useRenameField(document, "Новое название документа");
  const rowClassName = cn(sidebarRowClassName, "gap-[7px] px-2 py-[5px]");
  const icon = (
    <DocumentIcon className="size-[15px] shrink-0 text-muted-foreground" />
  );

  if (renameField) {
    return (
      <div className={rowClassName}>
        {icon}
        {renameField}
      </div>
    );
  }
  return (
    <EntryContextMenu entry={document}>
      <Link
        href={href}
        aria-current={current ? "page" : undefined}
        className={rowClassName}
      >
        {icon}
        <span className="min-w-0 flex-1 truncate">{document.name}</span>
        <span className="text-caption text-subtle-foreground">документ</span>
      </Link>
    </EntryContextMenu>
  );
}

/** Меню по правой кнопке у строки дерева. */
function EntryContextMenu({
  entry,
  children,
}: {
  entry: FolderEntry;
  children: ReactElement;
}) {
  const entries = useEntryMenu(entry);
  return (
    <ContextMenu title={entryMenuTitle(entry)} entries={entries}>
      {children}
    </ContextMenu>
  );
}

/** Поле переименования, если строку сейчас переименовывают; иначе null. */
function useRenameField(entry: FolderEntry, label: string): ReactNode {
  const renaming = useRenameStore(
    (state) => state.target === renameTarget(entry.kind, entry.id)
  );
  const stopRename = useRenameStore((state) => state.stopRename);
  const renameEntry = useRenameEntry();
  if (!renaming) return null;
  return (
    <RenameField
      name={entry.name}
      label={label}
      onRename={(name) => renameEntry(entry.id, name)}
      onDone={stopRename}
    />
  );
}

/** Свёрнутая папка показывает свежие статусы своих чатов. */
function FolderStatuses({ folder }: { folder: Folder }) {
  const { visible, hidden } = summarizeFolderStatuses(folder);
  if (visible.length === 0) return null;
  const hiddenTooltip = hidden.map((badge) => badge.tooltip).join(" · ");

  return (
    <span className="inline-flex items-center gap-px">
      {visible.map((badge) => (
        <StatusWithTooltip key={badge.chatId} badge={badge} />
      ))}
      {hidden.length > 0 && (
        <Tooltip>
          <TooltipTrigger
            render={<span />}
            aria-label={`Ещё статусы: ${hiddenTooltip}`}
            className="ml-0.5 rounded-lg bg-hover px-[5px] text-micro leading-4 text-muted-foreground"
          >
            +{hidden.length}
          </TooltipTrigger>
          <TooltipContent align="end">{hiddenTooltip}</TooltipContent>
        </Tooltip>
      )}
    </span>
  );
}

function StatusWithTooltip({ badge }: { badge: StatusBadge }) {
  return (
    <Tooltip>
      <TooltipTrigger render={<span />} aria-label={badge.tooltip}>
        <ChatStatusIcon status={badge.status} />
      </TooltipTrigger>
      <TooltipContent align="end">{badge.tooltip}</TooltipContent>
    </Tooltip>
  );
}
