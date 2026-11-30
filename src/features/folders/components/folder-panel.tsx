"use client";

import Link from "next/link";

import { Icon } from "@/components/icon";
import { IconButton } from "@/components/ui/icon-button";
import type { Agent } from "@/features/agents/model";
import {
  PANEL_CHAT_NAMES,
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
  const chats = listFolderChats(folder);
  const running =
    PANEL_CHAT_NAMES.flatMap((name) =>
      chats.filter((chat) => chat.name === name && chat.status === "running")
    )[0] ?? chats.find((chat) => chat.status === "running");
  const rows = panelChatRows(chats, now, created);
  const shown = visiblePanelChats(rows, chatsExpanded);
  const hidden = hiddenChatCount(rows.length, chatsExpanded);
  const folderAgents = agents.filter((agent) =>
    agent.folderIds.includes(folder.id)
  );

  return (
    <aside
      aria-label="Папки и чаты"
      className="flex h-full w-[var(--sidebar-w)] shrink-0 flex-col border-r border-line bg-bg"
    >
      <div className="flex h-[var(--rail-w)] shrink-0 items-center gap-0.5 px-2">
        <button
          type="button"
          className="flex h-[var(--row-h)] min-w-0 flex-1 items-center gap-2 rounded-md px-1.5 text-left text-ink"
          aria-haspopup="dialog"
          aria-expanded={false}
        >
          <span className="text-ui-meta flex size-[var(--status)] shrink-0 items-center justify-center rounded-[var(--radius-xs)] bg-accent-tint font-semibold text-accent-ink">
            {folder.name.slice(0, 1)}
          </span>
          <span className="min-w-0 truncate text-ui-title">{folder.name}</span>
          <span className="sr-only">, сменить</span>
          <Icon
            name="chevron-down"
            size="sm"
            className="shrink-0 text-subtle"
          />
        </button>
        <IconButton size="md" label="Настройки папки" tooltipSide="bottom">
          <Icon name="sliders-horizontal" size="lg" />
        </IconButton>
        <IconButton size="md" label="Поиск" tooltip="Поиск · Ctrl + K">
          <Icon name="search" size="lg" />
        </IconButton>
      </div>
      {running ? (
        <button
          type="button"
          aria-label={`Аналитик работает в «${running.name}»`}
          onClick={() => onOpenChat(running.id)}
          className="mx-3 mb-2 flex items-center gap-2 rounded-md bg-rail px-2.5 py-2 text-left text-ui-row"
        >
          <span
            aria-hidden
            className="size-3.5 shrink-0 rounded-full border-2 border-line-control border-t-accent"
          />
          <span className="min-w-0 truncate">
            Аналитик работает в «{running.name}»
          </span>
        </button>
      ) : null}
      <div className="flex shrink-0 flex-col gap-0.5 border-b border-line px-2 pt-1 pb-2">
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
                pressed ? "bg-selected text-ink" : "text-ink hover:bg-hover"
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
              <Icon name="plus" size="md" />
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
                <span className="flex size-[var(--icon-lg)] shrink-0 items-center justify-center rounded-[var(--radius-xs)] bg-accent-tint text-accent">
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
    active ? "text-ink" : "text-muted"
  );
  if (id === "agents")
    return <Icon name="agents" size="md" className={className} />;
  if (id === "documents")
    return <Icon name="file-text" size="md" className={className} />;
  return <Icon name="chat-graph" size="md" className={className} />;
}

function AgentMark() {
  return (
    <span className="text-ui-meta font-semibold" aria-hidden>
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
          <div className="px-2 pt-3 pb-1 text-ui-meta font-medium text-subtle">
            {group.label}
          </div>
          {group.items.map((row) => (
            <button
              key={row.id}
              type="button"
              onClick={() => onOpen(row.id)}
              aria-current={row.id === activeChatId ? "true" : undefined}
              className="flex h-[var(--row-h)] w-full items-center gap-2 rounded-[var(--radius-sm)] px-2 text-left text-ui-row text-ink hover:bg-hover"
            >
              <Icon name="chat" size="md" className="shrink-0 text-subtle" />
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
          className="flex h-[var(--row-h)] items-center gap-2 rounded-[var(--radius-sm)] px-2 text-left text-ui-meta text-subtle hover:bg-hover"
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
      <span className="size-3.5 rounded-full border-2 border-line-control border-t-accent" />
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
      <Icon name="sparkles" size="sm" />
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
                <Icon
                  name="chevron-right"
                  size="sm"
                  className={cn(
                    "size-[var(--icon-md)] shrink-0 text-subtle",
                    open && "rotate-90"
                  )}
                />
                {open ? (
                  <Icon name="folder-open" size="md" className="text-subtle" />
                ) : (
                  <Icon name="folder" size="md" className="text-subtle" />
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
                "flex h-[var(--row-h)] items-center gap-2 rounded-md text-ui-row text-ink hover:bg-hover",
                insetClass(depth, true)
              )}
            >
              <Icon
                name="file-text"
                size="md"
                className="shrink-0 text-subtle"
              />
              <span className="min-w-0 flex-1 truncate">{entry.name}</span>
            </Link>
          );
        }
        return null;
      })}
    </>
  );
}
