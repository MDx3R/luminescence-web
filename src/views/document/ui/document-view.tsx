"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { folderAgentsQueryOptions } from "@/entities/agent";
import {
  allocatePendingChatId,
  chatDetailQueryOptions,
  chatKeys,
  chatsListQueryOptions,
  type ChatSummary,
  type ChatThread,
  replaceChatIdInList,
  toChatSummary,
  upsertChatSummary,
  usePendingChatStore,
} from "@/entities/chat";
import {
  type DocumentEditSuggestion,
  documentDetailQueryOptions,
  type FileReviewEntry,
  usePendingDocumentStore,
} from "@/entities/document";
import {
  addChatToFolder,
  addSourceToFolderRemote,
  countFolderDocuments,
  createFolderChatRemote,
  findFolder,
  folderKeys,
  type FolderEntry,
  type FolderNode,
  type FolderSettings,
  folderSettingsListQueryOptions,
  folderSettingsQueryOptions,
  type FolderTree,
  folderTreeQueryOptions,
  removeSourceFromFolderRemote,
  replaceChatIdInTree,
  toggleSourceInFolderSettings,
  updateFolderRemote,
  updateFolderSettings,
} from "@/entities/folder";
import {
  knowledgeBasesQueryOptions,
  sourcesQueryOptions,
} from "@/entities/source";
import { isApiEnabled, isUuid } from "@/shared/api/config";
import { routes } from "@/shared/config/routes";
import { getNow } from "@/shared/lib/clock";
import { cn } from "@/shared/lib/utils";
import { useToastStore } from "@/shared/model/toast";
import { RemovedScreen } from "@/shared/ui/removed-screen";
import {
  DocumentWorkspace,
  useDocumentWorkspaceStore,
} from "@/widgets/document-workspace";
import {
  useWorkspaceShellStore,
  useWorkspaceSidebarState,
} from "@/widgets/workspace-shell";

export interface DocumentViewProps {
  documentId: string;
  /** Начальная видимость правой панели (например, из параметров URL). */
  initialPanelOpen?: boolean;
  /** Необязательный список файлов папки для многофайлового ревью правок. */
  reviewFiles?: readonly FileReviewEntry[];
  className?: string;
}

/** Четыре инлайн-правки в Главе 1 из артборда `Edits.dc.html@37f6649`. */
const CHAPTER_1_ARTBOARD_EDITS: readonly DocumentEditSuggestion[] = [
  {
    id: "c1",
    deleted: "хорошо справляются с генерацией текста",
    inserted: "уверенно пишут связный текст",
    agentName: "Научный руководитель",
    agentInitial: "Н",
    agentTone: "accent",
    status: "pending",
  },
  {
    id: "c2",
    deleted: "извлекает релевантные фрагменты",
    inserted: "находит подходящие фрагменты",
    agentName: "Научный руководитель",
    agentInitial: "Н",
    agentTone: "accent",
    status: "pending",
  },
  {
    id: "c3",
    deleted: "отвечающий по материалам дисциплины",
    inserted: "который отвечает только по материалам дисциплины",
    agentName: "Научный руководитель",
    agentInitial: "Н",
    agentTone: "accent",
    status: "pending",
  },
  {
    id: "c4",
    deleted: "на страницу",
    inserted: "и номер страницы",
    agentName: "Научный руководитель",
    agentInitial: "Н",
    agentTone: "accent",
    status: "pending",
  },
];

let panelChatSeq = 0;

function entriesContainDocument(
  entries: readonly FolderEntry[],
  documentId: string
): boolean {
  for (const entry of entries) {
    if (entry.kind === "document" && entry.id === documentId) {
      return true;
    }
    if (
      entry.kind === "folder" &&
      entriesContainDocument(entry.entries, documentId)
    ) {
      return true;
    }
  }
  return false;
}

function resolveDocumentFolder(
  tree: FolderTree,
  rawFolderId: string,
  documentId: string
): FolderNode | undefined {
  const direct = findFolder(tree, rawFolderId);
  if (direct) return direct;

  const normalizedId = rawFolderId.replace(/^folder-/, "");
  const normalized = findFolder(tree, normalizedId);
  if (normalized) return normalized;

  return tree.folders.find((folder) =>
    entriesContainDocument(folder.entries, documentId)
  );
}

