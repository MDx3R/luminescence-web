"use client";

import Link from "next/link";

import { IconButton } from "@/components/ui/icon-button";
import type { Agent } from "@/features/agents/model";
import {
  PanelAgentsIcon,
  PanelChatIcon,
  PanelChatZoneIcon,
  PanelChevronDown,
  PanelChevronRight,
  PanelFileIcon,
  PanelFolderIcon,
  PanelFolderOpenIcon,
  PanelPlusIcon,
  PanelSearchIcon,
  PanelSlidersIcon,
} from "@/features/documents/chat-panel/components/icons";
import {
  groupPanelChats,
  hiddenChatCount,
  panelChatRows,
  visiblePanelChats,
  type PanelChatRow,
  type PanelZone,
} from "@/features/documents/chat-panel/model";
import type { Folder, FolderEntry } from "@/features/folders/model";
import { listFolderChats } from "@/features/folders/tree";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

const ZONES: { id: PanelZone; name: string }[] = [
  { id: "agents", name: "Агенты" },
  { id: "chats", name: "Чаты" },
  { id: "documents", name: "Документы" },
];

/** Левая панель одной папки: зоны и список выбранной зоны. */
export function FolderPanel({
  folder,
  now,
  zone,
  chatsExpanded,
  created,
  activeChatId,
  openSubfolders,
  agents,
  onZone,
  onToggleChats,
  onOpenChat,
  onCreateChat,
  onToggleSubfolder,
}: {
  folder: Folder;
  now: string;
  zone: PanelZone;
  chatsExpanded: boolean;
  created: readonly { id: string; name: string }[];
  activeChatId: string;
  openSubfolders: readonly string[];
  agents: readonly Agent[];
  onZone: (zone: PanelZone) => void;
  onToggleChats: () => void;
  onOpenChat: (chatId: string) => void;
  onCreateChat: () => void;
  onToggleSubfolder: (id: string) => void;
}) {
  const rows = panelChatRows(listFolderChats(folder), now, created);
  const shown = visiblePanelChats(rows, chatsExpanded);
  const hidden = hiddenChatCount(rows.length, chatsExpanded);
  const folderAgents = agents.filter((agent) =>
    agent.folderIds.includes(folder.id)
  );

  return (
    <aside
      aria-label="Папки и чаты"
      className="flex h-full w-[var(--sidebar-w)] shrink-0 flex-col border-r border-border bg-background"
    >
      <div className="flex h-[var(--rail-w)] shrink-0 items-center gap-0.5 px-2">
        <button
          type="button"
          className="flex h-[var(--row-h)] min-w-0 flex-1 items-center gap-2 rounded-md px-1.5 text-left text-foreground"
          aria-haspopup="dialog"
          aria-expanded={false}
        >
          <span className="text-accent-ink flex size-[var(--status)] shrink-0 items-center justify-center rounded-[var(--radius-xs)] bg-accent-tint text-caption font-semibold">
            {folder.name.slice(0, 1)}
          </span>
          <span className="min-w-0 truncate text-ui-title">{folder.name}</span>
          <span className="sr-only">, сменить</span>
          <PanelChevronDown className="size-[var(--icon-sm)] shrink-0 text-subtle-foreground" />
        </button>
        <IconButton size="md" label="Настройки папки" tooltipSide="bottom">
          <PanelSlidersIcon className="size-[var(--icon-lg)]" />
        </IconButton>
        <IconButton size="md" label="Поиск" tooltip="Поиск · Ctrl + K">
          <PanelSearchIcon className="size-[var(--icon-lg)]" />
        </IconButton>
      </div>
      <div className="flex shrink-0 flex-col gap-0.5 border-b border-border px-2 pt-1 pb-2">
        {ZONES.map((item) => {
          const pressed = zone === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={pressed}
              onClick={() => onZone(item.id)}
              className={cn(
                "flex h-[var(--zone-h)] items-center gap-2 rounded-md px-2 text-left text-ui-row font-medium",
                pressed
                  ? "bg-active text-foreground"
                  : "text-foreground hover:bg-hover"
              )}
            >
              <ZoneIcon id={item.id} active={pressed} />
              <span className="min-w-0 flex-1">{item.name}</span>
            </button>
          );
        })}
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto px-2 pt-2 pb-5">
        <div className="flex h-[var(--row-h)] items-center justify-between pr-0.5 pl-2">
          <span className="text-ui-title">
            {zone === "agents"
              ? "Агенты"
              : zone === "documents"
                ? "Документы"
                : "Чаты"}
          </span>
          {zone === "chats" ? (
            <IconButton
              size="md"
              label="Новый чат · Ctrl + N"
              onClick={onCreateChat}
              className="size-[var(--seg-h)]"
            >
              <PanelPlusIcon className="size-[var(--icon-md)]" />
            </IconButton>
          ) : null}
        </div>
        {zone === "chats" ? (
          <ChatList
            groups={groupPanelChats(shown)}
            hidden={hidden}
            expanded={chatsExpanded}
            activeChatId={activeChatId}
            onOpen={onOpenChat}
            onToggle={onToggleChats}
          />
        ) : null}
        {zone === "documents" ? (
          <DocumentTree
            entries={folder.entries}
            depth={0}
            openIds={openSubfolders}
            onToggle={onToggleSubfolder}
          />
        ) : null}
        {zone === "agents"
          ? folderAgents.map((agent) => (
              <div
                key={agent.id}
                className="flex h-[var(--row-h)] items-center gap-2 rounded-md px-2 text-ui-row"
              >
                <span className="flex size-[var(--icon-lg)] shrink-0 items-center justify-center rounded-[var(--radius-xs)] bg-accent-soft text-accent">
                  <AgentMark />
                </span>
                <span className="min-w-0 flex-1 truncate">{agent.name}</span>
              </div>
            ))
          : null}
      </div>
    </aside>
  );
}

