"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";

import { folderAgentsQueryOptions } from "@/entities/agent";
import { chatDetailQueryOptions } from "@/entities/chat";
import {
  type DocumentEditSuggestion,
  documentDetailQueryOptions,
  type FileReviewEntry,
} from "@/entities/document";
import {
  findFolder,
  folderSettingsQueryOptions,
  folderTreeQueryOptions,
  type FolderEntry,
  type FolderNode,
  type FolderTree,
} from "@/entities/folder";
import { knowledgeBasesQueryOptions } from "@/entities/source";
import { routes } from "@/shared/config/routes";
import { cn } from "@/shared/lib/utils";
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

  // В мок-фикстурах документов может использоваться префикс `folder-`,
  // тогда как дерево папок и настройки индексируются без него.
  const normalizedId = rawFolderId.replace(/^folder-/, "");
  const normalized = findFolder(tree, normalizedId);
  if (normalized) return normalized;

  return tree.folders.find((folder) =>
    entriesContainDocument(folder.entries, documentId)
  );
}

/**
 * Экран документа: композиция `DocumentWorkspace` (`ChatPanel` по умолчанию
 * и `Edits` при `?mode=edits`), связывающая запросы сущностей, многофайловое ревью
 * и диалог «Настройки папки».
 */
export function DocumentView({
  documentId,
  initialPanelOpen,
  reviewFiles,
  className,
}: DocumentViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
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

  // Применяем начальные параметры панели из URL только при смене документа/параметров,
  // не перетирая последующие ручные переключения пользователя.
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

  const { data: document, isLoading: isDocumentLoading } = useQuery(
    documentDetailQueryOptions(documentId)
  );
  const { data: chapter1Document } = useQuery({
    ...documentDetailQueryOptions("chapter-1"),
    enabled: isEditsMode && documentId === "notes",
  });
  const { data: notesDocument } = useQuery({
    ...documentDetailQueryOptions("notes"),
    enabled: isEditsMode && documentId === "chapter-1",
  });
  const { data: folderTree } = useQuery(folderTreeQueryOptions());

  const resolvedFolder =
    document && folderTree
      ? resolveDocumentFolder(folderTree, document.folderId, document.id)
      : undefined;

  const resolvedFolderId = resolvedFolder?.id ?? document?.folderId ?? "";
  const folderName = resolvedFolder?.name ?? "Папка";

  const { data: folderSettings } = useQuery({
    ...folderSettingsQueryOptions(resolvedFolderId),
    enabled: Boolean(resolvedFolderId),
  });
  const { data: folderAgents = [] } = useQuery({
    ...folderAgentsQueryOptions(resolvedFolderId),
    enabled: Boolean(resolvedFolderId),
  });
  const { data: allKnowledgeBases = [] } = useQuery(
    knowledgeBasesQueryOptions()
  );

  const chatId = document?.chatId ?? "";
  const { data: chat = null } = useQuery({
    ...chatDetailQueryOptions(chatId),
    enabled: Boolean(chatId),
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
    router.push(routes.chat(chatId || "chat-gost-arxiv"));
  }

  return (
    <DocumentWorkspace
      document={document}
      folderName={folderName}
      mode={isEditsMode ? "edits" : "chat"}
      reviewFiles={resolvedReviewFiles}
      chat={chat}
      folderAgents={folderAgents}
      orchestrator={orchestrator}
      attachedKbs={attachedKbs}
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
