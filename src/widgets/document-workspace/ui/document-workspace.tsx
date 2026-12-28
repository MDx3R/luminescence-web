"use client";

import { Popover } from "@base-ui/react/popover";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { agentHueToTileTone, type AgentRecord } from "@/entities/agent";
import type { ChatSummary, ChatThread } from "@/entities/chat";
import {
  type DocumentRecord,
  type FileReviewEntry,
  getActiveReviewFile,
  getReviewFlowMode,
} from "@/entities/document";
import type { KnowledgeBase, Source } from "@/entities/source";
import {
  DocumentEditor,
  DocumentExportMenu,
  DocumentTocMenu,
} from "@/features/edit-document";
import {
  DocumentReviewIsland,
  syncReviewToDocumentCache,
  useReviewEditsStore,
} from "@/features/review-edits";
import { AgentPicker } from "@/features/send-message";
import { routes } from "@/shared/config/routes";
import { useIsMobile } from "@/shared/lib/use-is-mobile";
import { cn } from "@/shared/lib/utils";
import { useToastStore } from "@/shared/model/toast";
import { Icon, type IconName } from "@/shared/ui/icon";
import { IconButton } from "@/shared/ui/icon-button";
import { Panel, PanelChatSwitch, PanelHead } from "@/shared/ui/panel";
import { SegmentedControl } from "@/shared/ui/segmented-control";
import { StatusIndicator } from "@/shared/ui/status-indicator";
import { Tile, type TileTone } from "@/shared/ui/tile";
import { WorkspaceHeader } from "@/shared/ui/workspace-header";
import { useDocumentWorkspaceStore } from "@/widgets/document-workspace/model/store";
import { FolderStatusIsland } from "@/widgets/document-workspace/ui/folder-status-island";
import { PanelChatTab } from "@/widgets/document-workspace/ui/panel-chat-tab";

export type DocumentWorkspaceMode = "chat" | "edits";

const MIN_PANEL_WIDTH = 320;
const MAX_PANEL_WIDTH = 560;

export interface DocumentWorkspaceProps {
  document: DocumentRecord;
  folderName: string;
  folderDocsCount?: number;
  /** Режим рабочей области: чистый `ChatPanel` по умолчанию или `Edits` при разборе правок. */
  mode?: DocumentWorkspaceMode;
  /** Все файлы папки, участвующие в многофайловом ревью правок (в режиме `edits`). */
  reviewFiles?: readonly FileReviewEntry[];
  chat: ChatThread | null;
  folderChats?: readonly ChatSummary[];
  onSelectChat?: (chatId: string) => void;
  onCreateFolderChat?: () => void;
  folderAgents: readonly AgentRecord[];
  orchestrator?: AgentRecord;
  attachedKbs: readonly KnowledgeBase[];
  allSources?: readonly Source[];
  selectedSourceIds?: readonly string[];
  autocompleteEnabled?: boolean;
  onToggleSource?: (sourceId: string) => void;
  onSelectOrchestrator?: (agentId: string) => void;
  onToggleAutocomplete?: (enabled: boolean) => void;
  sidebarOpen?: boolean;
  onToggleSidebar?: () => void;
  onOpenFolderSettings?: () => void;
  onSelectDocument?: (documentId: string) => void;
  onEnterEditsMode?: () => void;
  onOpenFullChat?: () => void;
  className?: string;
}

function getAgentTile(agent: AgentRecord): {
  tone: TileTone;
  glyph?: IconName;
  initial: string;
} {
  const tone =
    agent.icon.kind === "photo" ? "accent" : agentHueToTileTone(agent.icon.hue);
  const glyph = agent.icon.kind === "glyph" ? agent.icon.glyph : undefined;
  return {
    tone,
    glyph,
    initial: agent.name.slice(0, 1).toUpperCase(),
  };
}

