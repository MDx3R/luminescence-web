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
  allocatePendingChatId,
  chatKeys,
  chatsListQueryOptions,
  createChatRemote,
  deleteChatRemote,
  removeChatFromList,
  renameChatInList,
  replaceChatIdInList,
  restoreChatRemote,
  updateChatRemote,
  upsertChatSummary,
  usePendingChatStore,
  type ChatSummary,
  type ChatThread,
} from "@/entities/chat";
import {
  allocatePendingDocumentId,
  createDocumentRemote,
  deleteDocumentRemote,
  documentKeys,
  documentsListQueryOptions,
  restoreDocumentRemote,
  updateDocumentRemote,
  usePendingDocumentStore,
  type DocumentRecord,
  type DocumentSummary,
} from "@/entities/document";
import {
  addChatToFolder,
  addDocumentToFolder,
  addSourceToFolderRemote,
  countWaitingChats,
  createFolder,
  createFolderChatRemote,
  createFolderRemote,
  deleteChatFromTree,
  deleteDocumentFromTree,
  deleteFolder,
  deleteFolderChatRemote,
  deleteFolderRemote,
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
  removeSourceFromFolderRemote,
  renameChatInTree,
  renameDocumentInTree,
  renameFolder,
  replaceChatIdInTree,
  replaceDocumentIdInTree,
  replaceFolderIdInTree,
  restoreFolderChatRemote,
  restoreFolderRemote,
  toggleFolderPin,
  toggleSourceInFolderSettings,
  updateFolderChatRemote,
  updateFolderRemote,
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
import { isApiEnabled, isUuid } from "@/shared/api/config";
import { routes } from "@/shared/config/routes";
import { getNow } from "@/shared/lib/clock";
import { useIsMobile } from "@/shared/lib/use-is-mobile";
import { cn } from "@/shared/lib/utils";
import { useToastStore } from "@/shared/model/toast";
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
import { StatusIndicator } from "@/shared/ui/status-indicator";
import { Tile } from "@/shared/ui/tile";

import { FolderSettingsDialog } from "./folder-settings-dialog";
import { MobileNavDrawer } from "./mobile-nav-drawer";
import {
  Sidebar,
  SidebarDivider,
  SidebarEmpty,
  SidebarFolderButton,
  SidebarGroup,
  SidebarHead,
  SidebarList,
  SidebarLooseBadge,
  SidebarMore,
  SidebarPaneHead,
  SidebarTitle,
  SidebarZones,
  SidebarZoneTab,
} from "./sidebar";

export type SidebarSection = "folders" | "sources" | "agents";
export type FolderZone = "agents" | "chats" | "documents";
export type SourcesZone = "kbs" | "tags" | "all";

export interface WorkspaceSidebarProps {
  section: SidebarSection;
  activeFolderId: string | null;
  activeItemId?: string | null;
  defaultFolderZone?: FolderZone;
  folderSettingsOpen: boolean;
  onSelectFolder: (folderId: string | null) => void;
  onFolderSettingsOpenChange: (open: boolean) => void;
  onCloseMobileDrawer?: () => void;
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
  onCloseMobileDrawer,
  className,
}: WorkspaceSidebarProps) {
  const router = useRouter();
  const isMobile = useIsMobile();
  const queryClient = useQueryClient();
  const removeWithUndo = useRemoveWithUndo();
  const showToast = useToastStore((state) => state.showToast);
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
  const setUploadModalOpen = useManageSourcesStore(
    (state) => state.setUploadModalOpen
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
  const [sourcesZone] = useState<SourcesZone>("all");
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
    const folderName = `Новая папка ${count}`;
    const defaultAgentId = agents[0]?.id ?? "sv";
    const tempId = `folder-pending-${Date.now()}`;

    const { tree: nextTree, created } = createFolder(tree, {
      id: isApiEnabled() ? tempId : undefined,
      name: folderName,
      tone: "accent",
      now: getNow(),
    });
    updateTreeCache(nextTree);
    const defaultSettings: FolderSettings = {
      folderId: created.id,
      kbIds: [],
      sourceIds: [],
      agentId: defaultAgentId,
      autocompleteEnabled: true,
    };
    queryClient.setQueryData<FolderSettings[]>(
      folderKeys.settingsList(),
      (prev) => [...(prev ?? allFolderSettings), defaultSettings]
    );
    queryClient.setQueryData(folderKeys.settings(created.id), defaultSettings);
    handleFolderPickerOpenChange(false);
    onSelectFolder(created.id);

    if (isApiEnabled()) {
      void createFolderRemote({
        name: folderName,
        tone: "accent",
      })
        .then(({ folder_id: serverId }) => {
          queryClient.setQueryData<FolderTree>(folderKeys.tree(), (current) =>
            current
              ? replaceFolderIdInTree(current, created.id, serverId)
              : current
          );
          const migratedSettings: FolderSettings = {
            ...defaultSettings,
            folderId: serverId,
          };
          queryClient.setQueryData<FolderSettings[]>(
            folderKeys.settingsList(),
            (prev) =>
              prev
                ? prev.map((item) =>
                    item.folderId === created.id ? migratedSettings : item
                  )
                : [migratedSettings]
          );
          queryClient.setQueryData(
            folderKeys.settings(serverId),
            migratedSettings
          );
          onSelectFolder(serverId);
        })
        .catch((error: unknown) => {
          showToast(
            error instanceof Error ? error.message : "Не удалось создать папку"
          );
        });
    }
  };

  const handleRenameFolder = (folderId: string, nextName: string) => {
    if (!tree) return;
    updateTreeCache(renameFolder(tree, folderId, nextName));
    if (isApiEnabled() && isUuid(folderId)) {
      void updateFolderRemote(folderId, { name: nextName }).catch(
        (error: unknown) => {
          showToast(
            error instanceof Error
              ? error.message
              : "Не удалось переименовать папку"
          );
        }
      );
    }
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
        if (isApiEnabled() && isUuid(folderId)) {
          void deleteFolderRemote(folderId).catch((error: unknown) => {
            updateTreeCache(result.undoTree);
            onSelectFolder(folderId);
            showToast(
              error instanceof Error
                ? error.message
                : "Не удалось удалить папку"
            );
          });
        }
      },
      rollback: () => {
        updateTreeCache(result.undoTree);
        onSelectFolder(folderId);
        if (isApiEnabled() && isUuid(folderId)) {
          void restoreFolderRemote(folderId).catch(() => {
            showToast("Не удалось восстановить папку на сервере");
          });
        }
      },
    });
  };

  const handleCreateChat = (folderId: string | null) => {
    const nowIso = getNow();
    const agentId = folderSettings?.agentId ?? agents[0]?.id ?? "sv";

    const hydrateAndOpenChat = (id: string) => {
      const newThread: ChatThread = {
        id,
        title: "Новый чат",
        folderId,
        agentId,
        modelOverride: null,
        status: "idle",
        updatedAt: nowIso,
        temporaryPermissions: [],
        messages: [],
      };
      const newChat: ChatSummary = {
        id,
        title: newThread.title,
        folderId,
        agentId,
        status: "idle",
        updatedAt: nowIso,
        messageCount: 0,
      };
      queryClient.setQueryData<ChatThread>(chatKeys.detail(id), newThread);
      queryClient.setQueryData(
        chatKeys.lists(),
        upsertChatSummary(chats, newChat)
      );
      if (folderId) {
        queryClient.setQueryData<ChatSummary[]>(
          chatKeys.byFolder(folderId),
          (prev) => upsertChatSummary(prev ?? [], newChat)
        );
      }
      if (tree) {
        updateTreeCache(
          addChatToFolder(tree, folderId, {
            kind: "chat",
            id,
            name: newThread.title,
            lastActivityAt: nowIso,
          })
        );
      }
      router.push(routes.chat(id));
    };

    if (isApiEnabled()) {
      const tempChatId = allocatePendingChatId();
      hydrateAndOpenChat(tempChatId);
      const remoteAgentId = isUuid(agentId) ? agentId : null;
      const createPromise =
        folderId && isUuid(folderId)
          ? createFolderChatRemote(folderId, {
              title: "Новый чат",
              agent_id: remoteAgentId,
            })
          : createChatRemote({
              title: "Новый чат",
              agent_id: remoteAgentId,
            });
      void createPromise
        .then(({ chat_id: serverChatId }) => {
          const existing = queryClient.getQueryData<ChatThread>(
            chatKeys.detail(tempChatId)
          );
          if (existing) {
            queryClient.setQueryData<ChatThread>(
              chatKeys.detail(serverChatId),
              { ...existing, id: serverChatId }
            );
          }
          queryClient.setQueryData<ChatSummary[]>(chatKeys.lists(), (list) =>
            list ? replaceChatIdInList(list, tempChatId, serverChatId) : list
          );
          if (folderId) {
            queryClient.setQueryData<ChatSummary[]>(
              chatKeys.byFolder(folderId),
              (list) =>
                list
                  ? replaceChatIdInList(list, tempChatId, serverChatId)
                  : list
            );
          }
          queryClient.setQueryData<FolderTree>(folderKeys.tree(), (current) =>
            current
              ? replaceChatIdInTree(current, tempChatId, serverChatId)
              : current
          );
          usePendingChatStore
            .getState()
            .resolveChatId(tempChatId, serverChatId);
          if (
            typeof window !== "undefined" &&
            window.location.pathname === routes.chat(tempChatId)
          ) {
            window.history.replaceState(null, "", routes.chat(serverChatId));
          }
        })
        .catch((error: unknown) => {
          showToast(
            error instanceof Error ? error.message : "Не удалось создать чат"
          );
        });
      return;
    }

    const id = nextUniqueId(
      "chat",
      chats.map((chat) => chat.id)
    );
    hydrateAndOpenChat(id);
  };

  const handleRenameChat = (chatId: string, nextTitle: string) => {
    const trimmed = nextTitle.trim();
    if (!trimmed) return;
    queryClient.setQueryData(
      chatKeys.lists(),
      renameChatInList(chats, chatId, trimmed)
    );
    queryClient.setQueryData<ChatThread | null>(
      chatKeys.detail(chatId),
      (prev) => (prev ? { ...prev, title: trimmed } : prev)
    );
    if (tree) {
      updateTreeCache(renameChatInTree(tree, chatId, trimmed));
    }
    if (isApiEnabled() && isUuid(chatId)) {
      const ownerFolderId =
        tree?.folders.find((folder) =>
          folder.entries.some(
            (entry) => entry.kind === "chat" && entry.id === chatId
          )
        )?.id ??
        chats.find((item) => item.id === chatId)?.folderId ??
        null;
      const req =
        ownerFolderId && isUuid(ownerFolderId)
          ? updateFolderChatRemote(ownerFolderId, chatId, { title: trimmed })
          : updateChatRemote(chatId, { title: trimmed });
      void req.catch((error: unknown) => {
        showToast(
          error instanceof Error
            ? error.message
            : "Не удалось переименовать чат"
        );
      });
    }
  };

  const handleDeleteChat = (chatId: string) => {
    const previous = chats;
    const previousDetail = queryClient.getQueryData<ChatThread | null>(
      chatKeys.detail(chatId)
    );
    const previousTree = tree;
    const next = removeChatFromList(chats, chatId);
    const ownerFolderId =
      previousTree?.folders.find((folder) =>
        folder.entries.some(
          (entry) => entry.kind === "chat" && entry.id === chatId
        )
      )?.id ??
      previousDetail?.folderId ??
      previous.find((item) => item.id === chatId)?.folderId ??
      null;

    removeWithUndo({
      label: "Чат удалён",
      apply: () => {
        queryClient.setQueryData(chatKeys.lists(), next);
        queryClient.setQueryData<ChatThread | null>(
          chatKeys.detail(chatId),
          null
        );
        if (previousTree) {
          updateTreeCache(deleteChatFromTree(previousTree, chatId));
        }
        if (isApiEnabled() && isUuid(chatId)) {
          const deletePromise =
            ownerFolderId && isUuid(ownerFolderId)
              ? deleteFolderChatRemote(ownerFolderId, chatId)
              : deleteChatRemote(chatId);
          void deletePromise.catch((error: unknown) => {
            queryClient.setQueryData(chatKeys.lists(), previous);
            if (previousDetail !== undefined) {
              queryClient.setQueryData(chatKeys.detail(chatId), previousDetail);
            }
            if (previousTree) {
              updateTreeCache(previousTree);
            }
            showToast(
              error instanceof Error ? error.message : "Не удалось удалить чат"
            );
          });
        }
      },
      rollback: () => {
        queryClient.setQueryData(chatKeys.lists(), previous);
        if (previousDetail !== undefined) {
          queryClient.setQueryData(chatKeys.detail(chatId), previousDetail);
        }
        if (previousTree) {
          updateTreeCache(previousTree);
        }
        if (isApiEnabled() && isUuid(chatId)) {
          const restorePromise =
            ownerFolderId && isUuid(ownerFolderId)
              ? restoreFolderChatRemote(ownerFolderId, chatId)
              : restoreChatRemote(chatId);
          void restorePromise.catch(() => {
            showToast("Не удалось восстановить чат на сервере");
          });
        }
      },
    });
  };

  const handleCreateDocument = (folderId: string) => {
    const nowIso = getNow();
    const title = "Новый документ";
    const path = `${title}.md`;
    const markdown = `# ${title}\n\nНачните писать здесь…`;

    const hydrateAndOpenDoc = (id: string) => {
      const newRecord: DocumentRecord = {
        id,
        folderId,
        chatId: scopedChats[0]?.id ?? "chat-edits",
        title,
        path,
        updatedAt: nowIso,
        markdown,
        tiptap: {
          type: "doc",
          content: [
            {
              type: "heading",
              attrs: { level: 1 },
              content: [{ type: "text", text: title }],
            },
          ],
        },
        citations: [],
        comments: [],
        edits: [],
      };
      const newDoc: DocumentSummary = {
        id,
        folderId,
        title,
        path,
        updatedAt: nowIso,
        pendingEditsCount: 0,
        unreadCommentsCount: 0,
      };
      queryClient.setQueryData<DocumentRecord>(
        documentKeys.detail(id),
        newRecord
      );
      queryClient.setQueryData<DocumentSummary[]>(documentKeys.lists(), [
        newDoc,
        ...documents,
      ]);
      queryClient.setQueryData<DocumentSummary[]>(
        documentKeys.byFolder(folderId),
        (prev) => (prev ? [newDoc, ...prev] : [newDoc])
      );
      if (tree) {
        updateTreeCache(
          addDocumentToFolder(tree, folderId, {
            kind: "document",
            id,
            name: title,
            updatedAt: nowIso,
          })
        );
      }
      router.push(routes.document(id));
    };

    if (isApiEnabled() && isUuid(folderId)) {
      const tempDocId = allocatePendingDocumentId();
      hydrateAndOpenDoc(tempDocId);
      void createDocumentRemote(folderId, { title, path, markdown })
        .then(({ document_id: serverDocId }) => {
          const existing = queryClient.getQueryData<DocumentRecord>(
            documentKeys.detail(tempDocId)
          );
          if (existing) {
            queryClient.setQueryData<DocumentRecord>(
              documentKeys.detail(serverDocId),
              { ...existing, id: serverDocId }
            );
          }
          queryClient.setQueryData<DocumentSummary[]>(
            documentKeys.lists(),
            (list) =>
              list
                ? list.map((doc) =>
                    doc.id === tempDocId ? { ...doc, id: serverDocId } : doc
                  )
                : list
          );
          queryClient.setQueryData<DocumentSummary[]>(
            documentKeys.byFolder(folderId),
            (list) =>
              list
                ? list.map((doc) =>
                    doc.id === tempDocId ? { ...doc, id: serverDocId } : doc
                  )
                : list
          );
          queryClient.setQueryData<FolderTree>(folderKeys.tree(), (current) =>
            current
              ? replaceDocumentIdInTree(current, tempDocId, serverDocId)
              : current
          );
          usePendingDocumentStore
            .getState()
            .resolveDocumentId(tempDocId, serverDocId);
          if (
            typeof window !== "undefined" &&
            window.location.pathname === routes.document(tempDocId)
          ) {
            window.history.replaceState(null, "", routes.document(serverDocId));
          }
        })
        .catch((error: unknown) => {
          showToast(
            error instanceof Error
              ? error.message
              : "Не удалось создать документ"
          );
        });
      return;
    }

    const id = nextUniqueId(
      "doc",
      documents.map((doc) => doc.id)
    );
    hydrateAndOpenDoc(id);
  };

  const handleRenameDocument = (docId: string, nextTitle: string) => {
    const trimmed = nextTitle.trim();
    if (!trimmed) return;
    const ownerFolderId =
      documents.find((doc) => doc.id === docId)?.folderId ?? activeFolderId;
    queryClient.setQueryData<DocumentSummary[]>(documentKeys.lists(), (list) =>
      list
        ? list.map((doc) =>
            doc.id === docId
              ? { ...doc, title: trimmed, path: `${trimmed}.md` }
              : doc
          )
        : list
    );
    queryClient.setQueryData<DocumentRecord | null>(
      documentKeys.detail(docId),
      (prev) =>
        prev ? { ...prev, title: trimmed, path: `${trimmed}.md` } : prev
    );
    if (tree) {
      updateTreeCache(renameDocumentInTree(tree, docId, trimmed));
    }
    if (
      isApiEnabled() &&
      ownerFolderId &&
      isUuid(ownerFolderId) &&
      isUuid(docId)
    ) {
      void updateDocumentRemote(ownerFolderId, docId, {
        title: trimmed,
        path: `${trimmed}.md`,
      }).catch(() => {
        showToast("Не удалось переименовать документ на сервере");
      });
    }
  };

  const handleDeleteDocument = (docId: string) => {
    const previousDocs = documents;
    const previousDetail = queryClient.getQueryData<DocumentRecord | null>(
      documentKeys.detail(docId)
    );
    const previousTree = tree;
    const ownerFolderId =
      previousDocs.find((doc) => doc.id === docId)?.folderId ??
      previousDetail?.folderId ??
      activeFolderId;

    removeWithUndo({
      label: "Документ удалён",
      apply: () => {
        queryClient.setQueryData<DocumentSummary[]>(
          documentKeys.lists(),
          previousDocs.filter((doc) => doc.id !== docId)
        );
        queryClient.setQueryData<DocumentRecord | null>(
          documentKeys.detail(docId),
          null
        );
        if (previousTree) {
          updateTreeCache(deleteDocumentFromTree(previousTree, docId));
        }
        if (
          isApiEnabled() &&
          ownerFolderId &&
          isUuid(ownerFolderId) &&
          isUuid(docId)
        ) {
          void deleteDocumentRemote(ownerFolderId, docId).catch(() => {
            queryClient.setQueryData<DocumentSummary[]>(
              documentKeys.lists(),
              previousDocs
            );
            if (previousDetail !== undefined) {
              queryClient.setQueryData(
                documentKeys.detail(docId),
                previousDetail
              );
            }
            if (previousTree) {
              updateTreeCache(previousTree);
            }
            showToast("Не удалось удалить документ на сервере");
          });
        }
      },
      rollback: () => {
        queryClient.setQueryData<DocumentSummary[]>(
          documentKeys.lists(),
          previousDocs
        );
        if (previousDetail !== undefined) {
          queryClient.setQueryData(documentKeys.detail(docId), previousDetail);
        }
        if (previousTree) {
          updateTreeCache(previousTree);
        }
        if (
          isApiEnabled() &&
          ownerFolderId &&
          isUuid(ownerFolderId) &&
          isUuid(docId)
        ) {
          void restoreDocumentRemote(ownerFolderId, docId).catch(() => {
            showToast("Не удалось восстановить документ на сервере");
          });
        }
      },
    });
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

  if (isMobile) {
    return (
      <MobileNavDrawer
        activeItemId={activeItemId ?? undefined}
        folders={tree?.folders ?? []}
        activeFolder={activeFolder}
        folderSettings={folderSettings ?? null}
        chats={chats}
        documents={documents}
        agents={agents}
        folderAgents={folderAgentsList}
        sources={sources}
        folderSettingsOpen={folderSettingsOpen}
        onFolderSettingsOpenChange={onFolderSettingsOpenChange}
        onClose={() => onCloseMobileDrawer?.()}
        onGoHome={() => router.push(routes.home)}
        onOpenSearch={() => openPalette(null)}
        onCreateFolder={handleCreateFolder}
        onSelectFolder={onSelectFolder}
        onOpenFolderPage={(folderId) => router.push(routes.folder(folderId))}
        onOpenChat={(chatId) => router.push(routes.chat(chatId))}
        onCreateChat={handleCreateChat}
        onOpenDocument={(docId) => router.push(routes.document(docId))}
        onCreateDocument={handleCreateDocument}
        onOpenAgent={(agentId, folderId) => {
          selectAgent(agentId);
          router.push(
            folderId
              ? routes.agent({ folder: folderId, agent: agentId })
              : routes.agent({ agent: agentId })
          );
        }}
        onCreateAgent={() => {
          openCreateAgentDialog(null);
          router.push(routes.agents);
        }}
        onOpenSource={(sourceId) => router.push(routes.source(sourceId))}
        onOpenUploadSource={() => {
          setUploadModalOpen(true);
          router.push(routes.source(sources[0]?.id ?? "s1"));
        }}
        onRenameFolder={handleRenameFolder}
        onToggleSource={(folderId, sourceId) => {
          const hadSource =
            folderSettings?.sourceIds.includes(sourceId) ?? false;
          updateSettingsCache(folderId, (list) =>
            toggleSourceInFolderSettings(list, folderId, sourceId)
          );
          if (isApiEnabled() && isUuid(folderId) && isUuid(sourceId)) {
            const req = hadSource
              ? removeSourceFromFolderRemote(folderId, sourceId)
              : addSourceToFolderRemote(folderId, sourceId);
            void req.catch((error: unknown) => {
              showToast(
                error instanceof Error
                  ? error.message
                  : "Не удалось обновить источники папки"
              );
            });
          }
        }}
        onSelectOrchestrator={(folderId, agentId) => {
          updateSettingsCache(folderId, (list) =>
            updateFolderSettings(list, folderId, { agentId })
          );
          if (isApiEnabled() && isUuid(folderId) && isUuid(agentId)) {
            void updateFolderRemote(folderId, { agent_id: agentId }).catch(
              (error: unknown) => {
                showToast(
                  error instanceof Error
                    ? error.message
                    : "Не удалось сменить агента папки"
                );
              }
            );
          }
        }}
        onToggleAutocomplete={(folderId, enabled) => {
          updateSettingsCache(folderId, (list) =>
            updateFolderSettings(list, folderId, {
              autocompleteEnabled: enabled,
            })
          );
          if (isApiEnabled() && isUuid(folderId)) {
            void updateFolderRemote(folderId, {
              autocomplete_enabled: enabled,
            }).catch(() => {
              showToast("Не удалось обновить автодополнение на сервере");
            });
          }
        }}
        onDeleteFolder={handleDeleteFolder}
        className={className}
      />
    );
  }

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
    const filteredAgents = agents.filter((agent) => !agent.hiddenInMyAgents);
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
                ? group.items.map((agent) => (
                    <ListRow
                      key={agent.id}
                      active={resolvedActiveAgentId === agent.id}
                      leading={<AgentGlyph icon={agent.icon} size="sm" />}
                      title={agent.name}
                      onClick={() => {
                        selectAgent(agent.id);
                        router.push(routes.agent({ agent: agent.id }));
                      }}
                    />
                  ))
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
                if (isApiEnabled() && isUuid(folder.id)) {
                  void updateFolderRemote(folder.id, { pinned: false }).catch(
                    () => undefined
                  );
                }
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
          if (isApiEnabled() && isUuid(folder.id)) {
            void updateFolderRemote(folder.id, { pinned: true }).catch(
              () => undefined
            );
          }
        },
        onSelect: () => {
          onSelectFolder(folder.id);
          handleFolderPickerOpenChange(false);
        },
      })),
    },
  ];

  function groupChatsByDateBucket<T extends { updatedAt: string }>(
    items: readonly T[]
  ): Array<{ label: string; items: T[] }> {
    const todayKey = getNow().slice(0, 10);
    const [y = 2026, m = 1, d = 1] = todayKey.split("-").map(Number);
    const prevDate = new Date(Date.UTC(y, m - 1, d - 1));
    const yesterdayKey = prevDate.toISOString().slice(0, 10);

    const today: T[] = [];
    const yesterday: T[] = [];
    const earlier: T[] = [];

    for (const item of items) {
      const day = item.updatedAt.slice(0, 10);
      if (day === todayKey) {
        today.push(item);
      } else if (day === yesterdayKey) {
        yesterday.push(item);
      } else {
        earlier.push(item);
      }
    }

    return [
      { label: "Сегодня", items: today },
      { label: "Вчера", items: yesterday },
      { label: "Ранее", items: earlier },
    ].filter((group) => group.items.length > 0);
  }

  const scopedChats = chats
    .filter(
      (chat) =>
        chat.id !== "chat-ask-review" &&
        chat.id !== "chat-confirm-web" &&
        chat.id !== "chat-gost-arxiv" &&
        chat.id !== "chat-edits" &&
        chat.id !== "chat-gost-error" &&
        (activeFolder
          ? chat.folderId === activeFolder.id
          : chat.folderId === null)
    )
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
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
  const visibleUnpinnedChats = showAllChats
    ? unpinnedChats
    : unpinnedChats.slice(0, 5);
  const hiddenChatsCount = Math.max(
    0,
    unpinnedChats.length - visibleUnpinnedChats.length
  );
  const visibleUnpinnedGroups = groupChatsByDateBucket(visibleUnpinnedChats);
  const allUnpinnedGroups = groupChatsByDateBucket(unpinnedChats);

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
        leading={<Icon name="chat" size="md" className="shrink-0" />}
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
                <FolderSettingsDialog
                  open={folderSettingsOpen}
                  onOpenChange={onFolderSettingsOpenChange}
                  align="start"
                  sideOffset={6}
                  trigger={
                    <IconButton
                      active={folderSettingsOpen}
                      aria-expanded={folderSettingsOpen}
                      label="Настройки папки"
                    >
                      <Icon name="sliders-horizontal" size="md" />
                    </IconButton>
                  }
                  folder={activeFolder}
                  settings={folderSettings ?? null}
                  sources={sources}
                  agents={agents}
                  onRenameFolder={handleRenameFolder}
                  onToggleSource={(folderId, sourceId) => {
                    const hadSource =
                      folderSettings?.sourceIds.includes(sourceId) ?? false;
                    updateSettingsCache(folderId, (list) =>
                      toggleSourceInFolderSettings(list, folderId, sourceId)
                    );
                    if (
                      isApiEnabled() &&
                      isUuid(folderId) &&
                      isUuid(sourceId)
                    ) {
                      const req = hadSource
                        ? removeSourceFromFolderRemote(folderId, sourceId)
                        : addSourceToFolderRemote(folderId, sourceId);
                      void req.catch((error: unknown) => {
                        showToast(
                          error instanceof Error
                            ? error.message
                            : "Не удалось обновить источники папки"
                        );
                      });
                    }
                  }}
                  onSelectOrchestrator={(folderId, agentId) => {
                    updateSettingsCache(folderId, (list) =>
                      updateFolderSettings(list, folderId, { agentId })
                    );
                    if (isApiEnabled() && isUuid(folderId) && isUuid(agentId)) {
                      void updateFolderRemote(folderId, {
                        agent_id: agentId,
                      }).catch((error: unknown) => {
                        showToast(
                          error instanceof Error
                            ? error.message
                            : "Не удалось сменить агента папки"
                        );
                      });
                    }
                  }}
                  onToggleAutocomplete={(folderId, enabled) => {
                    updateSettingsCache(folderId, (list) =>
                      updateFolderSettings(list, folderId, {
                        autocompleteEnabled: enabled,
                      })
                    );
                    if (isApiEnabled() && isUuid(folderId)) {
                      void updateFolderRemote(folderId, {
                        autocomplete_enabled: enabled,
                      }).catch(() => {
                        showToast(
                          "Не удалось обновить автодополнение на сервере"
                        );
                      });
                    }
                  }}
                  onDeleteFolder={handleDeleteFolder}
                />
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
                  {visibleUnpinnedGroups.map((group) => (
                    <Fragment key={group.label}>
                      <SidebarGroup>{group.label}</SidebarGroup>
                      {group.items.map(renderChatRow)}
                    </Fragment>
                  ))}
                  {hiddenChatsCount > 0 ? (
                    <SidebarMore onClick={() => setShowAllChats(true)}>
                      {`Ещё ${hiddenChatsCount}`}
                    </SidebarMore>
                  ) : null}
                  {scopedChats.length === 0 ? (
                    <SidebarEmpty>Чатов пока нет</SidebarEmpty>
                  ) : null}
                </>
              ) : null}

              {folderZone === "documents" ? (
                folderDocs.length > 0 ? (
                  folderDocs.map((doc) => {
                    const isRenaming =
                      renameTarget?.kind === "document" &&
                      renameTarget.id === doc.id;
                    if (isRenaming) {
                      return (
                        <div
                          key={doc.id}
                          className="flex h-[var(--row-h)] items-center gap-[var(--space-2)] px-[var(--space-2)]"
                        >
                          <Icon
                            name="document"
                            size="md"
                            className="shrink-0 text-subtle"
                          />
                          <RenameField
                            value={renameDraft}
                            ariaLabel="Название документа"
                            onChange={setRenameDraft}
                            onCancel={cancelRename}
                            onCommit={() =>
                              commitRename((target, nextName) => {
                                if (target.kind === "document") {
                                  handleRenameDocument(target.id, nextName);
                                }
                              })
                            }
                          />
                        </div>
                      );
                    }
                    return (
                      <ListRow
                        key={doc.id}
                        active={activeItemId === doc.id}
                        leading={
                          <Icon
                            name="document"
                            size="md"
                            className="shrink-0"
                          />
                        }
                        title={doc.title}
                        onClick={() => router.push(routes.document(doc.id))}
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
                                    kind: "document",
                                    id: doc.id,
                                    initialName: doc.title,
                                  })
                                }
                              >
                                <Icon name="pencil" size="md" aria-hidden />
                                Переименовать
                              </MenuItem>
                              <MenuSeparator />
                              <MenuItem
                                className="text-danger"
                                onClick={() => handleDeleteDocument(doc.id)}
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
            {allUnpinnedGroups.map((group) => (
              <Fragment key={group.label}>
                <SidebarGroup>{group.label}</SidebarGroup>
                {group.items.map(renderChatRow)}
              </Fragment>
            ))}
            {scopedChats.length === 0 ? (
              <SidebarEmpty>Чатов пока нет</SidebarEmpty>
            ) : null}
          </SidebarList>
        )}
      </Sidebar>
    </>
  );
}
