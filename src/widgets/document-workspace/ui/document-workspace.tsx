"use client";

import { Popover } from "@base-ui/react/popover";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";

import { agentHueToTileTone, type AgentRecord } from "@/entities/agent";
import type { ChatThread } from "@/entities/chat";
import {
  type DocumentRecord,
  type FileReviewEntry,
  getActiveReviewFile,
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
  syncReviewToDocumentCache,
  useReviewEditsStore,
} from "@/features/review-edits";
import { AgentPicker } from "@/features/send-message";
import { cn } from "@/shared/lib/utils";
import { useToastStore } from "@/shared/model/toast";
import { Icon, type IconName } from "@/shared/ui/icon";
import { IconButton } from "@/shared/ui/icon-button";
import {
  Panel,
  PanelAvatarsButton,
  PanelChatSwitch,
  PanelHead,
} from "@/shared/ui/panel";
import { Participants } from "@/shared/ui/participants";
import { SegmentedControl } from "@/shared/ui/segmented-control";
import { StatusIndicator } from "@/shared/ui/status-indicator";
import { Tile, type TileTone } from "@/shared/ui/tile";
import { WorkspaceHeader } from "@/shared/ui/workspace-header";
import { useDocumentWorkspaceStore } from "@/widgets/document-workspace/model/store";
import { FolderStatusIsland } from "@/widgets/document-workspace/ui/folder-status-island";
import { PanelChatTab } from "@/widgets/document-workspace/ui/panel-chat-tab";

export type DocumentWorkspaceMode = "chat" | "edits";

export interface DocumentWorkspaceProps {
  document: DocumentRecord;
  folderName: string;
  /** Режим рабочей области: чистый `ChatPanel` по умолчанию или `Edits` при разборе правок. */
  mode?: DocumentWorkspaceMode;
  /** Все файлы папки, участвующие в многофайловом ревью правок (в режиме `edits`). */
  reviewFiles?: readonly FileReviewEntry[];
  chat: ChatThread | null;
  folderAgents: readonly AgentRecord[];
  orchestrator?: AgentRecord;
  attachedKbs: readonly KnowledgeBase[];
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
 * Рабочая область документа (`ChatPanel.dc.html` и `Edits.dc.html`):
 * - слева: `WorkspaceHeader` (путь, `SegmentedControl` Визуальный/Markdown, TOC, кнопка панели),
 *   `DocumentEditor` (чистая проза или инлайн-правки в абзацах) и нижний островок
 *   (`FolderStatusIsland` в `ChatPanel` или `DocumentReviewIsland` в `Edits`);
 * - справа: `Panel` (`variant="chat"`, `--chat-panel-w`, расширяемая через `.cp-panel-rz`)
 *   с переключателем чата, участниками (`Popover`) и боевым `<Composer compact />`.
 */
export function DocumentWorkspace({
  document,
  folderName,
  mode = "chat",
  reviewFiles,
  chat,
  folderAgents,
  orchestrator,
  attachedKbs,
  sidebarOpen = true,
  onToggleSidebar,
  onOpenFolderSettings,
  onSelectDocument,
  onEnterEditsMode,
  onOpenFullChat,
  className,
}: DocumentWorkspaceProps) {
  const queryClient = useQueryClient();
  const showToast = useToastStore((state) => state.showToast);

  const rightPanelOpen = useDocumentWorkspaceStore(
    (state) => state.rightPanelOpen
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

  const review = useReviewEditsStore((state) => state.review);
  const initReview = useReviewEditsStore((state) => state.initReview);
  const switchFile = useReviewEditsStore((state) => state.switchFile);
  const clearReview = useReviewEditsStore((state) => state.clearReview);
  const selectEdit = useReviewEditsStore((state) => state.selectEdit);
  const acceptEditById = useReviewEditsStore((state) => state.acceptOne);
  const rejectEditById = useReviewEditsStore((state) => state.rejectOne);
  const undoLast = useReviewEditsStore((state) => state.undoLast);

  const [participantsOpen, setParticipantsOpen] = useState(false);
  const [chatMenuOpen, setChatMenuOpen] = useState(false);

  const isEditsMode = mode === "edits";

  // Инициализируем машину ревью только в режиме `edits`. При переключении между файлами
  // одной многофайловой сессии вызываем `switchFile`, чтобы сохранить принятые решения и undoStack.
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
  const headerBreadcrumbs = pathParts.length > 1 ? pathParts.slice(0, -1) : [];

  const chatTitle =
    document.id === "chapter-1" || document.id === "notes"
      ? "Идеи для методологии"
      : (chat?.title ?? "Идеи для методологии");

  const leadAgent = orchestrator ?? folderAgents[0];
  const leadTile = leadAgent ? getAgentTile(leadAgent) : null;
  const participantAgents =
    mode === "chat"
      ? folderAgents.filter((a) => a.id !== leadAgent?.id).slice(0, 2)
      : [];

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
          icon="file-text"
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
                itemClassName="w-[var(--control-sm)] flex-none px-0"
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
          document={document}
          viewMode={viewMode}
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
          <div className="pointer-events-auto">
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
                kbNames={attachedKbs.map((kb) => kb.name)}
                orchestrator={orchestrator}
                exportSlot={<DocumentExportMenu document={document} />}
                onOpenFolderSettings={onOpenFolderSettings}
              />
            )}
          </div>
        </div>
      </div>

