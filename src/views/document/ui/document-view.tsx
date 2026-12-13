"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

import { folderAgentsQueryOptions } from "@/entities/agent";
import { chatDetailQueryOptions } from "@/entities/chat";
import {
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
  type DocumentRightPanelTab,
} from "@/widgets/document-workspace";
import { useWorkspaceShellStore } from "@/widgets/workspace-shell";

export interface DocumentViewProps {
  documentId: string;
  /** Начальная вкладка правой панели (например, из параметров URL). */
  initialPanelTab?: DocumentRightPanelTab;
  /** Начальная видимость правой панели (например, из параметров URL). */
  initialPanelOpen?: boolean;
  /** Необязательный список файлов папки для многофайлового ревью правок. */
  reviewFiles?: readonly FileReviewEntry[];
  className?: string;
}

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
 * Экран документа: композиция `DocumentWorkspace` (ChatPanel, Edits, Агенты папки),
 * связывающая запросы сущностей, переходы по документам и диалог «Настройки папки».
 */
export function DocumentView({
  documentId,
  initialPanelTab,
  initialPanelOpen,
  reviewFiles,
  className,
}: DocumentViewProps) {
  const router = useRouter();

  const sidebarOpen = useWorkspaceShellStore((state) => state.sidebarOpen);
  const toggleSidebar = useWorkspaceShellStore((state) => state.toggleSidebar);
  const setActiveFolderId = useWorkspaceShellStore(
    (state) => state.setActiveFolderId
  );
  const openFolderSettings = useWorkspaceShellStore(
    (state) => state.openFolderSettings
  );

  const setRightPanelTab = useDocumentWorkspaceStore(
    (state) => state.setRightPanelTab
  );
  const setRightPanelOpen = useDocumentWorkspaceStore(
    (state) => state.setRightPanelOpen
  );

  // Применяем начальные параметры панели из URL только при смене документа/параметров,
  // не перетирая последующие ручные переключения пользователя.
  const appliedInitKeyRef = useRef<string | null>(null);
  useEffect(() => {
    const initKey = `${documentId}:${initialPanelTab ?? ""}:${initialPanelOpen ?? ""}`;
    if (appliedInitKeyRef.current === initKey) {
      return;
    }
    appliedInitKeyRef.current = initKey;

    if (initialPanelTab !== undefined) {
      setRightPanelTab(initialPanelTab);
    }
    if (initialPanelOpen !== undefined) {
      setRightPanelOpen(initialPanelOpen);
    }
  }, [
    documentId,
    initialPanelOpen,
    initialPanelTab,
    setRightPanelOpen,
    setRightPanelTab,
  ]);

  const { data: document, isLoading: isDocumentLoading } = useQuery(
    documentDetailQueryOptions(documentId)
  );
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

  function handleOpenFolderSettings() {
    if (resolvedFolderId) {
      setActiveFolderId(resolvedFolderId);
    }
    openFolderSettings();
  }

  function handleSelectDocument(nextDocumentId: string) {
    router.push(routes.document(nextDocumentId));
  }

  return (
    <DocumentWorkspace
      document={document}
      folderName={folderName}
      reviewFiles={reviewFiles}
      chat={chat}
      folderAgents={folderAgents}
      orchestrator={orchestrator}
      attachedKbs={attachedKbs}
      sidebarOpen={sidebarOpen}
      onToggleSidebar={toggleSidebar}
      onOpenFolderSettings={handleOpenFolderSettings}
      onSelectDocument={handleSelectDocument}
      className={className}
    />
  );
}