/**
 * Экран документа (`MvpWorkspace`): композиция `DocumentWorkspace`, связывающая
 * запросы сущностей, плоские настройки источников/агента/автодополнения папки,
 * переключение чатов папки в правой панели и диалог «Настройки папки».
 */
export function DocumentView({
  documentId,
  initialPanelOpen,
  reviewFiles,
  className,
}: DocumentViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const showToast = useToastStore((state) => state.showToast);
  const isEditsMode = searchParams.get("mode") === "edits";

  const { sidebarOpen, toggleSidebar } = useWorkspaceSidebarState();
  const setActiveFolderId = useWorkspaceShellStore(
    (state) => state.setActiveFolderId
  );
  const openFolderSettings = useWorkspaceShellStore(
    (state) => state.openFolderSettings
  );

  const setRightPanelOpen = useDocumentWorkspaceStore(
    (state) => state.setRightPanelOpen
  );

  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);

  const appliedInitKeyRef = useRef<string | null>(null);
  useEffect(() => {
    const initKey = `${documentId}:${initialPanelOpen ?? ""}`;
    if (appliedInitKeyRef.current === initKey) {
      return;
    }
    appliedInitKeyRef.current = initKey;

    if (initialPanelOpen !== undefined) {
      setRightPanelOpen(initialPanelOpen);
    }
  }, [documentId, initialPanelOpen, setRightPanelOpen]);

  const resolvedDocumentId = usePendingDocumentStore(
    (state) => state.resolvedIds[documentId]
  );
  const effectiveDocumentId = resolvedDocumentId ?? documentId;

  const { data: document, isLoading: isDocumentLoading } = useQuery(
    documentDetailQueryOptions(effectiveDocumentId)
  );
  const { data: chapter1Document } = useQuery({
    ...documentDetailQueryOptions("chapter-1"),
    enabled: isEditsMode && effectiveDocumentId === "notes",
  });
  const { data: notesDocument } = useQuery({
    ...documentDetailQueryOptions("notes"),
    enabled: isEditsMode && effectiveDocumentId === "chapter-1",
  });
  const { data: folderTree } = useQuery(folderTreeQueryOptions());
  const { data: allChats = [] } = useQuery(chatsListQueryOptions());

  const resolvedFolder =
    document && folderTree
      ? resolveDocumentFolder(folderTree, document.folderId, document.id)
      : undefined;

  const resolvedFolderId = resolvedFolder?.id ?? document?.folderId ?? "";
  const folderName = resolvedFolder?.name ?? "Папка";
  const folderDocsCount = resolvedFolder
    ? countFolderDocuments(resolvedFolder)
    : 2;

  const { data: folderSettings } = useQuery({
    ...folderSettingsQueryOptions(resolvedFolderId),
    enabled: Boolean(resolvedFolderId),
  });
  const { data: allFolderSettings = [] } = useQuery(
    folderSettingsListQueryOptions()
  );
  const { data: folderAgents = [] } = useQuery({
    ...folderAgentsQueryOptions(resolvedFolderId),
    enabled: Boolean(resolvedFolderId),
  });
  const { data: allKnowledgeBases = [] } = useQuery(
    knowledgeBasesQueryOptions()
  );
  const { data: allSources = [] } = useQuery(sourcesQueryOptions());

  const folderChats = allChats.filter(
    (item) => item.folderId === resolvedFolderId
  );

  const activeChatId = selectedChatId ?? document?.chatId ?? "";
  const { data: chat = null } = useQuery({
    ...chatDetailQueryOptions(activeChatId),
    enabled: Boolean(activeChatId),
  });

  if (isDocumentLoading && !document) {
    return (
      <div
        aria-busy="true"
        className={cn(
          "flex h-full min-h-0 flex-1 flex-col bg-surface",
          className
        )}
      />
    );
  }

  if (!document) {
    return (
      <RemovedScreen
        title="Документ удалён"
        note="Документ не найден или был удалён. Выберите другой документ в боковой панели."
      />
    );
  }

  const attachedKbs = folderSettings
    ? allKnowledgeBases.filter((kb) => folderSettings.kbIds.includes(kb.id))
    : allKnowledgeBases.filter((kb) => kb.folderIds.includes(resolvedFolderId));

  const orchestrator =
    folderAgents.find((agent) => agent.id === folderSettings?.agentId) ??
    folderAgents[0];

  const isMultiFileEditsDoc =
    isEditsMode && (document.id === "chapter-1" || document.id === "notes");
  const resolvedChapter1 =
    document.id === "chapter-1" ? document : chapter1Document;
  const resolvedNotes = document.id === "notes" ? document : notesDocument;

  const resolvedReviewFiles: readonly FileReviewEntry[] | undefined =
    reviewFiles ??
    (isMultiFileEditsDoc
      ? [
          {
            documentId: "chapter-1",
            name: "Глава 1",
            path:
              resolvedChapter1?.path ?? "Главы/Глава 1. Обзор литературы.md",
            edits: [...CHAPTER_1_ARTBOARD_EDITS],
          },
          {
            documentId: "notes",
            name: resolvedNotes?.title ?? "Заметки к теме",
            path: resolvedNotes?.path ?? "Заметки к теме.md",
            edits:
              resolvedNotes && resolvedNotes.edits.length > 0
                ? resolvedNotes.edits
                : [
                    {
                      id: "n-1",
                      deleted: "Метрики: подумать",
                      inserted:
                        "Метрики: Recall@k, groundedness, экспертная оценка 1–5",
                      agentName: "Научный руководитель",
                      agentInitial: "Н",
                      agentTone: "accent",
                      status: "pending",
                    },
                  ],
          },
        ]
      : undefined);

  const patchFolderSettingsCache = (
    updater: (list: readonly FolderSettings[]) => FolderSettings[]
  ) => {
    if (!resolvedFolderId) return;
    const baseList =
      queryClient.getQueryData<FolderSettings[]>(folderKeys.settingsList()) ??
      allFolderSettings;
    const nextList = updater(baseList);
    queryClient.setQueryData(folderKeys.settingsList(), nextList);
    const updated =
      nextList.find((item) => item.folderId === resolvedFolderId) ?? null;
    queryClient.setQueryData(folderKeys.settings(resolvedFolderId), updated);
  };

  function handleToggleSource(sourceId: string) {
    const wasAttached = Boolean(folderSettings?.sourceIds.includes(sourceId));
    patchFolderSettingsCache((list) =>
      toggleSourceInFolderSettings(list, resolvedFolderId, sourceId)
    );
    if (
      isApiEnabled() &&
      resolvedFolderId &&
      isUuid(resolvedFolderId) &&
      isUuid(sourceId)
    ) {
      const req = wasAttached
        ? removeSourceFromFolderRemote(resolvedFolderId, sourceId)
        : addSourceToFolderRemote(resolvedFolderId, sourceId);
      void req.catch(() => {
        showToast("Не удалось обновить источники папки на сервере");
      });
    }
  }

  function handleSelectOrchestrator(agentId: string) {
    patchFolderSettingsCache((list) =>
      updateFolderSettings(list, resolvedFolderId, { agentId })
    );
    const picked = folderAgents.find((a) => a.id === agentId);
    if (picked) {
      showToast(`Оркестратор папки: ${picked.name}`);
    }
    if (
      isApiEnabled() &&
      resolvedFolderId &&
      isUuid(resolvedFolderId) &&
      isUuid(agentId)
    ) {
      void updateFolderRemote(resolvedFolderId, { agent_id: agentId }).catch(
        () => {
          showToast("Не удалось сменить ассистента папки на сервере");
        }
      );
    }
  }

  function handleToggleAutocomplete(enabled: boolean) {
    patchFolderSettingsCache((list) =>
      updateFolderSettings(list, resolvedFolderId, {
        autocompleteEnabled: enabled,
      })
    );
    if (isApiEnabled() && resolvedFolderId && isUuid(resolvedFolderId)) {
      void updateFolderRemote(resolvedFolderId, {
        autocomplete_enabled: enabled,
      }).catch(() => {
        showToast("Не удалось обновить настройку автодополнения на сервере");
      });
    }
  }

  function handleCreateFolderChat() {
    panelChatSeq += 1;
    const optimisticId = `chat-panel-${panelChatSeq}`;
    const now = getNow();
    const title = `Новый чат · ${folderName}`;

    const commitChatToCache = (chatId: string) => {
      const newThread: ChatThread = {
        id: chatId,
        title,
        folderId: resolvedFolderId || null,
        agentId: orchestrator?.id ?? "sv",
        modelOverride: null,
        status: "idle",
        updatedAt: now,
        temporaryPermissions: [],
        messages: [],
      };
      const summary = toChatSummary(newThread);
      queryClient.setQueryData<ChatThread>(chatKeys.detail(chatId), newThread);
      queryClient.setQueryData<ChatSummary[]>(chatKeys.lists(), (list) =>
        upsertChatSummary(list ?? [], summary)
      );
      if (resolvedFolderId) {
        queryClient.setQueryData<ChatSummary[]>(
          chatKeys.byFolder(resolvedFolderId),
          (list) => upsertChatSummary(list ?? [], summary)
        );
        if (folderTree) {
          queryClient.setQueryData<FolderTree>(
            folderKeys.tree(),
            addChatToFolder(folderTree, resolvedFolderId, {
              kind: "chat",
              id: chatId,
              name: newThread.title,
              lastActivityAt: now,
            })
          );
        }
      }
      setSelectedChatId(chatId);
      showToast(`Создан новый чат в папке «${folderName}»`);
    };

    if (isApiEnabled() && resolvedFolderId && isUuid(resolvedFolderId)) {
      const tempChatId = allocatePendingChatId();
      commitChatToCache(tempChatId);
      void createFolderChatRemote(resolvedFolderId, {
        title,
        agent_id: isUuid(orchestrator?.id) ? orchestrator.id : null,
      })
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
          queryClient.setQueryData<ChatSummary[]>(
            chatKeys.byFolder(resolvedFolderId),
            (list) =>
              list ? replaceChatIdInList(list, tempChatId, serverChatId) : list
          );
          queryClient.setQueryData<FolderTree>(folderKeys.tree(), (tree) =>
            tree ? replaceChatIdInTree(tree, tempChatId, serverChatId) : tree
          );
          usePendingChatStore
            .getState()
            .resolveChatId(tempChatId, serverChatId);
          setSelectedChatId((current) =>
            current === tempChatId ? serverChatId : current
          );
        })
        .catch(() => {
          showToast("Не удалось создать чат папки на сервере");
        });
      return;
    }

    commitChatToCache(optimisticId);
  }

  function handleOpenFolderSettings() {
    if (resolvedFolderId) {
      setActiveFolderId(resolvedFolderId);
    }
    openFolderSettings();
  }

  function handleSelectDocument(nextDocumentId: string) {
    if (isEditsMode) {
      router.push(`${routes.document(nextDocumentId)}?mode=edits`);
      return;
    }
    router.push(routes.document(nextDocumentId));
  }

  function handleEnterEditsMode() {
    router.push(`${routes.document(documentId)}?mode=edits`);
  }

  function handleOpenFullChat() {
    router.push(routes.chat(activeChatId || "chat-gost-arxiv"));
  }

  return (
    <DocumentWorkspace
      document={document}
      folderName={folderName}
      folderDocsCount={folderDocsCount}
      mode="chat"
      reviewFiles={resolvedReviewFiles}
      chat={chat}
      folderChats={folderChats}
      onSelectChat={setSelectedChatId}
      onCreateFolderChat={handleCreateFolderChat}
      folderAgents={folderAgents}
      orchestrator={orchestrator}
      attachedKbs={attachedKbs}
      allSources={allSources}
      selectedSourceIds={folderSettings?.sourceIds}
      autocompleteEnabled={folderSettings?.autocompleteEnabled ?? true}
      onToggleSource={handleToggleSource}
      onSelectOrchestrator={handleSelectOrchestrator}
      onToggleAutocomplete={handleToggleAutocomplete}
      sidebarOpen={sidebarOpen}
      onToggleSidebar={toggleSidebar}
      onOpenFolderSettings={handleOpenFolderSettings}
      onSelectDocument={handleSelectDocument}
      onEnterEditsMode={handleEnterEditsMode}
      onOpenFullChat={handleOpenFullChat}
      className={className}
    />
  );
}