function ZoneIcon({ id, active }: { id: PanelZone; active: boolean }) {
  const className = cn(
    "size-[var(--icon-md)]",
    active ? "text-foreground" : "text-muted-foreground"
  );
  if (id === "agents") return <PanelAgentsIcon className={className} />;
  if (id === "documents") return <PanelFileIcon className={className} />;
  return <PanelChatZoneIcon className={className} />;
}

function AgentMark() {
  return (
    <span className="text-caption font-semibold" aria-hidden>
      А
    </span>
  );
}

function ChatList({
  groups,
  hidden,
  expanded,
  activeChatId,
  onOpen,
  onToggle,
}: {
  groups: { label: string; items: PanelChatRow[] }[];
  hidden: number;
  expanded: boolean;
  activeChatId: string;
  onOpen: (id: string) => void;
  onToggle: () => void;
}) {
  return (
    <>
      {groups.map((group) => (
        <div key={group.label}>
          <div className="px-2 pt-3 pb-1 text-ui-meta font-medium text-subtle-foreground">
            {group.label}
          </div>
          {group.items.map((row) => (
            <button
              key={row.id}
              type="button"
              onClick={() => onOpen(row.id)}
              aria-current={row.id === activeChatId ? "true" : undefined}
              className="flex h-[var(--row-h)] w-full items-center gap-2 rounded-[var(--radius-sm)] px-2 text-left text-ui-row text-foreground hover:bg-hover"
            >
              <PanelChatIcon className="size-[var(--icon-md)] shrink-0 text-subtle-foreground" />
              <span
                className={cn(
                  "min-w-0 flex-1 truncate",
                  row.status === "unread" && "font-semibold"
                )}
              >
                {row.name}
              </span>
              {row.status === "running" ? <RunningMark /> : null}
              {row.status === "unread" ? <UnreadMark /> : null}
            </button>
          ))}
        </div>
      ))}
      {hidden > 0 || expanded ? (
        <button
          type="button"
          onClick={onToggle}
          className="flex h-[var(--row-h)] items-center gap-2 rounded-[var(--radius-sm)] px-2 text-left text-ui-meta text-subtle-foreground hover:bg-hover"
        >
          {/* Слот знака строки: подпись начинается там же, где названия. */}
          <span className="size-[var(--icon-md)] shrink-0" aria-hidden />
          {expanded ? "Свернуть" : `Ещё ${hidden}`}
        </button>
      ) : null}
    </>
  );
}

function RunningMark() {
  return (
    <span
      role="img"
      aria-label="Работает"
      className="inline-flex size-[var(--status)] shrink-0 items-center justify-center"
    >
      <span className="size-3.5 rounded-full border-2 border-input border-t-accent" />
    </span>
  );
}

function UnreadMark() {
  return (
    <span
      role="img"
      aria-label="Новое"
      className="inline-flex shrink-0 text-info"
    >
      <svg viewBox="0 0 20 20" className="size-[var(--status)]" aria-hidden>
        <circle cx="10" cy="10" r="8" className="fill-info-tint" />
        <path
          d="M10 4.5v2M10 13.5v2M4.5 10h2M13.5 10h2M6 6l1.4 1.4M12.6 12.6 14 14M14 6l-1.4 1.4M7.4 12.6 6 14"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

/** Шаг вложения 24px — space-6, старт 8px — space-2. */
function insetClass(depth: number, nested: boolean): string {
  const step = depth + (nested ? 1 : 0);
  if (step <= 0) return "pl-2";
  if (step === 1) return "pl-8";
  if (step === 2) return "pl-14";
  return "pl-20";
}

function DocumentTree({
  entries,
  depth,
  openIds,
  onToggle,
}: {
  entries: readonly FolderEntry[];
  depth: number;
  openIds: readonly string[];
  onToggle: (id: string) => void;
}) {
  return (
    <>
      {entries.map((entry) => {
        if (entry.kind === "folder") {
          const open = openIds.includes(entry.id);
          return (
            <div key={entry.id}>
              <button
                type="button"
                aria-expanded={open}
                onClick={() => onToggle(entry.id)}
                className={cn(
                  "flex h-[var(--row-h)] w-full items-center gap-2 rounded-md text-left text-ui-row",
                  insetClass(depth, false)
                )}
              >
                <PanelChevronRight
                  className={cn(
                    "size-[var(--icon-md)] shrink-0 text-subtle-foreground",
                    open && "rotate-90"
                  )}
                />
                {open ? (
                  <PanelFolderOpenIcon className="size-[var(--icon-md)] text-subtle-foreground" />
                ) : (
                  <PanelFolderIcon className="size-[var(--icon-md)] text-subtle-foreground" />
                )}
                <span className="min-w-0 flex-1 truncate">{entry.name}</span>
              </button>
              {open ? (
                <DocumentTree
                  entries={entry.entries}
                  depth={depth + 1}
                  openIds={openIds}
                  onToggle={onToggle}
                />
              ) : null}
            </div>
          );
        }
        if (entry.kind === "document") {
          return (
            <Link
              key={entry.id}
              href={routes.document(entry.id)}
              className={cn(
                "flex h-[var(--row-h)] items-center gap-2 rounded-md text-ui-row text-foreground hover:bg-hover",
                insetClass(depth, true)
              )}
            >
              <PanelFileIcon className="size-[var(--icon-md)] shrink-0 text-subtle-foreground" />
              <span className="min-w-0 flex-1 truncate">{entry.name}</span>
            </Link>
          );
        }
        return null;
      })}
    </>
  );
}
