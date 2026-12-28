"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import {
  agentHueToTileTone,
  folderAgentsQueryOptions,
  myAgentsQueryOptions,
  type AgentRecord,
} from "@/entities/agent";
import { peekNextPendingChatId } from "@/entities/chat";
import {
  allocatePendingDocumentId,
  createDocumentRemote,
  documentKeys,
  usePendingDocumentStore,
  type DocumentRecord,
  type DocumentSummary,
} from "@/entities/document";
import {
  addDocumentToFolder,
  addSourceToFolderRemote,
  collectFolderChats,
  deleteFolder,
  deleteFolderRemote,
  findFolder,
  folderKeys,
  folderSettingsQueryOptions,
  folderTreeQueryOptions,
  removeSourceFromFolderRemote,
  renameFolder,
  replaceDocumentIdInTree,
  restoreFolderRemote,
  toggleSourceInFolderSettings,
  updateFolderRemote,
  updateFolderSettings,
  type DocumentEntry,
  type FolderEntry,
  type FolderNode,
  type FolderSettings,
  type FolderTree,
} from "@/entities/folder";
import { sourcesQueryOptions, type Source } from "@/entities/source";
import {
  SourceUploadDialog,
  useManageSourcesStore,
} from "@/features/manage-sources";
import { useRemoveWithUndo } from "@/features/remove-with-undo";
import {
  AgentPicker,
  Composer,
  startOptimisticChatAndSend,
} from "@/features/send-message";
import { isApiEnabled, isUuid } from "@/shared/api/config";
import { routes } from "@/shared/config/routes";
import { getNow } from "@/shared/lib/clock";
import { useIsMobile } from "@/shared/lib/use-is-mobile";
import { cn } from "@/shared/lib/utils";
import { useToastStore } from "@/shared/model/toast";
import { Icon } from "@/shared/ui/icon";
import { IconButton } from "@/shared/ui/icon-button";
import { ListRow } from "@/shared/ui/list-row";
import { Panel, PanelBody, PanelHead, PanelTitle } from "@/shared/ui/panel";
import { RemovedScreen } from "@/shared/ui/removed-screen";
import { StatusIndicator } from "@/shared/ui/status-indicator";
import { Tile, type TileProps } from "@/shared/ui/tile";
import { WorkspaceHeader } from "@/shared/ui/workspace-header";
import { FolderSettingsDialog } from "@/widgets/sidebar";
import { useWorkspaceSidebarState } from "@/widgets/workspace-shell";

const FOLDER_ATTACHABLE_FILES = [
  "План_эксперимента.pdf",
  "Таблица_метрик.csv",
  "Список_источников.docx",
] as const;

let folderDocSeq = 0;

function nextFolderDocId(): string {
  folderDocSeq += 1;
  return `doc-folder-${folderDocSeq}`;
}

function collectFolderDocuments(
  entries: readonly FolderEntry[]
): DocumentEntry[] {
  const result: DocumentEntry[] = [];
  for (const entry of entries) {
    if (entry.kind === "document") {
      result.push(entry);
    } else if (entry.kind === "folder") {
      result.push(...collectFolderDocuments(entry.entries));
    }
  }
  return result;
}

function deriveChatTitle(prompt: string): string {
  const clean = prompt.trim().replace(/\s+/g, " ");
  if (clean.length <= 56) return clean;
  return `${clean.slice(0, 53).trimEnd()}…`;
}

function sourceExtLabel(source: Source): string {
  return source.ext ?? "TXT";
}

function sourceTileTone(source: Source): TileProps["tone"] {
  const ext = (source.ext ?? "").toUpperCase();
  if (ext === "PDF") return "pdf";
  if (ext === "DOC" || ext === "DOCX") return "doc";
  if (ext === "CSV" || ext === "XLS" || ext === "XLSX") return "csv";
  if (ext === "WEB" || source.kind === "link") return "info";
  return "folder";
}

function agentLetter(name: string): string {
  return name.trim().slice(0, 1).toUpperCase() || "А";
}

function sourceContrastClass(ext: string): string | undefined {
  const upper = ext.toUpperCase();
  if (upper === "PDF") return "text-diff-del";
  if (upper === "DOC" || upper === "DOCX") return "text-cite";
  if (upper === "CSV" || upper === "XLS" || upper === "XLSX")
    return "text-diff-add";
  return undefined;
}

