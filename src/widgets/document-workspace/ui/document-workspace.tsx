"use client";

import { useEffect, useRef } from "react";
import { Group, Panel as ResizablePanel } from "react-resizable-panels";

import { agentHueToTileTone, type AgentRecord } from "@/entities/agent";
import type { ChatThread } from "@/entities/chat";
import {
  type DocumentRecord,
  type FileReviewEntry,
  getReviewFlowMode,
} from "@/entities/document";
import type { KnowledgeBase } from "@/entities/source";
import {
  DocumentEditor,
  DocumentExportMenu,
  DocumentTocMenu,
} from "@/features/edit-document";
import {
  DocumentReviewIsland,
  InlineEditsList,
  useReviewEditsStore,
} from "@/features/review-edits";
import { cn } from "@/shared/lib/utils";
import { Icon } from "@/shared/ui/icon";
import { IconButton } from "@/shared/ui/icon-button";
import { Panel, PanelHead, PanelTitle } from "@/shared/ui/panel";
import { ResizeHandle } from "@/shared/ui/resize-handle";
import { StatusIndicator } from "@/shared/ui/status-indicator";
import { Tabs, TabsList, TabsTab } from "@/shared/ui/tabs";
import { WorkspaceHeader } from "@/shared/ui/workspace-header";
import { useDocumentWorkspaceStore } from "@/widgets/document-workspace/model/store";
import { FolderStatusIsland } from "@/widgets/document-workspace/ui/folder-status-island";
import { PanelAgentsTab } from "@/widgets/document-workspace/ui/panel-agents-tab";
import { PanelChatTab } from "@/widgets/document-workspace/ui/panel-chat-tab";

export interface DocumentWorkspaceProps {
  document: DocumentRecord;
  folderName: string;
  /** Все файлы папки, участвующие в многофайловом ревью правок. */
  reviewFiles?: readonly FileReviewEntry[];
  chat: ChatThread | null;
  folderAgents: readonly AgentRecord[];
  orchestrator?: AgentRecord;
  attachedKbs: readonly KnowledgeBase[];
  sidebarOpen?: boolean;
  onToggleSidebar?: () => void;
  onOpenFolderSettings?: () => void;
  onSelectDocument?: (documentId: string) => void;
  className?: string;
}

/**
 * Двухколоночная рабочая область документа с изменяемой шириной:
 * - слева: шапка документа (14px, TOC, экспорт ⋮, панель справа, агенты папки),
 *   TipTap-редактор (`DocumentEditor`), инлайн-правки и нижний островок (`ReviewIsland` или пилюля папки);
 * - справа (`Panel`): вкладки «Чат» (компактная лента, сводка правок, ввод) и «Агенты папки».
 */
