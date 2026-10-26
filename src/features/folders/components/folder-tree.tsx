"use client";

import { ChevronRight, Folder as FolderIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { ChatIcon, DocumentIcon, GraphChatIcon } from "@/components/icons";
import { sidebarRowClassName } from "@/components/sidebar/sidebar-panel";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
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
  chatStatusTooltip,
  summarizeFolderStatuses,
} from "@/features/folders/status";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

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
  const pathname = usePathname();

  return (
    <div className="flex flex-col gap-px">
      {tree.folders.map((folder) => (
        <FolderBranch
          key={folder.id}
          folder={folder}
          expandedIds={expandedIds}
          onToggleFolder={onToggleFolder}
          pathname={pathname}
        />
      ))}
      {tree.looseChats.map((chat) => (
        <ChatRow key={chat.id} chat={chat} pathname={pathname} loose />
      ))}
    </div>
  );
}

type FolderBranchProps = Omit<FolderTreeProps, "tree"> & {
  folder: Folder;
  pathname: string;
  nested?: boolean;
};

function FolderBranch({
  folder,
  expandedIds,
  onToggleFolder,
  pathname,
  nested = false,
}: FolderBranchProps) {
  const open = expandedIds.has(folder.id);

  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => onToggleFolder(folder.id)}
        className={cn(
          sidebarRowClassName,
          "gap-1.5",
          nested ? "px-2 py-[5px]" : "px-2 py-1.5"
        )}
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
      {open && (
        <div className="flex flex-col gap-px pl-[18px]">
          {folder.entries.map((entry) => (
            <EntryRow
              key={entry.id}
              entry={entry}
              expandedIds={expandedIds}
              onToggleFolder={onToggleFolder}
              pathname={pathname}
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
      return <ChatRow chat={entry} pathname={branchProps.pathname} />;
    case "document":
      return <DocumentRow document={entry} pathname={branchProps.pathname} />;
  }
}

function ChatRow({
  chat,
  pathname,
  loose = false,
}: {
  chat: ChatEntry;
  pathname: string;
  loose?: boolean;
}) {
  const href = routes.chat(chat.id);
  const Icon = chat.startedFromGraph ? GraphChatIcon : ChatIcon;

  return (
    <Link
      href={href}
      aria-current={pathname === href ? "page" : undefined}
      className={cn(
        sidebarRowClassName,
        loose ? "gap-1.5 px-2 py-1.5" : "gap-[7px] px-2 py-[5px]"
      )}
    >
      <span
        className={cn(
          "inline-flex shrink-0 items-center justify-center text-muted-foreground",
          loose && "size-[18px]"
        )}
      >
        <Icon className="size-[15px]" />
      </span>
      <span
        className={cn(
          "min-w-0 flex-1 truncate",
          chat.status === "unread" && "font-semibold"
        )}
      >
        {chat.name}
      </span>
      {chat.meta && (
        <span className="text-caption text-subtle-foreground">{chat.meta}</span>
      )}
      {chat.status && (
        <StatusWithTooltip
          badge={{
            chatId: chat.id,
            status: chat.status,
            tooltip: chatStatusTooltip(chat),
          }}
        />
      )}
    </Link>
  );
}

function DocumentRow({
  document,
  pathname,
}: {
  document: DocumentEntry;
  pathname: string;
}) {
  const href = routes.document(document.id);

  return (
    <Link
      href={href}
      aria-current={pathname === href ? "page" : undefined}
      className={cn(sidebarRowClassName, "gap-[7px] px-2 py-[5px]")}
    >
      <DocumentIcon className="size-[15px] shrink-0 text-muted-foreground" />
      <span className="min-w-0 flex-1 truncate">{document.name}</span>
    </Link>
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