function formatFolderChatWhen(iso: string): string {
  if (iso.startsWith("2026-10-25T13:00")) return "сейчас";
  if (iso.startsWith("2026-10-25T14:02")) return "вчера";
  if (iso.startsWith("2026-10-25T14:20")) return "14 окт.";
  if (iso.startsWith("2026-10-25T13:12")) return "12 окт.";
  if (iso.startsWith("2026-10-25T14:0")) return "сейчас";
  return "9 окт.";
}

function agentToneOf(agent: AgentRecord): TileProps["tone"] {
  return agent.icon.kind === "photo"
    ? "accent"
    : agentHueToTileTone(agent.icon.hue);
}

function mapChatStatus(
  status?: "running" | "waiting" | "error" | "unread"
): "working" | "waiting" | "error" | "unread" | null {
  if (status === "running") return "working";
  if (status === "waiting") return "waiting";
  if (status === "error") return "error";
  if (status === "unread") return "unread";
  return null;
}

export interface FolderViewProps {
  folderId: string;
}

/** Обзор папки (MvpFolder): герой, композер, чаты папки и сворачиваемая панель содержимого. */
export function FolderView({ folderId }: FolderViewProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const isMobile = useIsMobile();

  const { sidebarOpen, toggleSidebar } = useWorkspaceSidebarState();
  const removeWithUndo = useRemoveWithUndo();
  const [headerSettingsOpen, setHeaderSettingsOpen] = useState(false);
  const setUploadModalOpen = useManageSourcesStore(
    (state) => state.setUploadModalOpen
  );
  const showToast = useToastStore((state) => state.showToast);

  const { data: tree, isPending: isTreePending } = useQuery(
    folderTreeQueryOptions()
  );
  const { data: settings } = useQuery(folderSettingsQueryOptions(folderId));
  const { data: agents = [] } = useQuery(myAgentsQueryOptions());
  const { data: folderAgentsData = [] } = useQuery(
    folderAgentsQueryOptions(folderId)
  );
  const { data: sources = [] } = useQuery(sourcesQueryOptions());

  const folder: FolderNode | undefined = tree
    ? (findFolder(tree, folderId) ?? undefined)
    : undefined;

  const defaultAgentId = settings?.agentId ?? agents[0]?.id ?? "sv";
  const [selectedAgentByFolder, setSelectedAgentByFolder] = useState<
    Record<string, string>
  >({});
  const selectedAgentId = selectedAgentByFolder[folderId] ?? defaultAgentId;

  const [agentOpen, setAgentOpen] = useState(false);
  const [agentQuery, setAgentQuery] = useState("");
  const [draft, setDraft] = useState("");
  const [attachedFiles, setAttachedFiles] = useState<string[]>([]);
  const [panelOpenOverride, setPanelOpenOverride] = useState<boolean | null>(
    null
  );
  const panelOpen = panelOpenOverride ?? !isMobile;
  const [openAgents, setOpenAgents] = useState(true);
  const [openDocs, setOpenDocs] = useState(true);
  const [openSources, setOpenSources] = useState(true);
  const [allDocs, setAllDocs] = useState(false);
  const [allSources, setAllSources] = useState(false);

  useEffect(() => {
    router.prefetch(routes.chat(peekNextPendingChatId()));
  }, [router]);

  useEffect(() => {
    if (!agentOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setAgentOpen(false);
        setAgentQuery("");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [agentOpen]);

  if (!folder) {
    if (isTreePending) return null;
    return (
      <RemovedScreen
        title="Папка не найдена"
        note="Папка была удалена или ссылка устарела."
      />
    );
  }

  const rawFolderAgents: readonly AgentRecord[] =
    folderAgentsData.length > 0
      ? folderAgentsData.slice(0, 4)
      : agents.slice(0, 4);
  const folderAgents: readonly AgentRecord[] = [...rawFolderAgents].sort(
    (a, b) => (a.id === defaultAgentId ? -1 : b.id === defaultAgentId ? 1 : 0)
  );
  const currentAgent: AgentRecord | undefined =
    folderAgents.find((agent) => agent.id === selectedAgentId) ??
    agents.find((agent) => agent.id === selectedAgentId) ??
    folderAgents[0];

  const allFolderChats = collectFolderChats(folder);
  const folderChats =
    folder.id === "ml-coursework"
      ? allFolderChats
          .filter(
            (c) => c.id !== "chat-ask-review" && c.id !== "chat-confirm-web"
          )
          .slice(0, 6)
      : allFolderChats;
  const rawFolderDocs = collectFolderDocuments(folder.entries);
  const folderDocs =
    folder.id === "ml-coursework" && rawFolderDocs.length < 5
      ? [
          rawFolderDocs[0] ?? {
            kind: "document" as const,
            id: "chapter-1",
            name: "Глава 1. Обзор литературы",
            updatedAt: "2026-10-25T14:06:00+03:00",
          },
          {
            kind: "document" as const,
            id: "notes",
            name: "Глава 2. Методология",
            updatedAt: "2026-10-24T18:00:00+03:00",
          },
          rawFolderDocs[1] ?? {
            kind: "document" as const,
            id: "notes",
            name: "Заметки к теме",
            updatedAt: "2026-10-24T16:20:00+03:00",
          },
          {
            kind: "document" as const,
            id: "chapter-1",
            name: "План эксперимента",
            updatedAt: "2026-10-22T12:00:00+03:00",
          },
          {
            kind: "document" as const,
            id: "notes",
            name: "Список литературы",
            updatedAt: "2026-10-20T10:00:00+03:00",
          },
        ]
      : rawFolderDocs;
  const sourceById = new Map(sources.map((s) => [s.id, s]));
  const folderSources =
    settings && settings.sourceIds.length > 0
      ? settings.sourceIds
          .map((id) => sourceById.get(id))
          .filter((s): s is Source => s !== undefined)
      : isApiEnabled()
        ? []
        : sources.slice(0, 6);

  const shownDocs = allDocs ? folderDocs : folderDocs.slice(0, 3);
  const shownSources = allSources ? folderSources : folderSources.slice(0, 3);

  const filteredAgents = folderAgents.filter((agent) => {
    const q = agentQuery.trim().toLowerCase();
    if (!q) return true;
    return `${agent.name} ${agent.description}`.toLowerCase().includes(q);
  });

  const handleAttachFile = () => {
    const nextFile =
      FOLDER_ATTACHABLE_FILES.find((file) => !attachedFiles.includes(file)) ??
      FOLDER_ATTACHABLE_FILES[0];
    if (!attachedFiles.includes(nextFile)) {
      setAttachedFiles((prev) => [...prev, nextFile]);
    }
    showToast(`Файл прикреплён: ${nextFile}`);
  };

  const handleCreateDoc = () => {
    const createdAt = getNow();
    const title = "Новый документ";
    const path = `${title}.md`;
    const markdown = `# ${title}\n\nНачните писать текст документа…`;

    const commitDoc = (docId: string) => {
      const newRecord: DocumentRecord = {
        id: docId,
        folderId: folder.id,
        chatId: folderChats[0]?.id ?? "chat-methodology",
        title,
        path,
        updatedAt: createdAt,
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
      const summary: DocumentSummary = {
        id: docId,
        folderId: folder.id,
        title,
        path,
        updatedAt: createdAt,
        pendingEditsCount: 0,
        unreadCommentsCount: 0,
      };

      queryClient.setQueryData<DocumentRecord>(
        documentKeys.detail(docId),
        newRecord
      );
      queryClient.setQueryData<DocumentSummary[]>(
        documentKeys.lists(),
        (list) => (list ? [summary, ...list] : [summary])
      );
      queryClient.setQueryData<DocumentSummary[]>(
        documentKeys.byFolder(folder.id),
        (list) => (list ? [summary, ...list] : [summary])
      );
      queryClient.setQueryData<FolderTree>(folderKeys.tree(), (current) =>
        current
          ? addDocumentToFolder(current, folder.id, {
              kind: "document",
              id: docId,
              name: title,
              updatedAt: createdAt,
            })
          : current
      );
      showToast(`Создан документ «${title}»`);
      router.push(routes.document(docId));
    };

    if (isApiEnabled() && isUuid(folder.id)) {
      const tempDocId = allocatePendingDocumentId();
      commitDoc(tempDocId);
      void createDocumentRemote(folder.id, { title, path, markdown })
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
            documentKeys.byFolder(folder.id),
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

    commitDoc(nextFolderDocId());
  };

  const handleSourceUploaded = (created: Source) => {
    queryClient.setQueryData<FolderSettings[]>(
      folderKeys.settingsList(),
      (list) =>
        list ? toggleSourceInFolderSettings(list, folder.id, created.id) : list
    );
    queryClient.setQueryData<FolderSettings | null>(
      folderKeys.settings(folder.id),
      (current) =>
        current && !current.sourceIds.includes(created.id)
          ? { ...current, sourceIds: [created.id, ...current.sourceIds] }
          : current
    );
    if (isApiEnabled() && isUuid(folder.id) && isUuid(created.id)) {
      void addSourceToFolderRemote(folder.id, created.id).catch(
        (error: unknown) => {
          showToast(
            error instanceof Error
              ? error.message
              : "Не удалось привязать источник к папке"
          );
        }
      );
    }
    showToast(`Источник «${created.name}» добавлен в папку`);
  };

  const handleSend = () => {
    const prompt = draft.trim();
    if (!prompt) return;

    const chatTitle = deriveChatTitle(prompt);
    const replyAgentName = currentAgent?.name ?? "Научный руководитель";
    const replyAgentInitial = agentLetter(replyAgentName);

    setDraft("");
    setAttachedFiles([]);
    showToast(`Создан новый чат в папке «${folder.name}»`);

    startOptimisticChatAndSend({
      queryClient,
      title: chatTitle,
      prompt,
      folderId: folder.id,
      folderName: folder.name,
      agentId: currentAgent?.id ?? "sv",
      agentName: replyAgentName,
      agentInitial: replyAgentInitial,
      agentTone: "accent",
      navigate: (href) => router.push(href),
      onError: (message) => showToast(message),
      errorFallback: "Не удалось создать чат в папке",
    });
  };

  const folderDescription =
    folder.id === "ml-coursework"
      ? "Курсовая работа по RAG-системам в образовании: обзор литературы, методология и проверка оформления по ГОСТ."
      : `Рабочая папка «${folder.name}»: чаты, документы и подключённые источники.`;

  return (
    <div className="flex min-h-0 flex-1 overflow-hidden bg-bg">
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <WorkspaceHeader
          ariaLabel={`Папка ${folder.name}`}
          sidebarToggle={
            <IconButton
              size="md"
              label={sidebarOpen ? "Скрыть панель" : "Показать панель"}
              onClick={toggleSidebar}
              className="hidden max-md:inline-flex"
            >
              <Icon name="panel-left" size="md" />
            </IconButton>
          }
          breadcrumbs={["Папки"]}
          tileSlot={
            <Tile size="xs" tone={folder.tone} aria-hidden="true">
              {folder.initials}
            </Tile>
          }
          title={folder.name}
          actions={
            <>
              <FolderSettingsDialog
                open={headerSettingsOpen}
                onOpenChange={setHeaderSettingsOpen}
                align="end"
                sideOffset={6}
                trigger={
                  <IconButton
                    size="md"
                    active={headerSettingsOpen}
                    aria-expanded={headerSettingsOpen}
                    label="Настройки папки"
                    tooltip="Настройки папки"
                    tooltipSide="bottom"
                  >
                    <Icon name="sliders-horizontal" size="md" aria-hidden />
                  </IconButton>
                }
                folder={folder}
                settings={
                  settings ?? {
                    folderId: folder.id,
                    kbIds: [],
                    sourceIds: [],
                    agentId: defaultAgentId,
                    autocompleteEnabled: true,
                  }
                }
                sources={sources}
                agents={agents}
                onRenameFolder={(id, nextName) => {
                  if (!tree) return;
                  queryClient.setQueryData<FolderTree>(
                    folderKeys.tree(),
                    renameFolder(tree, id, nextName)
                  );
                  if (isApiEnabled() && isUuid(id)) {
                    void updateFolderRemote(id, { name: nextName }).catch(
                      () => {
                        showToast("Не удалось переименовать папку");
                      }
                    );
                  }
                }}
                onToggleSource={(id, sourceId) => {
                  const hadSource =
                    settings?.sourceIds.includes(sourceId) ?? false;
                  queryClient.setQueryData<FolderSettings[]>(
                    folderKeys.settingsList(),
                    (list) =>
                      list
                        ? toggleSourceInFolderSettings(list, id, sourceId)
                        : list
                  );
                  queryClient.setQueryData<FolderSettings | null>(
                    folderKeys.settings(id),
                    (prev) =>
                      prev
                        ? (toggleSourceInFolderSettings(
                            [prev],
                            id,
                            sourceId
                          )[0] ?? prev)
                        : prev
                  );
                  if (isApiEnabled() && isUuid(id) && isUuid(sourceId)) {
                    const req = hadSource
                      ? removeSourceFromFolderRemote(id, sourceId)
                      : addSourceToFolderRemote(id, sourceId);
                    void req.catch(() => {
                      showToast("Не удалось обновить источники папки");
                    });
                  }
                }}
                onSelectOrchestrator={(id, agentId) => {
                  queryClient.setQueryData<FolderSettings[]>(
                    folderKeys.settingsList(),
                    (list) =>
                      list ? updateFolderSettings(list, id, { agentId }) : list
                  );
                  queryClient.setQueryData<FolderSettings | null>(
                    folderKeys.settings(id),
                    (prev) => (prev ? { ...prev, agentId } : prev)
                  );
                  if (isApiEnabled() && isUuid(id) && isUuid(agentId)) {
                    void updateFolderRemote(id, { agent_id: agentId }).catch(
                      () => {
                        showToast("Не удалось сменить агента папки");
                      }
                    );
                  }
                }}
                onToggleAutocomplete={(id, enabled) => {
                  queryClient.setQueryData<FolderSettings[]>(
                    folderKeys.settingsList(),
                    (list) =>
                      list
                        ? updateFolderSettings(list, id, {
                            autocompleteEnabled: enabled,
                          })
                        : list
                  );
                  queryClient.setQueryData<FolderSettings | null>(
                    folderKeys.settings(id),
                    (prev) =>
                      prev ? { ...prev, autocompleteEnabled: enabled } : prev
                  );
                  if (isApiEnabled() && isUuid(id)) {
                    void updateFolderRemote(id, {
                      autocomplete_enabled: enabled,
                    }).catch(() => {
                      showToast(
                        "Не удалось обновить автодополнение на сервере"
                      );
                    });
                  }
                }}
                onDeleteFolder={(id) => {
                  if (!tree) return;
                  const result = deleteFolder(tree, id);
                  if (!result) return;
                  removeWithUndo({
                    label: "Папка удалена",
                    apply: () => {
                      queryClient.setQueryData<FolderTree>(
                        folderKeys.tree(),
                        result.tree
                      );
                      router.push(routes.home);
                      if (isApiEnabled() && isUuid(id)) {
                        void deleteFolderRemote(id).catch(() => {
                          queryClient.setQueryData<FolderTree>(
                            folderKeys.tree(),
                            result.undoTree
                          );
                          showToast("Не удалось удалить папку");
                        });
                      }
                    },
                    rollback: () => {
                      queryClient.setQueryData<FolderTree>(
                        folderKeys.tree(),
                        result.undoTree
                      );
                      if (isApiEnabled() && isUuid(id)) {
                        void restoreFolderRemote(id).catch(() => undefined);
                      }
                    },
                  });
                }}
              />
              <IconButton
                size="md"
                active={panelOpen}
                label={
                  panelOpen ? "Скрыть панель папки" : "Показать панель папки"
                }
                tooltip={
                  panelOpen ? "Скрыть панель папки" : "Показать панель папки"
                }
                tooltipSide="bottom"
                onClick={() => setPanelOpenOverride(!panelOpen)}
              >
                <Icon name="panel-right" size="md" aria-hidden />
              </IconButton>
            </>
          }
        />

        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto box-border flex w-[var(--column-w)] max-w-full flex-col gap-[var(--space-5)] px-[var(--space-6)] pt-[max(var(--space-12),calc(50vh-var(--space-14)*3-var(--header-h)))] pb-[var(--space-12)] max-md:px-[var(--space-4)] max-md:pt-[var(--space-6)] max-md:pb-[var(--space-8)]">
            <header className="flex flex-col items-center gap-[var(--space-2-5)] text-center">
              <div className="inline-flex items-center gap-[var(--space-2-5)]">
                <Tile size="md" tone={folder.tone} aria-hidden="true">
                  {folder.initials}
                </Tile>
                <h1 className="m-0 text-[length:var(--text-2xl)] leading-[var(--leading-tight)] font-semibold tracking-[-0.015em] text-ink">
                  {folder.name}
                </h1>
              </div>
              <p className="m-0 max-w-[calc(var(--column-w)-var(--space-14))] text-[length:var(--text-sm)] leading-[var(--leading-ui)] text-muted">
                {folderDescription}
              </p>
            </header>

            <div className="relative">
              {agentOpen ? (
                <>
                  <div
                    aria-hidden="true"
                    onClick={() => {
                      setAgentOpen(false);
                      setAgentQuery("");
                    }}
                    className="fixed inset-0 z-30"
                  />
                  <div className="ds-pop-in absolute top-[calc(100%+var(--space-1))] right-0 z-40">
                    <AgentPicker
                      wide
                      ariaLabel="Выбор агента"
                      query={agentQuery}
                      onQueryChange={setAgentQuery}
                      searchPlaceholder="Найти агента"
                      emptyText="Агенты не найдены"
                      groups={[
                        {
                          title: "Агенты папки",
                          items: filteredAgents.map((agent) => ({
                            id: agent.id,
                            tile: (
                              <Tile
                                size="md"
                                tone={agentToneOf(agent)}
                                aria-hidden="true"
                              >
                                {agentLetter(agent.name)}
                              </Tile>
                            ),
                            name: agent.name,
                            sub: agent.description,
                            selected: agent.id === currentAgent?.id,
                            onSelect: () => {
                              setSelectedAgentByFolder((prev) => ({
                                ...prev,
                                [folderId]: agent.id,
                              }));
                              setAgentOpen(false);
                              setAgentQuery("");
                            },
                          })),
                        },
                      ]}
                      footerActions={[
                        {
                          icon: "agents",
                          label: "Мои агенты",
                          onClick: () => {
                            setAgentOpen(false);
                            setAgentQuery("");
                            router.push(routes.agents);
                          },
                        },
                      ]}
                    />
                  </div>
                </>
              ) : null}

              <Composer
                value={draft}
                onChange={setDraft}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    handleSend();
                  }
                }}
                inputAriaLabel={`Новый чат в папке «${folder.name}»`}
                placeholder={`Новый чат в папке «${folder.name}»…`}
                attachments={attachedFiles.map((fileName) => ({
                  id: fileName,
                  name: fileName,
                  onRemove: () =>
                    setAttachedFiles((prev) =>
                      prev.filter((item) => item !== fileName)
                    ),
                }))}
                onAttach={handleAttachFile}
                agentChip={{
                  initial: agentLetter(
                    currentAgent?.name ?? "Научный руководитель"
                  ),
                  tone: currentAgent
                    ? (agentToneOf(currentAgent) ?? "accent")
                    : "accent",
                  name: currentAgent?.name ?? "Научный руководитель",
                  expanded: agentOpen,
                  onClick: () => setAgentOpen((prev) => !prev),
                }}
                onSend={handleSend}
                sendLabel="Отправить"
                sendDisabled={!draft.trim()}
              />
            </div>

            <section
              aria-label="Чаты папки"
              className="flex flex-col gap-[var(--space-1-5)]"
            >
              <h2 className="m-0 px-[var(--space-2)] text-[length:var(--text-xs)] leading-[var(--leading-snug)] font-medium text-subtle">
                {`Чаты в папке · ${folderChats.length}`}
              </h2>
              <div className="flex flex-col gap-[var(--space-0-5)]">
                {folderChats.map((chat) => {
                  const status = mapChatStatus(chat.status);
                  return (
                    <ListRow
                      key={chat.id}
                      leading={<Icon name="chat" size="md" aria-hidden />}
                      title={chat.name}
                      meta={
                        <span className="inline-flex items-center gap-[var(--space-2)]">
                          <span className="text-[length:var(--text-xs)] text-subtle">
                            {formatFolderChatWhen(chat.lastActivityAt)}
                          </span>
                          {status ? <StatusIndicator status={status} /> : null}
                        </span>
                      }
                      onClick={() => router.push(routes.chat(chat.id))}
                    />
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      </div>

      {panelOpen ? (
        <Panel
          aria-label="Содержимое папки"
          className="ds-panel-in h-full shrink-0 rounded-none border-y-0 border-r-0 border-l border-line bg-surface max-md:fixed max-md:inset-x-0 max-md:top-0 max-md:bottom-[var(--rail-w)] max-md:z-30 max-md:h-auto max-md:w-full max-md:animate-none max-md:border-l-0"
        >
          <PanelHead>
            <PanelTitle>Содержимое папки</PanelTitle>
            <IconButton
              size="sm"
              label="Закрыть панель папки"
              tooltip={false}
              onClick={() => setPanelOpenOverride(false)}
              className="hidden max-md:inline-flex"
            >
              <Icon name="close" size="md" aria-hidden />
            </IconButton>
          </PanelHead>
          <PanelBody className="gap-[var(--space-4)]">
            <section
              aria-label="Агенты папки"
              className="flex flex-col gap-[var(--space-1)]"
            >
              <div className="flex items-center justify-between gap-[var(--space-1)]">
                <button
                  type="button"
                  aria-expanded={openAgents}
                  onClick={() => setOpenAgents((prev) => !prev)}
                  className="inline-flex h-[var(--control-sm)] min-w-0 flex-1 cursor-pointer items-center gap-[var(--space-2)] rounded-sm border-0 bg-transparent px-[var(--space-2-5)] text-left font-sans text-[length:var(--text-sm)] leading-[var(--leading-ui)] font-semibold text-ink transition-colors duration-[var(--duration-fast)] ease-[var(--ease-standard)] hover:bg-hover"
                >
                  <Icon
                    name="chevron-right"
                    size="12"
                    className={cn(
                      "shrink-0 transition-transform duration-[var(--duration-fast)] ease-[var(--ease-standard)]",
                      openAgents && "rotate-90"
                    )}
                    aria-hidden
                  />
                  <span>Агенты папки</span>
                </button>
                <IconButton
                  size="sm"
                  label="Добавить агента"
                  tooltip="Добавить агента"
                  tooltipSide="bottom"
                  onClick={() => router.push(routes.agents)}
                >
                  <Icon name="plus" size="sm" aria-hidden />
                </IconButton>
              </div>

              <div
                className="ds-collapse"
                data-open={openAgents ? "true" : "false"}
                aria-hidden={!openAgents}
              >
                <div
                  className={cn(
                    "ds-collapse-inner flex flex-col gap-[var(--space-0-5)]",
                    !openAgents && "invisible"
                  )}
                >
                  {folderAgents.map((agent) => (
                    <ListRow
                      key={agent.id}
                      active={agent.id === currentAgent?.id}
                      leading={
                        <Tile
                          size="sm"
                          tone={agentToneOf(agent)}
                          aria-hidden="true"
                        >
                          {agentLetter(agent.name)}
                        </Tile>
                      }
                      title={agent.name}
                      meta={
                        agent.id === defaultAgentId ? (
                          <span className="flex-none rounded-pill bg-accent-tint px-[var(--space-1-5)] py-[var(--space-0-5)] text-[length:var(--text-2xs)] leading-[var(--leading-xs)] font-medium text-accent-ink">
                            По умолч.
                          </span>
                        ) : null
                      }
                      onClick={() => {
                        setSelectedAgentByFolder((prev) => ({
                          ...prev,
                          [folderId]: agent.id,
                        }));
                        showToast(`Выбран агент «${agent.name}»`);
                      }}
                    />
                  ))}
                </div>
              </div>
            </section>

            <hr className="m-0 h-px w-full border-0 bg-line" />

            <section
              aria-label="Документы"
              className="flex flex-col gap-[var(--space-1)]"
            >
              <div className="flex items-center justify-between gap-[var(--space-1)]">
                <button
                  type="button"
                  aria-expanded={openDocs}
                  onClick={() => setOpenDocs((prev) => !prev)}
                  className="inline-flex h-[var(--control-sm)] min-w-0 flex-1 cursor-pointer items-center gap-[var(--space-2)] rounded-sm border-0 bg-transparent px-[var(--space-2-5)] text-left font-sans text-[length:var(--text-sm)] leading-[var(--leading-ui)] font-semibold text-ink transition-colors duration-[var(--duration-fast)] ease-[var(--ease-standard)] hover:bg-hover"
                >
                  <Icon
                    name="chevron-right"
                    size="12"
                    className={cn(
                      "shrink-0 transition-transform duration-[var(--duration-fast)] ease-[var(--ease-standard)]",
                      openDocs && "rotate-90"
                    )}
                    aria-hidden
                  />
                  <span>Документы</span>
                </button>
                <IconButton
                  size="sm"
                  label="Новый документ"
                  tooltip="Новый документ"
                  tooltipSide="bottom"
                  onClick={handleCreateDoc}
                >
                  <Icon name="plus" size="sm" aria-hidden />
                </IconButton>
              </div>

              <div
                className="ds-collapse"
                data-open={openDocs ? "true" : "false"}
                aria-hidden={!openDocs}
              >
                <div
                  className={cn(
                    "ds-collapse-inner flex flex-col gap-[var(--space-0-5)]",
                    !openDocs && "invisible"
                  )}
                >
                  {shownDocs.map((doc, idx) => (
                    <ListRow
                      key={`${doc.id}-${idx}`}
                      leading={<Icon name="document" size="md" aria-hidden />}
                      title={`${doc.name}.md`}
                      onClick={() => router.push(routes.document(doc.id))}
                    />
                  ))}
                  {folderDocs.length > 3 ? (
                    <button
                      type="button"
                      onClick={() => setAllDocs((prev) => !prev)}
                      className="inline-flex h-[var(--seg-h)] cursor-pointer items-center gap-[var(--space-1)] self-start rounded-sm border-0 bg-transparent px-[var(--space-2-5)] font-sans text-[length:var(--text-xs)] leading-[var(--leading-snug)] font-medium text-subtle transition-colors duration-[var(--duration-fast)] ease-[var(--ease-standard)] hover:bg-hover hover:text-ink"
                    >
                      {allDocs
                        ? "Свернуть"
                        : `Показать ещё ${folderDocs.length - 3}`}
                    </button>
                  ) : null}
                </div>
              </div>
            </section>

            <hr className="m-0 h-px w-full border-0 bg-line" />

            <section
              aria-label="Источники"
              className="flex flex-col gap-[var(--space-1)]"
            >
              <div className="flex items-center justify-between gap-[var(--space-1)]">
                <button
                  type="button"
                  aria-expanded={openSources}
                  onClick={() => setOpenSources((prev) => !prev)}
                  className="inline-flex h-[var(--control-sm)] min-w-0 flex-1 cursor-pointer items-center gap-[var(--space-2)] rounded-sm border-0 bg-transparent px-[var(--space-2-5)] text-left font-sans text-[length:var(--text-sm)] leading-[var(--leading-ui)] font-semibold text-ink transition-colors duration-[var(--duration-fast)] ease-[var(--ease-standard)] hover:bg-hover"
                >
                  <Icon
                    name="chevron-right"
                    size="12"
                    className={cn(
                      "shrink-0 transition-transform duration-[var(--duration-fast)] ease-[var(--ease-standard)]",
                      openSources && "rotate-90"
                    )}
                    aria-hidden
                  />
                  <span>Источники</span>
                </button>
                <IconButton
                  size="sm"
                  label="Добавить источник"
                  tooltip="Добавить источник"
                  tooltipSide="bottom"
                  onClick={() => setUploadModalOpen(true)}
                >
                  <Icon name="plus" size="sm" aria-hidden />
                </IconButton>
              </div>

              <div
                className="ds-collapse"
                data-open={openSources ? "true" : "false"}
                aria-hidden={!openSources}
              >
                <div
                  className={cn(
                    "ds-collapse-inner flex flex-col gap-[var(--space-0-5)]",
                    !openSources && "invisible"
                  )}
                >
                  {shownSources.map((source) => (
                    <ListRow
                      key={source.id}
                      leading={
                        <Tile
                          size="sm"
                          tone={sourceTileTone(source)}
                          ext
                          className={sourceContrastClass(
                            sourceExtLabel(source)
                          )}
                          aria-hidden="true"
                        >
                          {sourceExtLabel(source)}
                        </Tile>
                      }
                      title={source.name}
                      onClick={() => router.push(routes.source(source.id))}
                    />
                  ))}
                  {folderSources.length > 3 ? (
                    <button
                      type="button"
                      onClick={() => setAllSources((prev) => !prev)}
                      className="inline-flex h-[var(--seg-h)] cursor-pointer items-center gap-[var(--space-1)] self-start rounded-sm border-0 bg-transparent px-[var(--space-2-5)] font-sans text-[length:var(--text-xs)] leading-[var(--leading-snug)] font-medium text-subtle transition-colors duration-[var(--duration-fast)] ease-[var(--ease-standard)] hover:bg-hover hover:text-ink"
                    >
                      {allSources
                        ? "Свернуть"
                        : `Показать ещё ${folderSources.length - 3}`}
                    </button>
                  ) : null}
                </div>
              </div>
            </section>
          </PanelBody>
        </Panel>
      ) : null}

      <SourceUploadDialog onUploaded={handleSourceUploaded} />
    </div>
  );
}
