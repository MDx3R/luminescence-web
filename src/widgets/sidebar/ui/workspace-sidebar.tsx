"use client";

import { Popover } from "@base-ui/react/popover";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Fragment, useState } from "react";

import {
  AgentGlyph,
  folderAgentsQueryOptions,
  myAgentsQueryOptions,
} from "@/entities/agent";
import {
  chatKeys,
  chatsListQueryOptions,
  removeChatFromList,
  renameChatInList,
  upsertChatSummary,
} from "@/entities/chat";
import { documentKeys, documentsListQueryOptions } from "@/entities/document";
import {
  attachKnowledgeBaseToFolderSettings,
  countWaitingChats,
  createFolder,
  deleteFolder,
  detachKnowledgeBaseFromFolderSettings,
  findFolder,
  folderAggregateStatus,
  folderKeys,
  FolderPicker,
  type FolderPickerGroup,
  type FolderSettings,
  folderSettingsListQueryOptions,
  folderSettingsQueryOptions,
  type FolderTree,
  folderTreeQueryOptions,
  renameFolder,
  toggleFolderPin,
  updateFolderSettings,
} from "@/entities/folder";
import {
  countSourcesByTag,
  countSourcesInKnowledgeBase,
  createKnowledgeBase,
  deleteKnowledgeBase,
  knowledgeBasesQueryOptions,
  renameKnowledgeBase,
  sourceKeys,
  sourcesQueryOptions,
  sourceTagsQueryOptions,
} from "@/entities/source";
import { useCommandPaletteStore } from "@/features/command-palette";
import {
  useAgentMutations,
  useManageAgentsStore,
} from "@/features/manage-agents";
import { useManageSourcesStore } from "@/features/manage-sources";
import { useRemoveWithUndo } from "@/features/remove-with-undo";
import { RenameField, useRenameItemStore } from "@/features/rename-item";
import { routes } from "@/shared/config/routes";
import { getNow } from "@/shared/lib/clock";
import { cn } from "@/shared/lib/utils";
import { Icon } from "@/shared/ui/icon";
import { IconButton } from "@/shared/ui/icon-button";
import { ListRow } from "@/shared/ui/list-row";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from "@/shared/ui/menu";
import { SegmentedControl } from "@/shared/ui/segmented-control";
import { StatusIndicator } from "@/shared/ui/status-indicator";
import { Tile } from "@/shared/ui/tile";

import { FolderSettingsDialog } from "./folder-settings-dialog";
import {
  Sidebar,
  SidebarBanner,
  SidebarDivider,
  SidebarEmpty,
  SidebarFolderButton,
  SidebarGroup,
  SidebarHead,
  SidebarList,
  SidebarLooseBadge,
  SidebarMore,
  SidebarPaneHead,
  SidebarSegmentedWrap,
  SidebarTitle,
  SidebarZones,
  SidebarZoneTab,
} from "./sidebar";

export type SidebarSection = "folders" | "sources" | "agents";
export type FolderZone = "agents" | "chats" | "documents";
export type SourcesZone = "kbs" | "tags" | "all";
export type AgentsFilter = "all" | "own" | "lib";

export interface WorkspaceSidebarProps {
  section: SidebarSection;
  activeFolderId: string | null;
  activeItemId?: string | null;
  defaultFolderZone?: FolderZone;
  folderSettingsOpen: boolean;
  onSelectFolder: (folderId: string | null) => void;
  onFolderSettingsOpenChange: (open: boolean) => void;
  className?: string;
}

const AGENT_CATEGORY_ORDER = [
  "Исследование",
  "Учёба",
  "Проверка",
  "Математика",
  "Иностранные языки",
  "Письмо",
  "Перевод",
  "Презентации",
  "Креатив",
  "Данные и код",
  "Программирование",
  "Право",
  "Экономика",
  "Медицина",
  "Карьера",
  "Общие",
] as const;

const AGENT_CATEGORY_BY_NAME: Readonly<Record<string, string>> = {
  "Аналитик литературы": "Исследование",
  Нормоконтролёр: "Проверка",
  Методолог: "Математика",
  "Научный руководитель": "Исследование",
  "Научный редактор": "Письмо",
  Статистик: "Математика",
  Рецензент: "Проверка",
  "Рецензент ВАК": "Исследование",
  Переводчик: "Перевод",
  Репетитор: "Учёба",
};

function resolveAgentSidebarCategory(name: string): string {
  return AGENT_CATEGORY_BY_NAME[name] ?? "Общие";
}

function nextUniqueId(prefix: string, existingIds: readonly string[]): string {
  const existing = new Set(existingIds);
  let seq = existing.size + 1;
  let candidate = `${prefix}-${seq}`;
  while (existing.has(candidate)) {
    seq += 1;
    candidate = `${prefix}-${seq}`;
  }
  return candidate;
}

