"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import {
  accountQueries,
  DEMO_ACCOUNT,
  PROFILE_ACCOUNT,
} from "@/entities/account";
import { AgentGlyph, type AgentRecord } from "@/entities/agent";
import type { ChatSummary } from "@/entities/chat";
import type { DocumentSummary } from "@/entities/document";
import type { FolderNode, FolderSettings } from "@/entities/folder";
import type { Source } from "@/entities/source";
import { cn } from "@/shared/lib/utils";
import { Chip } from "@/shared/ui/chip";
import { Icon } from "@/shared/ui/icon";
import { IconButton } from "@/shared/ui/icon-button";
import { ListRow } from "@/shared/ui/list-row";
import { Tile, type TileProps } from "@/shared/ui/tile";

import { FolderSettingsDialog } from "./folder-settings-dialog";
import {
  SidebarEmpty,
  SidebarGroup,
  SidebarZoneTab,
  SidebarZones,
} from "./sidebar";

type MobileDrawerView = "root" | "folder" | "agents" | "sources";
type MobileFolderTab = "chats" | "documents" | "agents";

function sourceTileTone(source: Source): TileProps["tone"] {
  const ext = (source.ext ?? "").toUpperCase();
  if (ext === "PDF") return "pdf";
  if (ext === "DOC" || ext === "DOCX") return "doc";
  if (ext === "CSV" || ext === "XLS" || ext === "XLSX") return "csv";
  if (ext === "WEB" || source.kind === "link") return "info";
  return "folder";
}

export interface MobileNavDrawerProps {
  activeItemId?: string;
  folders: readonly FolderNode[];
  activeFolder: FolderNode | null;
  folderSettings: FolderSettings | null;
  chats: readonly ChatSummary[];
  documents: readonly DocumentSummary[];
  agents: readonly AgentRecord[];
  folderAgents: readonly AgentRecord[];
  sources: readonly Source[];
  folderSettingsOpen: boolean;
  onFolderSettingsOpenChange: (open: boolean) => void;
  onClose: () => void;
  onGoHome: () => void;
  onOpenSearch: () => void;
  onCreateFolder: () => void;
  onSelectFolder: (folderId: string | null) => void;
  onOpenFolderPage: (folderId: string) => void;
  onOpenChat: (chatId: string) => void;
  onCreateChat: (folderId: string | null) => void;
  onOpenDocument: (documentId: string) => void;
  onCreateDocument: (folderId: string) => void;
  onOpenAgent: (agentId: string, folderId?: string) => void;
  onCreateAgent: () => void;
  onOpenSource: (sourceId: string) => void;
  onOpenUploadSource: () => void;
  onRenameFolder: (folderId: string, nextName: string) => void;
  onToggleSource: (folderId: string, sourceId: string) => void;
  onSelectOrchestrator: (folderId: string, agentId: string) => void;
  onToggleAutocomplete: (folderId: string, enabled: boolean) => void;
  onDeleteFolder: (folderId: string) => void;
  className?: string;
}

/**
 * Мобильная навигация в стиле ChatGPT (`< 768px`):
 * полноразмерный левый дровер без нижнего rail, всегда открывается на главном меню
 * (Новый чат, Агенты, Источники, Папки, Недавние) с кнопкой «← Назад» при входе в любую зону.
 */