export function DocumentWorkspace({
  document,
  folderName,
  reviewFiles,
  chat,
  folderAgents,
  orchestrator,
  attachedKbs,
  sidebarOpen = true,
  onToggleSidebar,
  onOpenFolderSettings,
  onSelectDocument,
  className,
}: DocumentWorkspaceProps) {
  const rightPanelOpen = useDocumentWorkspaceStore(
    (state) => state.rightPanelOpen
  );
  const toggleRightPanel = useDocumentWorkspaceStore(
    (state) => state.toggleRightPanel
  );
  const rightPanelTab = useDocumentWorkspaceStore(
    (state) => state.rightPanelTab
  );
  const setRightPanelTab = useDocumentWorkspaceStore(
    (state) => state.setRightPanelTab
  );
  const openAgentsTab = useDocumentWorkspaceStore(
    (state) => state.openAgentsTab
  );

  const review = useReviewEditsStore((state) => state.review);
  const initReview = useReviewEditsStore((state) => state.initReview);
  const clearReview = useReviewEditsStore((state) => state.clearReview);

  // Инициализируем машину ревью строго один раз на пару (folderId, documentId),
  // чтобы синхронизация кеша document.edits после принятия/отклонения правки
  // не сбрасывала undoStack и не ломала «Отменить».
  const initializedKeyRef = useRef<string | null>(null);

  useEffect(() => {
    const scopeKey = `${document.folderId}:${document.id}`;
    if (initializedKeyRef.current === scopeKey) {
      return;
    }
    initializedKeyRef.current = scopeKey;

    const entries: FileReviewEntry[] =
      reviewFiles && reviewFiles.length > 0
        ? [...reviewFiles]
        : document.edits.length > 0
          ? [
              {
                documentId: document.id,
                name: document.title,
                path: document.path,
                edits: document.edits,
              },
            ]
          : [];

    const hasPendingEdits = entries.some((entry) =>
      entry.edits.some((edit) => edit.status === "pending")
    );

    if (hasPendingEdits) {
      initReview(entries, document.id);
    } else {
      clearReview();
    }
  }, [
    clearReview,
    document.edits,
    document.folderId,
    document.id,
    document.path,
    document.title,
    initReview,
    reviewFiles,
  ]);

  const flowMode = review ? getReviewFlowMode(review) : "all-done";
  const hasActiveReview = flowMode !== "all-done";

  const availableCommentAgents = folderAgents.map((agent) => ({
    id: agent.id,
    name: agent.name,
    initial: agent.name.slice(0, 1).toUpperCase(),
    tone:
      agent.icon.kind === "photo"
        ? ("accent" as const)
        : agentHueToTileTone(agent.icon.hue),
  }));

  return (
    <div
      className={cn(
        "flex h-full min-h-0 min-w-0 flex-1 overflow-hidden bg-surface",
        className
      )}
    >
      <Group orientation="horizontal" className="h-full min-h-0 w-full flex-1">
        {/* Левая колонка: шапка, редактор и плавающий островок */}
        <ResizablePanel
          defaultSize={rightPanelOpen ? "68%" : "100%"}
          minSize="42%"
        >
          <div className="relative flex h-full min-h-0 flex-col bg-surface">
            <WorkspaceHeader
              ariaLabel={`Документ «${document.title}»`}
              sidebarOpen={sidebarOpen}
              onToggleSidebar={onToggleSidebar}
              breadcrumbs={[folderName]}
              icon="file-text"
              title={document.title}
              savedLabel={hasActiveReview ? undefined : "Сохранено"}
              statusSlot={
                hasActiveReview ? (
                  <StatusIndicator
                    status="waiting"
                    label="Ожидают решения правки"
                  />
                ) : undefined
              }
              actions={
                <div className="flex flex-none items-center gap-[var(--space-0-5)]">
                  <DocumentTocMenu
                    markdown={document.markdown}
                    tiptap={document.tiptap}
                  />
                  <DocumentExportMenu document={document} />
                  <IconButton
                    size="md"
                    active={rightPanelOpen && rightPanelTab === "agents"}
                    aria-pressed={rightPanelOpen && rightPanelTab === "agents"}
                    label="Агенты папки"
                    tooltip="Агенты папки"
                    onClick={openAgentsTab}
                  >
                    <Icon name="agents" size="md" />
                  </IconButton>
                  <IconButton
                    size="md"
                    active={rightPanelOpen}
                    aria-pressed={rightPanelOpen}
                    label={
                      rightPanelOpen
                        ? "Скрыть правую панель"
                        : "Показать правую панель"
                    }
                    tooltip={
                      rightPanelOpen
                        ? "Скрыть правую панель"
                        : "Показать правую панель"
                    }
                    onClick={toggleRightPanel}
                  >
                    <Icon name="panel-right" size="md" />
                  </IconButton>
                </div>
              }
            />

            <DocumentEditor
              document={document}
              availableAgents={availableCommentAgents}
              editsSlot={hasActiveReview ? <InlineEditsList /> : undefined}
            />

            <div className="pointer-events-none absolute inset-x-0 bottom-[var(--space-4)] z-20 flex justify-center px-[var(--space-4)]">
              <div className="pointer-events-auto">
                {hasActiveReview ? (
                  <DocumentReviewIsland onSelectDocument={onSelectDocument} />
                ) : (
                  <FolderStatusIsland
                    folderName={folderName}
                    kbNames={attachedKbs.map((kb) => kb.name)}
                    orchestrator={orchestrator}
                    onOpenFolderSettings={onOpenFolderSettings}
                  />
                )}
              </div>
            </div>
          </div>
        </ResizablePanel>

        {/* Правая колонка: Чат папки / Агенты папки */}
        {rightPanelOpen ? (
          <>
            <ResizeHandle />
            <ResizablePanel defaultSize="32%" minSize="24%" maxSize="52%">
              <Panel
                variant="settings"
                aria-label="Правая панель документа"
                className="h-full w-full bg-bg"
              >
                <PanelHead>
                  <PanelTitle>
                    {rightPanelTab === "chat" ? "Чат папки" : "Агенты папки"}
                  </PanelTitle>
                  <Tabs
                    value={rightPanelTab}
                    onValueChange={(next) => {
                      if (next === "chat" || next === "agents") {
                        setRightPanelTab(next);
                      }
                    }}
                  >
                    <TabsList aria-label="Вкладки правой панели">
                      <TabsTab value="chat">Чат</TabsTab>
                      <TabsTab value="agents">Агенты</TabsTab>
                    </TabsList>
                  </Tabs>
                  <IconButton
                    size="sm"
                    label="Скрыть панель"
                    onClick={toggleRightPanel}
                  >
                    <Icon name="close" size="md" />
                  </IconButton>
                </PanelHead>

                {rightPanelTab === "chat" ? (
                  <PanelChatTab
                    chat={chat}
                    documentId={document.id}
                    documentTitle={document.title}
                    orchestrator={orchestrator}
                    onOpenFile={onSelectDocument}
                  />
                ) : (
                  <PanelAgentsTab
                    folderId={document.folderId}
                    agents={folderAgents}
                    attachedKbs={attachedKbs}
                  />
                )}
              </Panel>
            </ResizablePanel>
          </>
        ) : null}
      </Group>
    </div>
  );
}