/** Интерактивный сайдбар рабочей области: папки, источники и агенты. */
export function WorkspaceSidebar({
  section,
  activeFolderId,
  activeItemId,
  defaultFolderZone = "chats",
  folderSettingsOpen,
  onSelectFolder,
  onFolderSettingsOpenChange,
  className,
}: WorkspaceSidebarProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const removeWithUndo = useRemoveWithUndo();
  const openPalette = useCommandPaletteStore((state) => state.openPalette);
  const selectedAgentId = useManageAgentsStore(
    (state) => state.selectedAgentId
  );
  const selectAgent = useManageAgentsStore((state) => state.selectAgent);
  const openCreateAgentDialog = useManageAgentsStore(
    (state) => state.openCreateDialog
  );
  const { moveAgentToMyAgents } = useAgentMutations();
  const activeSourceZone = useManageSourcesStore((state) => state.activeZone);
  const setActiveSourceZone = useManageSourcesStore(
    (state) => state.setActiveZone
  );

  const renameTarget = useRenameItemStore((state) => state.target);
  const renameDraft = useRenameItemStore((state) => state.draft);
  const startRename = useRenameItemStore((state) => state.start);
  const setRenameDraft = useRenameItemStore((state) => state.setDraft);
  const cancelRename = useRenameItemStore((state) => state.cancel);
  const commitRename = useRenameItemStore((state) => state.commit);

  const [folderPickerOpen, setFolderPickerOpen] = useState(false);
  const [folderQuery, setFolderQuery] = useState("");
  const [folderZoneOverride, setFolderZoneOverride] = useState<{
    forDefault: FolderZone;
    zone: FolderZone;
  } | null>(null);
  const folderZone =
    folderZoneOverride && folderZoneOverride.forDefault === defaultFolderZone
      ? folderZoneOverride.zone
      : defaultFolderZone;
  const setFolderZone = (zone: FolderZone) => {
    setFolderZoneOverride({ forDefault: defaultFolderZone, zone });
  };
  const [sourcesZone, setSourcesZone] = useState<SourcesZone>("kbs");
  const [agentsFilter, setAgentsFilter] = useState<AgentsFilter>("all");
  const [collapsedAgentGroups, setCollapsedAgentGroups] = useState<
    Readonly<Record<string, boolean>>
  >({});
  const [pinnedChatIds, setPinnedChatIds] = useState<readonly string[]>([]);
  const [showAllChats, setShowAllChats] = useState(false);

  const { data: tree } = useQuery(folderTreeQueryOptions());
  const { data: chats = [] } = useQuery(chatsListQueryOptions());
  const { data: documents = [] } = useQuery(documentsListQueryOptions());
  const { data: knowledgeBases = [] } = useQuery(knowledgeBasesQueryOptions());
  const { data: tags = [] } = useQuery(sourceTagsQueryOptions());
  const { data: sources = [] } = useQuery(sourcesQueryOptions());
  const { data: agents = [] } = useQuery(myAgentsQueryOptions());

  const activeFolder =
    activeFolderId && tree ? findFolder(tree, activeFolderId) : null;

  const { data: folderAgentsList = [] } = useQuery({
    ...folderAgentsQueryOptions(activeFolder?.id ?? "ml-coursework"),
    enabled: Boolean(activeFolder) || section === "agents",
  });

  const { data: allFolderSettings = [] } = useQuery(
    folderSettingsListQueryOptions()
  );
  const { data: folderSettings } = useQuery({
    ...folderSettingsQueryOptions(activeFolder?.id ?? ""),
    enabled: Boolean(activeFolder),
  });

  const updateTreeCache = (nextTree: FolderTree) => {
    queryClient.setQueryData(folderKeys.tree(), nextTree);
  };

  const updateSettingsCache = (
    folderId: string,
    updater: (list: readonly FolderSettings[]) => FolderSettings[]
  ) => {
    const nextList = updater(allFolderSettings);
    queryClient.setQueryData(folderKeys.settingsList(), nextList);
    const updated = nextList.find((item) => item.folderId === folderId) ?? null;
    queryClient.setQueryData(folderKeys.settings(folderId), updated);
  };

  const handleFolderPickerOpenChange = (nextOpen: boolean) => {
    setFolderPickerOpen(nextOpen);
    if (!nextOpen) {
      setFolderQuery("");
    }
  };

  const handleCreateFolder = () => {
    if (!tree) return;
    const count = tree.folders.length + 1;
    const { tree: nextTree, created } = createFolder(tree, {
      name: `Новая папка ${count}`,
      tone: "accent",
      now: getNow(),
    });
    updateTreeCache(nextTree);
    const defaultSettings: FolderSettings = {
      folderId: created.id,
      kbIds: [],
      sourceIds: [],
      agentId: agents[0]?.id ?? "sv",
      autocompleteEnabled: true,
    };
    queryClient.setQueryData(folderKeys.settingsList(), [
      ...allFolderSettings,
      defaultSettings,
    ]);
    queryClient.setQueryData(folderKeys.settings(created.id), defaultSettings);
    handleFolderPickerOpenChange(false);
    onSelectFolder(created.id);
  };

  const handleRenameFolder = (folderId: string, nextName: string) => {
    if (!tree) return;
    updateTreeCache(renameFolder(tree, folderId, nextName));
  };

  const handleDeleteFolder = (folderId: string) => {
    if (!tree) return;
    const result = deleteFolder(tree, folderId);
    if (!result) return;
    removeWithUndo({
      label: "Папка удалена",
      apply: () => {
        updateTreeCache(result.tree);
        if (activeFolderId === folderId) {
          onSelectFolder(result.tree.folders[0]?.id ?? null);
        }
      },
      rollback: () => {
        updateTreeCache(result.undoTree);
        onSelectFolder(folderId);
      },
    });
  };

  const handleCreateChat = (folderId: string | null) => {
    const nowIso = getNow();
    const id = nextUniqueId(
      "chat",
      chats.map((chat) => chat.id)
    );
    const newChat = {
      id,
      title: "Новый чат",
      folderId,
      agentId: folderSettings?.agentId ?? agents[0]?.id ?? "sv",
      status: "idle" as const,
      updatedAt: nowIso,
      messageCount: 0,
    };
    queryClient.setQueryData(
      chatKeys.lists(),
      upsertChatSummary(chats, newChat)
    );
    router.push(routes.chat(id));
  };

  const handleRenameChat = (chatId: string, nextTitle: string) => {
    queryClient.setQueryData(
      chatKeys.lists(),
      renameChatInList(chats, chatId, nextTitle)
    );
  };

  const handleDeleteChat = (chatId: string) => {
    const previous = chats;
    const next = removeChatFromList(chats, chatId);
    removeWithUndo({
      label: "Чат удалён",
      apply: () => queryClient.setQueryData(chatKeys.lists(), next),
      rollback: () => queryClient.setQueryData(chatKeys.lists(), previous),
    });
  };

  const handleCreateDocument = (folderId: string) => {
    const nowIso = getNow();
    const id = nextUniqueId(
      "doc",
      documents.map((doc) => doc.id)
    );
    const newDoc = {
      id,
      folderId,
      title: "Новый документ.md",
      path: "Новый документ.md",
      updatedAt: nowIso,
      pendingEditsCount: 0,
      unreadCommentsCount: 0,
    };
    queryClient.setQueryData(documentKeys.lists(), [newDoc, ...documents]);
    router.push(routes.document(id));
  };

  const handleCreateKnowledgeBase = () => {
    const { snapshot } = createKnowledgeBase(
      { knowledgeBases, tags, sources },
      {
        name: `Новая база ${knowledgeBases.length + 1}`,
        now: getNow(),
      }
    );
    queryClient.setQueryData(
      sourceKeys.knowledgeBases(),
      snapshot.knowledgeBases
    );
  };

  const handleRenameKb = (kbId: string, nextName: string) => {
    const snapshot = renameKnowledgeBase(
      { knowledgeBases, tags, sources },
      kbId,
      nextName,
      getNow()
    );
    queryClient.setQueryData(
      sourceKeys.knowledgeBases(),
      snapshot.knowledgeBases
    );
  };

  const handleDeleteKb = (kbId: string) => {
    const result = deleteKnowledgeBase({ knowledgeBases, tags, sources }, kbId);
    if (!result) return;
    removeWithUndo({
      label: "База знаний удалена",
      apply: () => {
        queryClient.setQueryData(
          sourceKeys.knowledgeBases(),
          result.snapshot.knowledgeBases
        );
        queryClient.setQueryData(sourceKeys.lists(), result.snapshot.sources);
      },
      rollback: () => {
        queryClient.setQueryData(
          sourceKeys.knowledgeBases(),
          result.undoSnapshot.knowledgeBases
        );
        queryClient.setQueryData(
          sourceKeys.lists(),
          result.undoSnapshot.sources
        );
      },
    });
  };

  if (section === "sources") {
    return (
      <Sidebar
        shell
        ariaLabel="Источники"
        className={className}
        head={
          <SidebarHead>
            <SidebarTitle>Источники</SidebarTitle>
            <IconButton label="Поиск" onClick={() => openPalette(null)}>
              <Icon name="search" size="md" />
            </IconButton>
          </SidebarHead>
        }
        zones={
          <SidebarZones aria-label="Разделы источников">
            <SidebarZoneTab
              icon="database"
              label="Базы знаний"
              active={sourcesZone === "kbs"}
              onClick={() => setSourcesZone("kbs")}
            />
            <SidebarZoneTab
              icon="tag"
              label="Теги"
              active={sourcesZone === "tags"}
              onClick={() => setSourcesZone("tags")}
            />
            <SidebarZoneTab
              icon="document"
              label="Все источники"
              active={sourcesZone === "all"}
              onClick={() => setSourcesZone("all")}
            />
          </SidebarZones>
        }
      >
        <SidebarDivider />
        <SidebarPaneHead>
          <span>
            {sourcesZone === "kbs"
              ? "Базы знаний"
              : sourcesZone === "tags"
                ? "Теги"
                : "Все источники"}
          </span>
          {sourcesZone === "kbs" ? (
            <IconButton
              size="sm"
              label="Новая база знаний"
              onClick={handleCreateKnowledgeBase}
            >
              <Icon name="plus" size="md" />
            </IconButton>
          ) : null}
        </SidebarPaneHead>
        <SidebarList>
          {sourcesZone === "kbs" ? (
            knowledgeBases.length > 0 ? (
              knowledgeBases.map((kb) => {
                const isRenaming =
                  renameTarget?.kind === "kb" && renameTarget.id === kb.id;
                if (isRenaming) {
                  return (
                    <div
                      key={kb.id}
                      className="flex h-[var(--row-h)] items-center px-[var(--space-2)]"
                    >
                      <RenameField
                        value={renameDraft}
                        ariaLabel="Название базы знаний"
                        onChange={setRenameDraft}
                        onCancel={cancelRename}
                        onCommit={() =>
                          commitRename((target, nextName) => {
                            if (target.kind === "kb") {
                              handleRenameKb(target.id, nextName);
                            }
                          })
                        }
                      />
                    </div>
                  );
                }
                const firstKbSource =
                  sources.find((src) => src.kbIds.includes(kb.id)) ??
                  sources[0];
                return (
                  <ListRow
                    key={kb.id}
                    active={
                      activeSourceZone.kind === "kb" &&
                      activeSourceZone.kbId === kb.id
                    }
                    title={kb.name}
                    meta={String(countSourcesInKnowledgeBase(sources, kb.id))}
                    onClick={() => {
                      setActiveSourceZone({ kind: "kb", kbId: kb.id });
                      if (firstKbSource) {
                        router.push(routes.source(firstKbSource.id));
                      }
                    }}
                    actions={
                      <Menu>
                        <MenuTrigger
                          render={
                            <IconButton
                              size="sm"
                              label="Действия"
                              tooltip={false}
                            >
                              <Icon name="ellipsis" size="md" />
                            </IconButton>
                          }
                        />
                        <MenuContent align="end">
                          <MenuItem
                            onClick={() =>
                              startRename({
                                kind: "kb",
                                id: kb.id,
                                initialName: kb.name,
                              })
                            }
                          >
                            <Icon name="pencil" size="md" aria-hidden />
                            Переименовать
                          </MenuItem>
                          <MenuItem
                            className="text-danger"
                            onClick={() => handleDeleteKb(kb.id)}
                          >
                            <Icon name="trash-2" size="md" aria-hidden />
                            Удалить
                          </MenuItem>
                        </MenuContent>
                      </Menu>
                    }
                  />
                );
              })
            ) : (
              <SidebarEmpty>Баз знаний пока нет</SidebarEmpty>
            )
          ) : null}

          {sourcesZone === "tags" ? (
            tags.length > 0 ? (
              tags.map((tag) => {
                const firstTagSource =
                  sources.find((src) => src.tags.includes(tag.name)) ??
                  sources[0];
                return (
                  <ListRow
                    key={tag.id}
                    active={
                      activeSourceZone.kind === "tag" &&
                      activeSourceZone.tag === tag.name
                    }
                    leading={
                      <Icon name="hash" size="md" className="shrink-0" />
                    }
                    title={tag.name}
                    meta={String(countSourcesByTag(sources, tag.name))}
                    onClick={() => {
                      setActiveSourceZone({ kind: "tag", tag: tag.name });
                      if (firstTagSource) {
                        router.push(routes.source(firstTagSource.id));
                      }
                    }}
                  />
                );
              })
            ) : (
              <SidebarEmpty>Тегов пока нет</SidebarEmpty>
            )
          ) : null}

          {sourcesZone === "all" ? (
            sources.length > 0 ? (
              sources.map((src) => (
                <ListRow
                  key={src.id}
                  active={activeItemId === src.id}
                  leading={
                    <Icon name="document" size="md" className="shrink-0" />
                  }
                  title={src.name}
                  meta={
                    src.status === "indexing" ? (
                      <StatusIndicator status="working" label="Индексация" />
                    ) : src.status === "error" ? (
                      <StatusIndicator status="error" label="Ошибка" />
                    ) : undefined
                  }
                  onClick={() => {
                    setActiveSourceZone({ kind: "all" });
                    router.push(routes.source(src.id));
                  }}
                />
              ))
            ) : (
              <SidebarEmpty>Источников пока нет</SidebarEmpty>
            )
          ) : null}
        </SidebarList>
      </Sidebar>
    );
  }

  if (section === "agents") {
    const filteredAgents = agents.filter((agent) => {
      if (agent.hiddenInMyAgents) return false;
      if (agentsFilter === "own") return !agent.librarySourceId;
      if (agentsFilter === "lib") return Boolean(agent.librarySourceId);
      return true;
    });
    const resolvedActiveAgentId =
      activeItemId ?? selectedAgentId ?? agents[0]?.id ?? null;

    const categoryGroups = AGENT_CATEGORY_ORDER.map((category) => ({
      category,
      items: filteredAgents.filter(
        (agent) => resolveAgentSidebarCategory(agent.name) === category
      ),
    })).filter((group) => group.items.length > 0);

    const movableFolderAgents = folderAgentsList.filter(
      (agent) => agent.scope.kind === "local"
    );
    const defaultFolderName =
      tree?.folders.find((folder) => folder.id === "ml-coursework")?.name ??
      "ML-курсовая";

    return (
      <Sidebar
        shell
        scrollable
        ariaLabel="Мои агенты"
        className={className}
        head={
          <SidebarHead>
            <SidebarTitle>Мои агенты</SidebarTitle>
            <Menu>
              <MenuTrigger
                render={
                  <IconButton label="Добавить агента" tooltip="Добавить агента">
                    <Icon name="plus" size="md" />
                  </IconButton>
                }
              />
              <MenuContent align="end" className="w-[var(--popover-w)]">
                <MenuItem
                  onClick={() => {
                    openCreateAgentDialog(null);
                    router.push(routes.agents);
                  }}
                >
                  <Icon name="plus" size="md" aria-hidden />
                  <span>Новый агент</span>
                </MenuItem>
                <MenuItem onClick={() => router.push(routes.library)}>
                  <Icon name="layout-grid" size="md" aria-hidden />
                  <span>Найти в библиотеке</span>
                </MenuItem>
                <MenuSeparator />
                <div className="px-[var(--space-2)] py-[var(--space-1)] text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-faint">
                  Перенести из папки
                </div>
                {movableFolderAgents.length > 0 ? (
                  movableFolderAgents.map((folderAgent) => (
                    <MenuItem
                      key={folderAgent.id}
                      onClick={() => {
                        const moved = moveAgentToMyAgents(folderAgent);
                        selectAgent(moved.id);
                        router.push(routes.agent({ agent: moved.id }));
                      }}
                    >
                      <AgentGlyph icon={folderAgent.icon} size="sm" />
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate text-ink">
                          {folderAgent.name}
                        </span>
                        <span className="truncate text-[length:var(--text-xs)] text-subtle">
                          {defaultFolderName}
                        </span>
                      </span>
                    </MenuItem>
                  ))
                ) : (
                  <div className="px-[var(--space-2)] py-[var(--space-1-5)] text-[length:var(--text-xs)] text-subtle">
                    Все агенты папок уже здесь
                  </div>
                )}
              </MenuContent>
            </Menu>
            <IconButton
              label="Найти агента"
              tooltip="Найти агента · Ctrl + K"
              onClick={() => openPalette(null)}
            >
              <Icon name="search" size="md" />
            </IconButton>
          </SidebarHead>
        }
        segmented={
          <SidebarSegmentedWrap>
            <SegmentedControl
              label="Чьи агенты"
              value={agentsFilter}
              onValueChange={setAgentsFilter}
              options={[
                { value: "all", icon: "layout-grid", label: "Все" },
                { value: "own", icon: "agents", label: "Мои" },
                { value: "lib", icon: "library", label: "Из библиотеки" },
              ]}
            />
          </SidebarSegmentedWrap>
        }
        footer={
          <ListRow
            leading={<Icon name="layout-grid" size="md" className="shrink-0" />}
            title="Библиотека агентов"
            onClick={() => router.push(routes.library)}
          />
        }
      >
        {categoryGroups.map((group) => {
          const isOpen = !collapsedAgentGroups[group.category];
          return (
            <Fragment key={group.category}>
              <SidebarGroup>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() =>
                    setCollapsedAgentGroups((prev) => ({
                      ...prev,
                      [group.category]: !prev[group.category],
                    }))
                  }
                  className="inline-flex cursor-pointer items-center gap-[var(--space-1)] border-0 bg-transparent p-0 font-[inherit] text-[length:var(--text-xs)] leading-[var(--leading-snug)] font-medium text-subtle hover:text-ink"
                >
                  <span>{group.category}</span>
                  <Icon
                    name="chevron-down"
                    size="xs"
                    className={cn(
                      "transition-transform duration-[var(--duration-fast)]",
                      !isOpen && "-rotate-90"
                    )}
                    aria-hidden
                  />
                </button>
              </SidebarGroup>
              {isOpen
                ? group.items.map((agent) => {
                    const showLibBadge =
                      agentsFilter === "all" && Boolean(agent.librarySourceId);
                    const showPubBadge = Boolean(agent.publication);
                    const showUpdateDot =
                      Boolean(agent.librarySourceId) &&
                      Boolean(agent.pendingUpdate);

                    return (
                      <ListRow
                        key={agent.id}
                        active={resolvedActiveAgentId === agent.id}
                        leading={<AgentGlyph icon={agent.icon} size="sm" />}
                        title={agent.name}
                        meta={
                          showLibBadge || showPubBadge || showUpdateDot ? (
                            <span className="inline-flex shrink-0 items-center gap-[var(--space-1-5)]">
                              {showLibBadge ? (
                                <span
                                  title="Из библиотеки"
                                  className="inline-flex items-center text-subtle"
                                >
                                  <Icon name="library" size="xs" aria-hidden />
                                </span>
                              ) : null}
                              {showPubBadge ? (
                                <span
                                  title="Опубликован в библиотеке"
                                  className="inline-flex items-center text-subtle"
                                >
                                  <Icon name="globe" size="xs" aria-hidden />
                                </span>
                              ) : null}
                              {showUpdateDot ? (
                                <StatusIndicator
                                  status="dot-accent"
                                  label="Вышла новая версия"
                                />
                              ) : null}
                            </span>
                          ) : undefined
                        }
                        onClick={() => {
                          selectAgent(agent.id);
                          router.push(routes.agent({ agent: agent.id }));
                        }}
                      />
                    );
                  })
                : null}
            </Fragment>
          );
        })}
        {filteredAgents.length === 0 ? (
          <SidebarEmpty>Ничего не нашлось</SidebarEmpty>
        ) : null}
      </Sidebar>
    );
  }

  // Режим папок («Папка» или «Без папки»)
  const normalizedQuery = folderQuery.trim().toLocaleLowerCase("ru-RU");
  const allFolders = tree?.folders ?? [];
  const visibleFolders = normalizedQuery
    ? allFolders.filter((folder) =>
        folder.name.toLocaleLowerCase("ru-RU").includes(normalizedQuery)
      )
    : allFolders;
  const pinnedFolders = visibleFolders.filter((folder) => folder.pinned);
  const regularFolders = visibleFolders.filter((folder) => !folder.pinned);

  const pickerGroups: FolderPickerGroup[] = [
    {
      items: [
        {
          id: "loose",
          name: "Без папки",
          loose: true,
          active: activeFolder === null,
          onSelect: () => {
            onSelectFolder(null);
            handleFolderPickerOpenChange(false);
          },
        },
      ],
    },
    ...(pinnedFolders.length > 0
      ? [
          {
            title: "Закреплённые",
            items: pinnedFolders.map((folder) => ({
              id: folder.id,
              name: folder.name,
              initials: folder.initials,
              tone: folder.tone,
              active: activeFolder?.id === folder.id,
              status: folderAggregateStatus(folder),
              waitCount: countWaitingChats(folder) || undefined,
              canPin: true,
              pinned: true,
              onPin: () => {
                if (tree) updateTreeCache(toggleFolderPin(tree, folder.id));
              },
              onSelect: () => {
                onSelectFolder(folder.id);
                handleFolderPickerOpenChange(false);
              },
            })),
          },
        ]
      : []),
    {
      title: "Папки",
      items: regularFolders.map((folder) => ({
        id: folder.id,
        name: folder.name,
        initials: folder.initials,
        tone: folder.tone,
        active: activeFolder?.id === folder.id,
        status: folderAggregateStatus(folder),
        waitCount: countWaitingChats(folder) || undefined,
        canPin: true,
        pinned: false,
        onPin: () => {
          if (tree) updateTreeCache(toggleFolderPin(tree, folder.id));
        },
        onSelect: () => {
          onSelectFolder(folder.id);
          handleFolderPickerOpenChange(false);
        },
      })),
    },
  ];

  const scopedChats = chats.filter((chat) =>
    activeFolder ? chat.folderId === activeFolder.id : chat.folderId === null
  );
  const pinnedChats = scopedChats.filter((chat) =>
    pinnedChatIds.includes(chat.id)
  );
  const unpinnedChats = scopedChats.filter(
    (chat) => !pinnedChatIds.includes(chat.id)
  );
  const folderDocs = activeFolder
    ? documents.filter((doc) => doc.folderId === activeFolder.id)
    : [];
  const folderAgents = activeFolder ? folderAgentsList : [];
  const workingChat = activeFolder
    ? scopedChats.find((chat) => chat.status === "working")
    : undefined;
  const visibleUnpinnedChats = showAllChats
    ? unpinnedChats
    : unpinnedChats.slice(0, 3);
  const hiddenChatsCount = Math.max(
    0,
    unpinnedChats.length - visibleUnpinnedChats.length
  );

  const togglePinChat = (chatId: string) => {
    setPinnedChatIds((prev) =>
      prev.includes(chatId)
        ? prev.filter((id) => id !== chatId)
        : [...prev, chatId]
    );
  };

  const renderChatRow = (chat: (typeof scopedChats)[number]) => {
    const isRenaming =
      renameTarget?.kind === "chat" && renameTarget.id === chat.id;
    if (isRenaming) {
      return (
        <div
          key={chat.id}
          className="flex h-[var(--row-h)] items-center px-[var(--space-2)]"
        >
          <RenameField
            value={renameDraft}
            ariaLabel="Название чата"
            onChange={setRenameDraft}
            onCancel={cancelRename}
            onCommit={() =>
              commitRename((target, nextName) => {
                if (target.kind === "chat") {
                  handleRenameChat(target.id, nextName);
                }
              })
            }
          />
        </div>
      );
    }

    const trailingStatus =
      chat.status === "working" ? (
        <StatusIndicator status="working" label="Работает" />
      ) : chat.status === "waiting" ? (
        <StatusIndicator status="waiting" label="Ждёт вас" />
      ) : chat.status === "unread" ? (
        <StatusIndicator status="new" label="Новое" />
      ) : chat.status === "error" ? (
        <StatusIndicator status="error" label="Ошибка" />
      ) : undefined;

    const isPinned = pinnedChatIds.includes(chat.id);

    return (
      <ListRow
        key={chat.id}
        active={activeItemId === chat.id}
        title={chat.title}
        meta={trailingStatus}
        onClick={() => router.push(routes.chat(chat.id))}
        actions={
          <>
            <IconButton
              size="sm"
              aria-pressed={isPinned}
              label={isPinned ? "Открепить" : "Закрепить"}
              tooltip={false}
              onClick={(event) => {
                event.stopPropagation();
                togglePinChat(chat.id);
              }}
            >
              <Icon name={isPinned ? "pin-off" : "pin"} size="md" />
            </IconButton>
            <Menu>
              <MenuTrigger
                render={
                  <IconButton size="sm" label="Действия" tooltip={false}>
                    <Icon name="ellipsis" size="md" />
                  </IconButton>
                }
              />
              <MenuContent align="end">
                <MenuItem
                  onClick={() =>
                    startRename({
                      kind: "chat",
                      id: chat.id,
                      initialName: chat.title,
                    })
                  }
                >
                  <Icon name="pencil" size="md" aria-hidden />
                  Переименовать
                </MenuItem>
                <MenuItem
                  className="text-danger"
                  onClick={() => handleDeleteChat(chat.id)}
                >
                  <Icon name="trash-2" size="md" aria-hidden />
                  Удалить
                </MenuItem>
              </MenuContent>
            </Menu>
          </>
        }
      />
    );
  };

  return (
    <>
      <Sidebar
        shell
        ariaLabel={activeFolder ? "Панель папки" : "Чаты без папки"}
        className={className}
        head={
          <SidebarHead>
            <Popover.Root
              open={folderPickerOpen}
              onOpenChange={handleFolderPickerOpenChange}
            >
              <Popover.Trigger
                render={
                  <SidebarFolderButton
                    expanded={folderPickerOpen}
                    tile={
                      activeFolder ? (
                        <Tile
                          size="sm"
                          tone={activeFolder.tone ?? "accent"}
                          aria-hidden="true"
                        >
                          {activeFolder.initials ??
                            activeFolder.name.slice(0, 1).toUpperCase()}
                        </Tile>
                      ) : (
                        <SidebarLooseBadge />
                      )
                    }
                    title={activeFolder ? activeFolder.name : "Без папки"}
                  />
                }
              />
              <Popover.Portal>
                <Popover.Positioner
                  side="bottom"
                  align="start"
                  sideOffset={4}
                  className="z-50"
                >
                  <Popover.Popup className="outline-none">
                    <FolderPicker
                      query={folderQuery}
                      onQueryChange={setFolderQuery}
                      groups={pickerGroups}
                      footerAction={{
                        label: "Новая папка",
                        onClick: handleCreateFolder,
                      }}
                    />
                  </Popover.Popup>
                </Popover.Positioner>
              </Popover.Portal>
            </Popover.Root>
            {activeFolder ? (
              <>
                <IconButton
                  label="Настройки папки"
                  onClick={() => onFolderSettingsOpenChange(true)}
                >
                  <Icon name="sliders-horizontal" size="md" />
                </IconButton>
                <IconButton
                  label="Поиск"
                  onClick={() =>
                    openPalette({
                      folderId: activeFolder.id,
                      label: activeFolder.name,
                      badge:
                        activeFolder.initials ??
                        activeFolder.name.slice(0, 1).toUpperCase(),
                    })
                  }
                >
                  <Icon name="search" size="md" />
                </IconButton>
              </>
            ) : (
              <IconButton
                label="Новый чат"
                onClick={() => handleCreateChat(null)}
              >
                <Icon name="plus" size="md" />
              </IconButton>
            )}
          </SidebarHead>
        }
        banner={
          workingChat ? (
            <SidebarBanner
              icon={<StatusIndicator status="working" decorative />}
              text={`Аналитик работает в «${workingChat.title}»`}
              onClick={() => router.push(routes.chat(workingChat.id))}
            />
          ) : undefined
        }
        zones={
          activeFolder ? (
            <SidebarZones aria-label="Зоны папки">
              <SidebarZoneTab
                icon="agents"
                label="Агенты"
                active={folderZone === "agents"}
                onClick={() => setFolderZone("agents")}
              />
              <SidebarZoneTab
                icon="chat"
                label="Чаты"
                active={folderZone === "chats"}
                onClick={() => setFolderZone("chats")}
              />
              <SidebarZoneTab
                icon="document"
                label="Документы"
                active={folderZone === "documents"}
                onClick={() => setFolderZone("documents")}
              />
            </SidebarZones>
          ) : undefined
        }
      >
        {activeFolder ? (
          <>
            <SidebarDivider />
            <SidebarPaneHead>
              <span>
                {folderZone === "chats"
                  ? "Чаты"
                  : folderZone === "documents"
                    ? "Документы"
                    : "Агенты"}
              </span>
              {folderZone === "chats" ? (
                <IconButton
                  size="sm"
                  label="Новый чат"
                  onClick={() => handleCreateChat(activeFolder.id)}
                >
                  <Icon name="plus" size="md" />
                </IconButton>
              ) : folderZone === "documents" ? (
                <IconButton
                  size="sm"
                  label="Новый документ"
                  onClick={() => handleCreateDocument(activeFolder.id)}
                >
                  <Icon name="plus" size="md" />
                </IconButton>
              ) : (
                <IconButton
                  size="sm"
                  label="Новый агент"
                  onClick={() => {
                    openCreateAgentDialog(activeFolder.id);
                    router.push(routes.agent({ folder: activeFolder.id }));
                  }}
                >
                  <Icon name="plus" size="md" />
                </IconButton>
              )}
            </SidebarPaneHead>

            <SidebarList>
              {folderZone === "chats" ? (
                <>
                  {pinnedChats.length > 0 ? (
                    <>
                      <SidebarGroup>Закреплённые</SidebarGroup>
                      {pinnedChats.map(renderChatRow)}
                    </>
                  ) : null}
                  {unpinnedChats.length > 0 ? (
                    <>
                      <SidebarGroup>Сегодня</SidebarGroup>
                      {visibleUnpinnedChats.map(renderChatRow)}
                      {hiddenChatsCount > 0 ? (
                        <SidebarMore onClick={() => setShowAllChats(true)}>
                          {`Ещё ${hiddenChatsCount}`}
                        </SidebarMore>
                      ) : null}
                    </>
                  ) : null}
                  {scopedChats.length === 0 ? (
                    <SidebarEmpty>Чатов пока нет</SidebarEmpty>
                  ) : null}
                </>
              ) : null}

              {folderZone === "documents" ? (
                folderDocs.length > 0 ? (
                  folderDocs.map((doc) => (
                    <ListRow
                      key={doc.id}
                      active={activeItemId === doc.id}
                      leading={
                        <Icon name="document" size="md" className="shrink-0" />
                      }
                      title={doc.title}
                      onClick={() => router.push(routes.document(doc.id))}
                    />
                  ))
                ) : (
                  <SidebarEmpty>Документов пока нет</SidebarEmpty>
                )
              ) : null}

              {folderZone === "agents" ? (
                folderAgents.length > 0 ? (
                  folderAgents.map((agent) => (
                    <ListRow
                      key={agent.id}
                      active={activeItemId === agent.id}
                      leading={<AgentGlyph icon={agent.icon} size="sm" />}
                      title={agent.name}
                      subtitle={
                        agent.scope.kind === "global" ? "Общий" : undefined
                      }
                      onClick={() => {
                        selectAgent(agent.id);
                        router.push(
                          routes.agent({
                            folder: activeFolder.id,
                            agent: agent.id,
                          })
                        );
                      }}
                      actions={
                        <Menu>
                          <MenuTrigger
                            render={
                              <IconButton
                                size="sm"
                                label="Действия"
                                tooltip={false}
                              >
                                <Icon name="ellipsis" size="md" />
                              </IconButton>
                            }
                          />
                          <MenuContent align="end">
                            <MenuItem
                              onClick={() => {
                                selectAgent(agent.id);
                                router.push(
                                  routes.agent({
                                    folder: activeFolder.id,
                                    agent: agent.id,
                                  })
                                );
                              }}
                            >
                              <Icon
                                name="sliders-horizontal"
                                size="md"
                                aria-hidden
                              />
                              Настроить
                            </MenuItem>
                          </MenuContent>
                        </Menu>
                      }
                    />
                  ))
                ) : (
                  <SidebarEmpty>Агентов в папке пока нет</SidebarEmpty>
                )
              ) : null}
            </SidebarList>
          </>
        ) : (
          <SidebarList>
            {pinnedChats.length > 0 ? (
              <>
                <SidebarGroup>Закреплённые</SidebarGroup>
                {pinnedChats.map(renderChatRow)}
              </>
            ) : null}
            {unpinnedChats.length > 0 ? (
              <>
                <SidebarGroup>Сегодня</SidebarGroup>
                {unpinnedChats.map(renderChatRow)}
              </>
            ) : null}
            {scopedChats.length === 0 ? (
              <SidebarEmpty>Чатов пока нет</SidebarEmpty>
            ) : null}
          </SidebarList>
        )}
      </Sidebar>

      <FolderSettingsDialog
        open={folderSettingsOpen}
        onOpenChange={onFolderSettingsOpenChange}
        folder={activeFolder}
        settings={folderSettings ?? null}
        knowledgeBases={knowledgeBases}
        agents={agents}
        onRenameFolder={handleRenameFolder}
        onToggleKnowledgeBase={(folderId, kbId) =>
          updateSettingsCache(folderId, (list) => {
            const current = list.find((item) => item.folderId === folderId);
            return current?.kbIds.includes(kbId)
              ? detachKnowledgeBaseFromFolderSettings(list, folderId, kbId)
              : attachKnowledgeBaseToFolderSettings(list, folderId, kbId);
          })
        }
        onSelectOrchestrator={(folderId, agentId) =>
          updateSettingsCache(folderId, (list) =>
            updateFolderSettings(list, folderId, { agentId })
          )
        }
        onToggleAutocomplete={(folderId, enabled) =>
          updateSettingsCache(folderId, (list) =>
            updateFolderSettings(list, folderId, {
              autocompleteEnabled: enabled,
            })
          )
        }
        onDeleteFolder={handleDeleteFolder}
      />
    </>
  );
}