export function MobileNavDrawer({
  activeItemId,
  folders,
  activeFolder,
  folderSettings,
  chats,
  documents,
  agents,
  folderAgents,
  sources,
  folderSettingsOpen,
  onFolderSettingsOpenChange,
  onClose,
  onGoHome,
  onOpenSearch,
  onCreateFolder,
  onSelectFolder,
  onOpenFolderPage,
  onOpenChat,
  onCreateChat,
  onOpenDocument,
  onCreateDocument,
  onOpenAgent,
  onCreateAgent,
  onOpenSource,
  onOpenUploadSource,
  onRenameFolder,
  onToggleSource,
  onSelectOrchestrator,
  onToggleAutocomplete,
  onDeleteFolder,
  className,
}: MobileNavDrawerProps) {
  const [view, setView] = useState<MobileDrawerView>("root");
  const [folderTab, setFolderTab] = useState<MobileFolderTab>("chats");

  const { data: account } = useQuery(accountQueries.profile());
  const currentAccount = account ?? PROFILE_ACCOUNT;
  const accountInitial =
    currentAccount.name.trim().slice(0, 1).toUpperCase() || "Д";

  const recentChats = [...chats]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 20);

  const folderChats = activeFolder
    ? chats
        .filter((chat) => chat.folderId === activeFolder.id)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    : [];
  const folderDocs = activeFolder
    ? documents.filter((doc) => doc.folderId === activeFolder.id)
    : [];

  return (
    <aside
      aria-label="Навигация"
      className={cn(
        "flex h-full w-full flex-col border-r border-line bg-surface text-ink",
        className
      )}
    >
      {/* Верхняя шапка дровера */}
      <div className="box-border flex h-[var(--header-h)] shrink-0 items-center gap-[var(--space-1-5)] border-b border-line px-[var(--space-2-5)]">
        {view === "root" ? (
          <>
            <button
              type="button"
              onClick={() => {
                onGoHome();
                onClose();
              }}
              className="inline-flex min-w-0 flex-1 cursor-pointer items-center gap-[var(--space-2)] rounded-sm border-0 bg-transparent px-[var(--space-1)] py-[var(--space-1)] text-left text-[length:var(--text-base)] font-semibold text-ink hover:bg-hover"
            >
              <span
                aria-hidden="true"
                className="size-[var(--icon-sm)] shrink-0 rounded-pill bg-accent shadow-[var(--shadow-logo)]"
              />
              <span className="truncate">Luminescence</span>
            </button>
            <IconButton
              size="md"
              label="Поиск"
              onClick={() => {
                onClose();
                onOpenSearch();
              }}
            >
              <Icon name="search" size="md" />
            </IconButton>
            <IconButton size="md" label="Закрыть меню" onClick={onClose}>
              <Icon name="panel-left" size="md" />
            </IconButton>
          </>
        ) : (
          <>
            <IconButton size="md" label="Назад" onClick={() => setView("root")}>
              <Icon name="arrow-left" size="md" />
            </IconButton>
            <div className="flex min-w-0 flex-1 items-center gap-[var(--space-2)]">
              {view === "folder" && activeFolder ? (
                <>
                  <Tile
                    size="xs"
                    tone={activeFolder.tone ?? "accent"}
                    aria-hidden="true"
                  >
                    {activeFolder.initials ??
                      activeFolder.name.slice(0, 1).toUpperCase()}
                  </Tile>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenFolderPage(activeFolder.id);
                      onClose();
                    }}
                    className="min-w-0 flex-1 cursor-pointer truncate border-0 bg-transparent p-0 text-left text-ui-title font-semibold text-ink hover:underline"
                  >
                    {activeFolder.name}
                  </button>
                </>
              ) : view === "agents" ? (
                <span className="truncate text-ui-title font-semibold text-ink">
                  Мои агенты
                </span>
              ) : (
                <span className="truncate text-ui-title font-semibold text-ink">
                  Источники
                </span>
              )}
            </div>
            {view === "folder" && activeFolder ? (
              <FolderSettingsDialog
                open={folderSettingsOpen}
                onOpenChange={onFolderSettingsOpenChange}
                align="end"
                sideOffset={6}
                trigger={
                  <IconButton
                    size="md"
                    active={folderSettingsOpen}
                    label="Настройки папки"
                  >
                    <Icon name="sliders-horizontal" size="md" />
                  </IconButton>
                }
                folder={activeFolder}
                settings={folderSettings}
                sources={sources}
                agents={agents}
                onRenameFolder={onRenameFolder}
                onToggleSource={onToggleSource}
                onSelectOrchestrator={onSelectOrchestrator}
                onToggleAutocomplete={onToggleAutocomplete}
                onDeleteFolder={(id) => {
                  onDeleteFolder(id);
                  setView("root");
                }}
              />
            ) : null}
            {view === "agents" ? (
              <IconButton
                size="md"
                label="Новый агент"
                onClick={() => {
                  onClose();
                  onCreateAgent();
                }}
              >
                <Icon name="plus" size="md" />
              </IconButton>
            ) : null}
            {view === "sources" ? (
              <IconButton
                size="md"
                label="Добавить источник"
                onClick={() => {
                  onClose();
                  onOpenUploadSource();
                }}
              >
                <Icon name="plus" size="md" />
              </IconButton>
            ) : null}
            <IconButton size="md" label="Закрыть меню" onClick={onClose}>
              <Icon name="panel-left" size="md" />
            </IconButton>
          </>
        )}
      </div>

      {/* Тело дровера */}
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-[var(--space-2)] py-[var(--space-2)]">
        {view === "root" ? (
          <div className="flex flex-col gap-[var(--space-0-5)]">
            <ListRow
              leading={<Icon name="plus" size="md" className="shrink-0" />}
              title="Новый чат"
              onClick={() => {
                onGoHome();
                onClose();
              }}
            />
            <ListRow
              leading={<Icon name="agents" size="md" className="shrink-0" />}
              title="Агенты"
              meta={
                <Icon
                  name="chevron-right"
                  size="xs"
                  className="text-faint"
                  aria-hidden
                />
              }
              onClick={() => setView("agents")}
            />
            <ListRow
              leading={<Icon name="sources" size="md" className="shrink-0" />}
              title="Источники"
              meta={
                <Icon
                  name="chevron-right"
                  size="xs"
                  className="text-faint"
                  aria-hidden
                />
              }
              onClick={() => setView("sources")}
            />

            <div className="mt-[var(--space-3)] flex items-center justify-between px-[var(--space-2)] py-[var(--space-1)]">
              <span className="text-[length:var(--text-xs)] font-medium text-subtle">
                Папки
              </span>
              <IconButton
                size="sm"
                label="Новая папка"
                onClick={onCreateFolder}
              >
                <Icon name="plus" size="sm" />
              </IconButton>
            </div>

            {folders.length > 0 ? (
              folders.map((folder) => (
                <ListRow
                  key={folder.id}
                  active={activeFolder?.id === folder.id}
                  leading={
                    <Tile
                      size="xs"
                      tone={folder.tone ?? "accent"}
                      aria-hidden="true"
                    >
                      {folder.initials ?? folder.name.slice(0, 1).toUpperCase()}
                    </Tile>
                  }
                  title={folder.name}
                  meta={
                    <Icon
                      name="chevron-right"
                      size="xs"
                      className="text-faint"
                      aria-hidden
                    />
                  }
                  onClick={() => {
                    onSelectFolder(folder.id);
                    setFolderTab("chats");
                    setView("folder");
                  }}
                />
              ))
            ) : (
              <SidebarEmpty>Папок пока нет</SidebarEmpty>
            )}

            <div className="mt-[var(--space-3)] flex items-center justify-between px-[var(--space-2)] py-[var(--space-1)]">
              <span className="text-[length:var(--text-xs)] font-medium text-subtle">
                Недавние
              </span>
              <IconButton
                size="sm"
                label="Новый чат без папки"
                onClick={() => {
                  onCreateChat(null);
                  onClose();
                }}
              >
                <Icon name="plus" size="sm" />
              </IconButton>
            </div>

            {recentChats.length > 0 ? (
              recentChats.map((chat) => (
                <ListRow
                  key={chat.id}
                  active={activeItemId === chat.id}
                  leading={<Icon name="chat" size="md" className="shrink-0" />}
                  title={chat.title}
                  onClick={() => {
                    onOpenChat(chat.id);
                    onClose();
                  }}
                />
              ))
            ) : (
              <SidebarEmpty>Недавних чатов пока нет</SidebarEmpty>
            )}
          </div>
        ) : null}

        {view === "folder" && activeFolder ? (
          <div className="flex flex-col gap-[var(--space-2)]">
            <SidebarZones aria-label="Разделы папки">
              <SidebarZoneTab
                icon="chat"
                label="Чаты"
                active={folderTab === "chats"}
                onClick={() => setFolderTab("chats")}
              />
              <SidebarZoneTab
                icon="document"
                label="Документы"
                active={folderTab === "documents"}
                onClick={() => setFolderTab("documents")}
              />
              <SidebarZoneTab
                icon="agents"
                label="Агенты"
                active={folderTab === "agents"}
                onClick={() => setFolderTab("agents")}
              />
            </SidebarZones>

            {folderTab === "chats" ? (
              <div className="flex flex-col gap-[var(--space-0-5)]">
                <div className="flex items-center justify-between px-[var(--space-2)]">
                  <SidebarGroup>Чаты</SidebarGroup>
                  <IconButton
                    size="sm"
                    label="Новый чат в папке"
                    onClick={() => {
                      onCreateChat(activeFolder.id);
                      onClose();
                    }}
                  >
                    <Icon name="plus" size="sm" />
                  </IconButton>
                </div>
                {folderChats.length > 0 ? (
                  folderChats.map((chat) => (
                    <ListRow
                      key={chat.id}
                      active={activeItemId === chat.id}
                      leading={
                        <Icon name="chat" size="md" className="shrink-0" />
                      }
                      title={chat.title}
                      onClick={() => {
                        onOpenChat(chat.id);
                        onClose();
                      }}
                    />
                  ))
                ) : (
                  <SidebarEmpty>Чатов в папке пока нет</SidebarEmpty>
                )}
              </div>
            ) : null}

            {folderTab === "documents" ? (
              <div className="flex flex-col gap-[var(--space-0-5)]">
                <div className="flex items-center justify-between px-[var(--space-2)]">
                  <SidebarGroup>Документы</SidebarGroup>
                  <IconButton
                    size="sm"
                    label="Новый документ"
                    onClick={() => {
                      onCreateDocument(activeFolder.id);
                      onClose();
                    }}
                  >
                    <Icon name="plus" size="sm" />
                  </IconButton>
                </div>
                {folderDocs.length > 0 ? (
                  folderDocs.map((doc) => (
                    <ListRow
                      key={doc.id}
                      active={activeItemId === doc.id}
                      leading={
                        <Icon name="document" size="md" className="shrink-0" />
                      }
                      title={doc.title}
                      onClick={() => {
                        onOpenDocument(doc.id);
                        onClose();
                      }}
                    />
                  ))
                ) : (
                  <SidebarEmpty>Документов пока нет</SidebarEmpty>
                )}
              </div>
            ) : null}

            {folderTab === "agents" ? (
              <div className="flex flex-col gap-[var(--space-0-5)]">
                <SidebarGroup>Агенты папки</SidebarGroup>
                {folderAgents.length > 0 ? (
                  folderAgents.map((agent) => (
                    <ListRow
                      key={agent.id}
                      active={activeItemId === agent.id}
                      leading={<AgentGlyph icon={agent.icon} size="sm" />}
                      title={agent.name}
                      onClick={() => {
                        onOpenAgent(agent.id, activeFolder.id);
                        onClose();
                      }}
                    />
                  ))
                ) : (
                  <SidebarEmpty>Агентов в папке пока нет</SidebarEmpty>
                )}
              </div>
            ) : null}
          </div>
        ) : null}

        {view === "agents" ? (
          <div className="flex flex-col gap-[var(--space-0-5)]">
            {agents.length > 0 ? (
              agents.map((agent) => (
                <ListRow
                  key={agent.id}
                  active={activeItemId === agent.id}
                  leading={<AgentGlyph icon={agent.icon} size="sm" />}
                  title={agent.name}
                  onClick={() => {
                    onOpenAgent(agent.id);
                    onClose();
                  }}
                />
              ))
            ) : (
              <SidebarEmpty>Агентов пока нет</SidebarEmpty>
            )}
          </div>
        ) : null}

        {view === "sources" ? (
          <div className="flex flex-col gap-[var(--space-0-5)]">
            {sources.length > 0 ? (
              sources.map((src) => (
                <ListRow
                  key={src.id}
                  active={activeItemId === src.id}
                  leading={
                    <Tile size="sm" tone={sourceTileTone(src)} ext>
                      {src.ext ?? "TXT"}
                    </Tile>
                  }
                  title={src.name}
                  onClick={() => {
                    onOpenSource(src.id);
                    onClose();
                  }}
                />
              ))
            ) : (
              <SidebarEmpty>Источников пока нет</SidebarEmpty>
            )}
          </div>
        ) : null}
      </div>

      {/* Нижняя строка аккаунта (как в ChatGPT) */}
      <div className="flex shrink-0 items-center gap-[var(--space-2-5)] border-t border-line px-[var(--space-3)] py-[var(--space-2-5)]">
        <Tile
          size="sm"
          color="var(--muted)"
          tint="var(--selected)"
          className="rounded-pill"
          aria-hidden="true"
        >
          {accountInitial}
        </Tile>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-center gap-[var(--space-1-5)]">
            <span className="truncate text-ui-row font-medium text-ink">
              {currentAccount.name}
            </span>
            <Chip variant="plan">{DEMO_ACCOUNT.plan}</Chip>
          </div>
          <span className="truncate text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle">
            {currentAccount.email}
          </span>
        </div>
      </div>
    </aside>
  );
}