      {/* Правая панель: встроенный чат папки (380px / 520px через токены) */}
      {rightPanelOpen ? (
        <Panel
          variant="chat"
          aria-label="Чат папки"
          style={{
            width: panelWide
              ? "calc(var(--sidebar-w) + var(--popover-w))"
              : "var(--chat-panel-w)",
          }}
          className="relative h-full shrink-0 rounded-none border-y-0 border-r-0 border-l border-line bg-bg"
        >
          <button
            type="button"
            onClick={togglePanelWide}
            aria-label="Ширина панели"
            className="cp-panel-rz absolute top-0 bottom-0 -left-[var(--space-1)] z-[6] w-[var(--space-1-5)] cursor-col-resize border-0 bg-transparent p-0"
          />

          <PanelHead>
            <Popover.Root open={chatMenuOpen} onOpenChange={setChatMenuOpen}>
              <Popover.Trigger
                render={<PanelChatSwitch icon="chat" title={chatTitle} />}
              />
              <Popover.Portal>
                <Popover.Positioner side="bottom" align="start" sideOffset={6}>
                  <Popover.Popup className="z-30 outline-none">
                    <AgentPicker
                      variant="select"
                      ariaLabel="Чаты папки"
                      groups={[
                        {
                          title: "Сегодня",
                          items: [
                            {
                              id: "c1",
                              name: "Идеи для методологии",
                              tile: <Icon name="chat" size="md" />,
                              selected: true,
                              onSelect: () => setChatMenuOpen(false),
                            },
                          ],
                        },
                        {
                          title: "Вчера",
                          items: [
                            {
                              id: "c2",
                              name: "Выбор темы",
                              tile: <Icon name="chat" size="md" />,
                              selected: false,
                              onSelect: () => setChatMenuOpen(false),
                            },
                          ],
                        },
                      ]}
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
                onClick={() => showToast("Переключение на предыдущий чат")}
              >
                <Icon name="arrow-right-left" size="sm" />
              </IconButton>
            ) : null}

            <Popover.Root
              open={participantsOpen}
              onOpenChange={setParticipantsOpen}
            >
              <Popover.Trigger
                render={
                  <PanelAvatarsButton aria-label="Участники чата">
                    {leadTile ? (
                      <Tile
                        size="xs"
                        tone={leadTile.tone}
                        icon={leadTile.glyph}
                        aria-hidden="true"
                      >
                        {!leadTile.glyph ? leadTile.initial : undefined}
                      </Tile>
                    ) : (
                      <Tile
                        size="xs"
                        tone="accent"
                        icon="graduation-cap"
                        aria-hidden="true"
                      />
                    )}
                    {participantAgents.map((agent) => {
                      const tile = getAgentTile(agent);
                      return (
                        <Tile
                          key={agent.id}
                          size="xs"
                          tone={tile.tone}
                          icon={tile.glyph}
                          aria-hidden="true"
                        >
                          {!tile.glyph ? tile.initial : undefined}
                        </Tile>
                      );
                    })}
                  </PanelAvatarsButton>
                }
              />
              <Popover.Portal>
                <Popover.Positioner side="bottom" align="end" sideOffset={6}>
                  <Popover.Popup className="z-30 outline-none">
                    <Participants
                      ariaLabel="В этом чате"
                      orchestrator={
                        leadAgent && leadTile
                          ? {
                              tile: (
                                <Tile
                                  size="md"
                                  tone={leadTile.tone}
                                  icon={leadTile.glyph}
                                  aria-hidden="true"
                                >
                                  {!leadTile.glyph
                                    ? leadTile.initial
                                    : undefined}
                                </Tile>
                              ),
                              name: leadAgent.name,
                              meta: leadAgent.description,
                            }
                          : undefined
                      }
                      members={participantAgents.map((agent) => {
                        const tile = getAgentTile(agent);
                        return {
                          id: agent.id,
                          tile: (
                            <Tile
                              size="md"
                              tone={tile.tone}
                              icon={tile.glyph}
                              aria-hidden="true"
                            >
                              {!tile.glyph ? tile.initial : undefined}
                            </Tile>
                          ),
                          name: agent.name,
                        };
                      })}
                      emptyMembersText={
                        participantAgents.length === 0
                          ? "Пока никого · позовите через @"
                          : undefined
                      }
                      onInvite={() => setParticipantsOpen(false)}
                    />
                  </Popover.Popup>
                </Popover.Positioner>
              </Popover.Portal>
            </Popover.Root>

            {isEditsMode ? (
              <IconButton
                size="sm"
                label="Новый чат"
                tooltip="Новый чат"
                onClick={() => showToast("Создан новый чат папки")}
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