/**
 * Рабочая область документа (`MvpWorkspace.dc.html`):
 * - слева: `WorkspaceHeader`, живой `DocumentEditor` и интерактивный `FolderStatusIsland`;
 * - справа: `Panel` (`variant="chat"`, `--chat-panel-w`, ресайз перетаскиванием и кликом)
 *   с переключателем чатов папки, кнопкой предыдущего чата и боевым `<Composer compact />`.
 */
export function DocumentWorkspace({
  document,
  folderName,
  folderDocsCount = 2,
  mode = "chat",
  reviewFiles,
  chat,
  folderChats = [],
  onSelectChat,
  onCreateFolderChat,
  folderAgents,
  orchestrator,
  attachedKbs,
  allSources = [],
  selectedSourceIds,
  autocompleteEnabled = true,
  onToggleSource,
  onSelectOrchestrator,
  onToggleAutocomplete,
  sidebarOpen = true,
  onToggleSidebar,
  onOpenFolderSettings,
  onSelectDocument,
  onEnterEditsMode,
  onOpenFullChat,
  className,
}: DocumentWorkspaceProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const showToast = useToastStore((state) => state.showToast);
  const isMobile = useIsMobile();

  const rightPanelOpen = useDocumentWorkspaceStore(
    (state) => state.rightPanelOpen
  );
  const setRightPanelOpen = useDocumentWorkspaceStore(
    (state) => state.setRightPanelOpen
  );
  const toggleRightPanel = useDocumentWorkspaceStore(
    (state) => state.toggleRightPanel
  );
  const panelWide = useDocumentWorkspaceStore((state) => state.panelWide);
  const togglePanelWide = useDocumentWorkspaceStore(
    (state) => state.togglePanelWide
  );
  const viewMode = useDocumentWorkspaceStore((state) => state.viewMode);
  const setViewMode = useDocumentWorkspaceStore((state) => state.setViewMode);

  const mobilePanelInitializedRef = useRef(false);
  useEffect(() => {
    if (isMobile && !mobilePanelInitializedRef.current) {
      mobilePanelInitializedRef.current = true;
      setRightPanelOpen(false);
    }
  }, [isMobile, setRightPanelOpen]);

  const review = useReviewEditsStore((state) => state.review);
  const initReview = useReviewEditsStore((state) => state.initReview);
  const switchFile = useReviewEditsStore((state) => state.switchFile);
  const clearReview = useReviewEditsStore((state) => state.clearReview);
  const selectEdit = useReviewEditsStore((state) => state.selectEdit);
  const acceptEditById = useReviewEditsStore((state) => state.acceptOne);
  const rejectEditById = useReviewEditsStore((state) => state.rejectOne);
  const undoLast = useReviewEditsStore((state) => state.undoLast);

  const [chatMenuOpen, setChatMenuOpen] = useState(false);
  const [customPanelWidth, setCustomPanelWidth] = useState<number | null>(null);
  const dragStateRef = useRef<{
    startX: number;
    startWidth: number;
    moved: boolean;
  } | null>(null);
  const panelRef = useRef<HTMLElement>(null);

  const isEditsMode = mode === "edits";

  const initializedKeyRef = useRef<string | null>(null);

  useEffect(() => {
    const scopeKey = `${mode}:${document.folderId}:${document.id}:${reviewFiles?.length ?? 0}`;
    if (initializedKeyRef.current === scopeKey) {
      return;
    }
    initializedKeyRef.current = scopeKey;

    if (mode !== "edits") {
      clearReview();
      return;
    }

    const currentReview = useReviewEditsStore.getState().review;
    if (
      currentReview &&
      currentReview.files.some((entry) => entry.documentId === document.id)
    ) {
      if (currentReview.activeDocumentId !== document.id) {
        switchFile(document.id);
      }
      return;
    }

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
    mode,
    reviewFiles,
    switchFile,
  ]);

  const flowMode = review ? getReviewFlowMode(review) : "all-done";
  const hasActiveReview = isEditsMode && flowMode !== "all-done";
  const activeReviewFile = review ? getActiveReviewFile(review) : undefined;
  const activeEdits = activeReviewFile?.edits ?? document.edits;

  const handleUndo = () => {
    const reverted = undoLast();
    if (reverted) {
      syncReviewToDocumentCache(queryClient, reverted.files);
    }
  };

  const handleAcceptEdit = (editId: string) => {
    const next = acceptEditById(editId);
    if (!next) return;
    syncReviewToDocumentCache(queryClient, next.files);
    showToast("Правка принята", { label: "Отменить", onSelect: handleUndo });
  };

  const handleRejectEdit = (editId: string) => {
    const next = rejectEditById(editId);
    if (!next) return;
    syncReviewToDocumentCache(queryClient, next.files);
    showToast("Правка отклонена", { label: "Отменить", onSelect: handleUndo });
  };

  const availableCommentAgents = folderAgents.map((agent) => ({
    id: agent.id,
    name: agent.name,
    initial: agent.name.slice(0, 1).toUpperCase(),
    tone:
      agent.icon.kind === "photo"
        ? ("accent" as const)
        : agentHueToTileTone(agent.icon.hue),
  }));

  const pathParts = document.path.split("/");
  const headerFileName =
    pathParts.length > 1
      ? (pathParts[pathParts.length - 1] ?? document.title)
      : document.path;
  const headerBreadcrumbs =
    pathParts.length > 1
      ? pathParts.slice(0, -1)
      : folderName
        ? [folderName]
        : [];

  const resolvedChats: readonly ChatSummary[] =
    folderChats.length > 0
      ? folderChats
      : chat
        ? [
            {
              id: chat.id,
              title: chat.title,
              folderId: chat.folderId,
              agentId: chat.agentId,
              status: chat.status,
              updatedAt: chat.updatedAt,
              messageCount: chat.messages.length,
            },
          ]
        : [];

  const isDefaultChapterArtboard =
    (document.id === "chapter-1" || document.id === "notes") &&
    (!chat || chat.id === "chat-edits" || chat.id === "chat-methodology");
  const chatTitle = isDefaultChapterArtboard
    ? "Идеи для методологии"
    : (chat?.title ?? "Идеи для методологии");

  const handleSwitchPrevChat = () => {
    if (resolvedChats.length < 2 || !onSelectChat) {
      showToast("Других чатов в папке пока нет");
      return;
    }
    const currentIdx = resolvedChats.findIndex((item) => item.id === chat?.id);
    const nextIdx =
      currentIdx >= 0 ? (currentIdx + 1) % resolvedChats.length : 0;
    const target = resolvedChats[nextIdx];
    if (target) {
      onSelectChat(target.id);
      showToast(`Открыт чат «${target.title}»`);
    }
  };

  const handleResizePointerDown = (
    event: React.PointerEvent<HTMLButtonElement>
  ) => {
    const currentWidth =
      panelRef.current?.getBoundingClientRect().width ??
      (panelWide ? 520 : 380);
    dragStateRef.current = {
      startX: event.clientX,
      startWidth: currentWidth,
      moved: false,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handleResizePointerMove = (
    event: React.PointerEvent<HTMLButtonElement>
  ) => {
    const state = dragStateRef.current;
    if (!state) return;
    const delta = state.startX - event.clientX;
    if (Math.abs(delta) > 4) {
      state.moved = true;
    }
    if (state.moved) {
      const clamped = Math.max(
        MIN_PANEL_WIDTH,
        Math.min(MAX_PANEL_WIDTH, Math.round(state.startWidth + delta))
      );
      setCustomPanelWidth(clamped);
    }
  };

  const handleResizePointerUp = (
    event: React.PointerEvent<HTMLButtonElement>
  ) => {
    const state = dragStateRef.current;
    dragStateRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (state && !state.moved) {
      setCustomPanelWidth(null);
      togglePanelWide();
    }
  };

  const leadAgent = orchestrator ?? folderAgents[0];
  const leadTile = leadAgent ? getAgentTile(leadAgent) : null;

  const panelWidthStyle =
    customPanelWidth !== null
      ? `${customPanelWidth}px`
      : panelWide
        ? "calc(var(--sidebar-w) + var(--popover-w))"
        : "var(--chat-panel-w)";

  return (
    <div
      className={cn(
        "flex h-full min-h-0 min-w-0 flex-1 overflow-hidden bg-surface",
        className
      )}
    >
      {/* Левая колонка: шапка, редактор и плавающий островок */}
      <div className="relative flex h-full min-h-0 min-w-0 flex-1 flex-col bg-surface">
        <WorkspaceHeader
          ariaLabel={`Документ «${document.title}»`}
          sidebarOpen={sidebarOpen}
          onToggleSidebar={onToggleSidebar}
          breadcrumbs={headerBreadcrumbs}
          icon="document"
          title={headerFileName}
          savedLabel={hasActiveReview ? undefined : "Сохранено"}
          statusSlot={
            hasActiveReview ? (
              <StatusIndicator
                status="dot-accent"
                label="Есть непроверенные правки"
              />
            ) : undefined
          }
          actions={
            <div className="flex flex-none items-center gap-[var(--space-1)]">
              <SegmentedControl
                label="Вид"
                autoWidth
                value={viewMode}
                onValueChange={setViewMode}
                itemClassName="w-[var(--seg-h)] flex-none px-0"
                options={[
                  {
                    value: "visual",
                    label: "Визуальный режим",
                    icon: "align-left",
                  },
                  {
                    value: "source",
                    label: "Исходный Markdown",
                    icon: "markdown",
                  },
                ]}
              />
              <DocumentTocMenu
                markdown={document.markdown}
                tiptap={document.tiptap}
              />
              <IconButton
                size="md"
                active={rightPanelOpen && !isEditsMode}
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
          key={document.id}
          document={document}
          viewMode={viewMode}
          autocompleteEnabled={autocompleteEnabled}
          reviewMode={isEditsMode}
          edits={activeEdits}
          activeEditId={review?.currentEditId ?? null}
          cleanView={review?.cleanView ?? false}
          onSelectEdit={selectEdit}
          onAcceptEdit={handleAcceptEdit}
          onRejectEdit={handleRejectEdit}
          availableAgents={availableCommentAgents}
        />

        <div className="pointer-events-none absolute inset-x-0 bottom-[var(--space-4)] z-20 flex justify-center px-[var(--space-4)]">
          <div className="pointer-events-auto max-w-full">
            {hasActiveReview ? (
              <DocumentReviewIsland
                agent={{
                  tile: (
                    <Tile
                      size="xs"
                      tone={leadTile?.tone ?? "accent"}
                      icon={leadTile?.glyph ?? "graduation-cap"}
                      aria-hidden="true"
                    >
                      {leadTile && !leadTile.glyph
                        ? leadTile.initial
                        : undefined}
                    </Tile>
                  ),
                  name: leadAgent?.name ?? "Научный руководитель",
                  showChevron: false,
                }}
                onSelectDocument={onSelectDocument}
              />
            ) : (
              <FolderStatusIsland
                folderName={folderName}
                folderDocsCount={folderDocsCount}
                kbNames={attachedKbs.map((kb) => kb.name)}
                allSources={allSources}
                selectedSourceIds={selectedSourceIds}
                onToggleSource={onToggleSource}
                folderAgents={folderAgents}
                orchestrator={orchestrator}
                onSelectOrchestrator={onSelectOrchestrator}
                onOpenMyAgents={() => router.push(routes.agents)}
                exportSlot={
                  <DocumentExportMenu
                    document={document}
                    autocompleteEnabled={autocompleteEnabled}
                    onToggleAutocomplete={onToggleAutocomplete}
                  />
                }
                onOpenFolder={
                  document.folderId
                    ? () => router.push(routes.folder(document.folderId!))
                    : undefined
                }
                onOpenFolderSettings={onOpenFolderSettings}
              />
            )}
          </div>
        </div>
      </div>

      {/* Правая панель: встроенный чат папки */}
      {rightPanelOpen ? (
        <Panel
          ref={panelRef}
          variant="chat"
          aria-label="Чат папки"
          style={isMobile ? undefined : { width: panelWidthStyle }}
          className="ds-panel-in relative h-full shrink-0 rounded-none border-y-0 border-r-0 border-l border-line bg-bg max-md:fixed max-md:inset-x-0 max-md:top-0 max-md:bottom-[var(--rail-w)] max-md:z-30 max-md:h-auto max-md:w-full max-md:animate-none max-md:border-l-0"
        >
          <button
            type="button"
            onPointerDown={handleResizePointerDown}
            onPointerMove={handleResizePointerMove}
            onPointerUp={handleResizePointerUp}
            onClick={() => {
              // Клавиатурное переключение ширины панели через Enter/Space.
              if (dragStateRef.current === null && customPanelWidth === null) {
                togglePanelWide();
              }
            }}
            aria-label="Ширина панели"
            className="cp-panel-rz absolute top-0 bottom-0 -left-[var(--space-1)] z-[6] w-[var(--space-1-5)] cursor-col-resize border-0 bg-transparent p-0 transition-colors duration-[var(--duration-fast)] ease-[var(--ease-standard)] hover:bg-accent/25 max-md:hidden"
          />

          <PanelHead>
            <Popover.Root open={chatMenuOpen} onOpenChange={setChatMenuOpen}>
              <Popover.Trigger
                render={<PanelChatSwitch icon="chat" title={chatTitle} />}
              />
              <Popover.Portal>
                <Popover.Positioner side="bottom" align="start" sideOffset={6}>
                  <Popover.Popup className="ds-pop-in z-30 outline-none">
                    <AgentPicker
                      variant="select"
                      ariaLabel="Чаты папки"
                      groups={[
                        {
                          title: "Чаты папки",
                          items: resolvedChats.map((item) => ({
                            id: item.id,
                            name: item.title,
                            tile: <Icon name="chat" size="md" />,
                            selected: item.id === chat?.id,
                            onSelect: () => {
                              onSelectChat?.(item.id);
                              setChatMenuOpen(false);
                            },
                          })),
                        },
                      ]}
                      footerActions={
                        onCreateFolderChat
                          ? [
                              {
                                icon: "plus",
                                label: "Новый чат",
                                onClick: () => {
                                  setChatMenuOpen(false);
                                  onCreateFolderChat();
                                },
                              },
                            ]
                          : undefined
                      }
                    />
                  </Popover.Popup>
                </Popover.Positioner>
              </Popover.Portal>
            </Popover.Root>

            {!isEditsMode ? (
              <IconButton
                size="sm"
                label="Предыдущий чат"
                tooltip="Предыдущий чат"
                onClick={handleSwitchPrevChat}
              >
                <Icon name="arrow-right-left" size="sm" />
              </IconButton>
            ) : null}

            {isEditsMode ? (
              <IconButton
                size="sm"
                label="Новый чат"
                tooltip="Новый чат"
                onClick={() => onCreateFolderChat?.()}
              >
                <Icon name="plus" size="sm" />
              </IconButton>
            ) : (
              <IconButton
                size="sm"
                label="На весь экран"
                tooltip="На весь экран"
                onClick={onOpenFullChat}
              >
                <Icon name="maximize-2" size="sm" />
              </IconButton>
            )}

            <IconButton
              size="sm"
              label="Закрыть чат папки"
              tooltip={false}
              onClick={toggleRightPanel}
              className="hidden max-md:inline-flex"
            >
              <Icon name="close" size="md" aria-hidden />
            </IconButton>
          </PanelHead>

          <PanelChatTab
            mode={mode}
            chat={chat}
            documentId={document.id}
            documentTitle={document.title}
            folderAgents={folderAgents}
            orchestrator={orchestrator}
            onOpenFile={onSelectDocument}
            onEnterEditsMode={onEnterEditsMode}
          />
        </Panel>
      ) : null}
    </div>
  );
}
