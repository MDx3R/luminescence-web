"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import {
  appendAssistantMessage,
  chatKeys,
  createChatRemote,
  generateMockReply,
  sendAndStreamReplyIntoCache,
  toChatSummary,
  upsertChatSummary,
  type ChatSummary,
  type ChatThread,
} from "@/entities/chat";
import {
  addChatToFolder,
  folderKeys,
  type FolderTree,
} from "@/entities/folder";
import {
  sourceLibraryQueryOptions,
  sourceQueryOptions,
  type Source,
  type SourceKind,
} from "@/entities/source";
import { useCommandPaletteStore } from "@/features/command-palette";
import {
  filterAndSortSources,
  SourceRowTile,
  SourceUploadDialog,
  SourceViewerEditor,
  useManageSourcesStore,
  useSourceMutations,
  type SourcesSortMode,
  type SourcesStatusFilter,
} from "@/features/manage-sources";
import { isApiEnabled, isUuid } from "@/shared/api/config";
import { routes } from "@/shared/config/routes";
import { getNow } from "@/shared/lib/clock";
import { useIsMobile } from "@/shared/lib/use-is-mobile";
import { cn } from "@/shared/lib/utils";
import { useToastStore } from "@/shared/model/toast";
import { Button } from "@/shared/ui/button";
import { Icon, type IconName } from "@/shared/ui/icon";
import { IconButton } from "@/shared/ui/icon-button";
import { ListRow } from "@/shared/ui/list-row";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuSurface,
  MenuTrigger,
} from "@/shared/ui/menu";
import { RemovedScreen } from "@/shared/ui/removed-screen";
import { StatusIndicator } from "@/shared/ui/status-indicator";
import {
  Sidebar,
  SidebarEmpty,
  SidebarHead,
  SidebarPaneHead,
  SidebarTitle,
} from "@/widgets/sidebar";
import {
  useWorkspaceShellStore,
  useWorkspaceSidebarState,
} from "@/widgets/workspace-shell";

type FilterSubmenu = "sort" | "kind" | "status" | null;

const SORT_OPTIONS: readonly {
  value: SourcesSortMode;
  label: string;
  icon: IconName;
}[] = [
  { value: "recent", label: "Недавние", icon: "clock" },
  { value: "name", label: "По названию", icon: "arrow-down-a-z" },
  { value: "err", label: "С ошибкой сверху", icon: "circle-alert" },
];

const KIND_OPTIONS: readonly {
  value: SourceKind | "all";
  label: string;
  icon: IconName;
}[] = [
  { value: "all", label: "Все", icon: "layers" },
  { value: "file", label: "Файлы", icon: "file-text" },
  { value: "link", label: "Ссылки", icon: "globe" },
  { value: "chat", label: "Из чата", icon: "chat" },
  { value: "folder-document", label: "Из документа", icon: "document" },
];

const STATUS_OPTIONS: readonly {
  key: keyof SourcesStatusFilter;
  label: string;
  icon: IconName;
}[] = [
  { key: "error", label: "С ошибкой", icon: "circle-alert" },
  { key: "indexing", label: "Читается", icon: "clock" },
  { key: "watch", label: "Следим за страницей", icon: "globe" },
];

let sourceChatSeq = 0;

function nextSourceChatId(): string {
  sourceChatSeq += 1;
  return `chat-src-${sourceChatSeq}`;
}

export interface SourceViewProps {
  sourceId: string;
  className?: string;
}

/**
 * Экран «Источники» (`MvpSources.dc.html`):
 * плоский список источников в 280px `Sidebar`, 3-пунктовый фильтр с боковыми подменю
 * (`Сортировка`, `Тип`, `Состояние`) + `Сбросить`, модалка добавления файла/ссылки
 * и просмотрщик документа справа.
 */
export function SourceView({ sourceId, className }: SourceViewProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const isMobile = useIsMobile();
  // Клиентски загруженный mock-источник живёт в кеше TanStack Query без серверного маршрута.
  const [clientSourceId, setClientSourceId] = useState<string | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const [filterSub, setFilterSub] = useState<FilterSubmenu>(null);

  const { pathname, sidebarOpen, railSection, toggleSidebar } =
    useWorkspaceSidebarState();
  const setSidebarOpen = useWorkspaceShellStore(
    (state) => state.setSidebarOpen
  );
  const openPalette = useCommandPaletteStore((state) => state.openPalette);
  const showToast = useToastStore((state) => state.showToast);

  const sourceSort = useManageSourcesStore((state) => state.sourceSort);
  const setSourceSort = useManageSourcesStore((state) => state.setSourceSort);
  const sourceKindFilter = useManageSourcesStore(
    (state) => state.sourceKindFilter
  );
  const setSourceKindFilter = useManageSourcesStore(
    (state) => state.setSourceKindFilter
  );
  const sourceStatusFilter = useManageSourcesStore(
    (state) => state.sourceStatusFilter
  );
  const toggleSourceStatusFilter = useManageSourcesStore(
    (state) => state.toggleSourceStatusFilter
  );
  const searchQuery = useManageSourcesStore((state) => state.searchQuery);
  const selectSource = useManageSourcesStore((state) => state.selectSource);
  const setUploadModalOpen = useManageSourcesStore(
    (state) => state.setUploadModalOpen
  );

  const { deleteSource } = useSourceMutations();

  const activeSourceId = clientSourceId ?? sourceId;

  useEffect(() => {
    selectSource(activeSourceId);
  }, [selectSource, activeSourceId]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "u") {
        event.preventDefault();
        setUploadModalOpen(true);
      } else if (event.key === "Escape" && filterOpen) {
        event.preventDefault();
        setFilterOpen(false);
        setFilterSub(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [filterOpen, setUploadModalOpen]);

  const { data: library, isLoading: isLibraryLoading } = useQuery(
    sourceLibraryQueryOptions()
  );
  const sources = library?.sources ?? [];
  const effectiveSourceId =
    isApiEnabled() && !isUuid(activeSourceId)
      ? (sources[0]?.id ?? activeSourceId)
      : activeSourceId;

  const { data: sourceDetail, isLoading: isDetailLoading } = useQuery(
    sourceQueryOptions(effectiveSourceId)
  );

  const source =
    (sourceDetail && sourceDetail.id === effectiveSourceId
      ? sourceDetail
      : null) ??
    sources.find((item) => item.id === effectiveSourceId) ??
    null;
  const isLoading = (isLibraryLoading || isDetailLoading) && !source;

  const filteredSources = filterAndSortSources(sources, {
    zone: { kind: "all" },
    kind: sourceKindFilter,
    status: sourceStatusFilter,
    sort: sourceSort,
    query: searchQuery,
  });

  const hasActiveFilter =
    sourceKindFilter !== "all" ||
    sourceSort !== "recent" ||
    sourceStatusFilter.error ||
    sourceStatusFilter.indexing ||
    sourceStatusFilter.watch;

  function handleClearFilter() {
    setSourceSort("recent");
    setSourceKindFilter("all");
    if (sourceStatusFilter.error) toggleSourceStatusFilter("error");
    if (sourceStatusFilter.indexing) toggleSourceStatusFilter("indexing");
    if (sourceStatusFilter.watch) toggleSourceStatusFilter("watch");
    setFilterOpen(false);
    setFilterSub(null);
  }

  function handleUploaded(created: Source) {
    setClientSourceId(created.id);
    selectSource(created.id);
  }

  function handleOpenSource(item: Source) {
    if (isMobile) {
      setSidebarOpen(false, pathname);
    }
    if (item.id.startsWith("src-upload-")) {
      setClientSourceId(item.id);
      selectSource(item.id);
      return;
    }
    setClientSourceId(null);
    router.push(routes.source(item.id));
  }

  function handleAskInNewChat(item: Source) {
    const createdAt = getNow();
    const promptText = `#${item.name} Сделай краткую выжимку основных положений источника.`;
    const chatTitle = `Вопросы по «${item.name}»`;

    const hydrateAndOpen = (newChatId: string) => {
      const newThread: ChatThread = {
        id: newChatId,
        title: chatTitle,
        folderId: null,
        agentId: "sv",
        sourceIds: [item.id],
        modelOverride: null,
        status: "working",
        updatedAt: createdAt,
        temporaryPermissions: [],
        messages: [
          {
            id: `${newChatId}-u1`,
            role: "user",
            createdAt,
            text: promptText,
            segments: [
              {
                type: "mention",
                mention: {
                  kind: "source",
                  sourceId: item.id,
                  label: `#${item.name}`,
                },
              },
              {
                type: "text",
                text: " Сделай краткую выжимку основных положений источника.",
              },
            ],
          },
        ],
      };
      const summary = toChatSummary(newThread);
      queryClient.setQueryData<ChatThread>(
        chatKeys.detail(newChatId),
        newThread
      );
      queryClient.setQueryData<ChatSummary[]>(chatKeys.lists(), (list) =>
        upsertChatSummary(list ?? [], summary)
      );
      queryClient.setQueryData<FolderTree>(folderKeys.tree(), (tree) =>
        tree
          ? addChatToFolder(tree, null, {
              kind: "chat",
              id: newChatId,
              name: newThread.title,
              status: "running",
              lastActivityAt: createdAt,
            })
          : tree
      );
      showToast(`Создан чат с источником «${item.name}»`);
      router.push(routes.chat(newChatId));
    };

    if (isApiEnabled()) {
      void createChatRemote({
        title: chatTitle,
        source_ids: isUuid(item.id) ? [item.id] : [],
      })
        .then(async ({ chat_id: serverChatId }) => {
          hydrateAndOpen(serverChatId);
          await sendAndStreamReplyIntoCache({
            queryClient,
            chatId: serverChatId,
            content: promptText,
            agentId: "universal",
            agentName: "Ассистент",
            agentInitial: "А",
            agentTone: "accent",
          });
        })
        .catch(() => {
          showToast("Не удалось создать чат с источником на сервере");
        });
      return;
    }

    const newChatId = nextSourceChatId();
    hydrateAndOpen(newChatId);
    void generateMockReply({
      replyId: `${newChatId}-a1`,
      prompt: promptText,
      mentions: [],
      modelLabel: "Sonnet 5.5",
      agentName: "Научный руководитель",
      agentInitial: "Н",
      agentTone: "accent",
    }).then((reply) => {
      queryClient.setQueryData<ChatThread>(
        chatKeys.detail(newChatId),
        (current) => {
          if (!current) return current;
          const updated = appendAssistantMessage(current, reply);
          const updatedSummary = toChatSummary(updated);
          queryClient.setQueryData<ChatSummary[]>(chatKeys.lists(), (list) =>
            list ? upsertChatSummary(list, updatedSummary) : list
          );
          return updated;
        }
      );
    });
  }

  return (
    <div
      className={cn(
        "flex h-full min-h-0 min-w-0 flex-1 overflow-hidden bg-surface",
        className
      )}
    >
      {sidebarOpen && railSection === "sources" ? (
        <>
          <button
            type="button"
            aria-label="Закрыть панель источников"
            onClick={() => setSidebarOpen(false, pathname)}
            className="fixed inset-x-0 top-0 bottom-[var(--rail-w)] z-30 hidden border-0 bg-backdrop p-0 max-md:block"
          />
          <div className="ds-sidebar-in flex h-full shrink-0 max-md:fixed max-md:top-0 max-md:bottom-[var(--rail-w)] max-md:left-0 max-md:z-40 max-md:h-auto max-md:max-w-[calc(100vw-var(--space-10))] max-md:animate-none max-md:shadow-dialog">
            <Sidebar
              shell
              scrollable
              ariaLabel="Источники"
              head={
                <SidebarHead>
                  <SidebarTitle>Источники</SidebarTitle>
                  <IconButton
                    label="Найти в источниках"
                    tooltip="Найти в источниках · Ctrl + K"
                    onClick={() => openPalette(null)}
                  >
                    <Icon name="search" size="md" />
                  </IconButton>
                </SidebarHead>
              }
              paneHead={
                <SidebarPaneHead>
                  <span className="truncate">Все источники</span>
                  <span className="flex items-center gap-[var(--space-0-5)]">
                    {hasActiveFilter ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleClearFilter}
                      >
                        Сбросить
                      </Button>
                    ) : null}

                    <span className="relative inline-flex">
                      <IconButton
                        size="sm"
                        active={filterOpen}
                        aria-expanded={filterOpen}
                        aria-haspopup="menu"
                        label="Фильтр"
                        tooltip="Фильтр"
                        onClick={() => {
                          setFilterOpen((prev) => {
                            if (prev) setFilterSub(null);
                            return !prev;
                          });
                        }}
                      >
                        <Icon name="funnel" size="md" />
                        {hasActiveFilter ? (
                          <span
                            aria-hidden="true"
                            className="absolute top-[var(--space-1)] right-[var(--space-1)] size-[var(--space-1-5)] rounded-pill bg-wait shadow-[0_0_0_var(--focus-ring)_var(--bg)]"
                          />
                        ) : null}
                      </IconButton>

                      {filterOpen ? (
                        <>
                          <div
                            aria-hidden="true"
                            onClick={() => {
                              setFilterOpen(false);
                              setFilterSub(null);
                            }}
                            className="fixed inset-0 z-30"
                          />
                          <div className="ds-pop-in absolute top-[calc(100%+var(--space-1-5))] right-0 z-40">
                            <MenuSurface
                              role="menu"
                              aria-label="Фильтр источников"
                              className="w-[var(--popover-w)] overflow-visible"
                            >
                              {/* 1. Сортировка */}
                              <div
                                className="relative"
                                onMouseEnter={() => setFilterSub("sort")}
                              >
                                <ListRow
                                  active={filterSub === "sort"}
                                  leading={
                                    <Icon
                                      name="arrow-up-down"
                                      size="md"
                                      aria-hidden
                                    />
                                  }
                                  title="Сортировка"
                                  meta={
                                    <Icon
                                      name="chevron-right"
                                      size="12"
                                      aria-hidden
                                    />
                                  }
                                  onClick={() => setFilterSub("sort")}
                                />
                                {filterSub === "sort" ? (
                                  <div className="ds-pop-in absolute top-0 left-[calc(100%+var(--space-1))] z-50">
                                    <MenuSurface
                                      role="menu"
                                      aria-label="Сортировка"
                                      className="w-[var(--popover-w)]"
                                    >
                                      {SORT_OPTIONS.map((opt) => (
                                        <ListRow
                                          key={opt.value}
                                          active={sourceSort === opt.value}
                                          leading={
                                            <Icon
                                              name={opt.icon}
                                              size="md"
                                              aria-hidden
                                            />
                                          }
                                          title={opt.label}
                                          meta={
                                            sourceSort === opt.value ? (
                                              <Icon
                                                name="check"
                                                size="md"
                                                className="text-accent"
                                                aria-hidden
                                              />
                                            ) : null
                                          }
                                          onClick={() => {
                                            setSourceSort(opt.value);
                                            setFilterOpen(false);
                                            setFilterSub(null);
                                          }}
                                        />
                                      ))}
                                    </MenuSurface>
                                  </div>
                                ) : null}
                              </div>

                              {/* 2. Тип */}
                              <div
                                className="relative"
                                onMouseEnter={() => setFilterSub("kind")}
                              >
                                <ListRow
                                  active={filterSub === "kind"}
                                  leading={
                                    <Icon name="layers" size="md" aria-hidden />
                                  }
                                  title="Тип"
                                  meta={
                                    <Icon
                                      name="chevron-right"
                                      size="12"
                                      aria-hidden
                                    />
                                  }
                                  onClick={() => setFilterSub("kind")}
                                />
                                {filterSub === "kind" ? (
                                  <div className="ds-pop-in absolute top-0 left-[calc(100%+var(--space-1))] z-50">
                                    <MenuSurface
                                      role="menu"
                                      aria-label="Тип источника"
                                      className="w-[var(--popover-w)]"
                                    >
                                      {KIND_OPTIONS.map((opt) => (
                                        <ListRow
                                          key={opt.value}
                                          active={
                                            sourceKindFilter === opt.value
                                          }
                                          leading={
                                            <Icon
                                              name={opt.icon}
                                              size="md"
                                              aria-hidden
                                            />
                                          }
                                          title={opt.label}
                                          meta={
                                            sourceKindFilter === opt.value ? (
                                              <Icon
                                                name="check"
                                                size="md"
                                                className="text-accent"
                                                aria-hidden
                                              />
                                            ) : null
                                          }
                                          onClick={() => {
                                            setSourceKindFilter(opt.value);
                                            setFilterOpen(false);
                                            setFilterSub(null);
                                          }}
                                        />
                                      ))}
                                    </MenuSurface>
                                  </div>
                                ) : null}
                              </div>

                              {/* 3. Состояние */}
                              <div
                                className="relative"
                                onMouseEnter={() => setFilterSub("status")}
                              >
                                <ListRow
                                  active={filterSub === "status"}
                                  leading={
                                    <Icon
                                      name="circle-alert"
                                      size="md"
                                      aria-hidden
                                    />
                                  }
                                  title="Состояние"
                                  meta={
                                    <Icon
                                      name="chevron-right"
                                      size="12"
                                      aria-hidden
                                    />
                                  }
                                  onClick={() => setFilterSub("status")}
                                />
                                {filterSub === "status" ? (
                                  <div className="ds-pop-in absolute top-0 left-[calc(100%+var(--space-1))] z-50">
                                    <MenuSurface
                                      role="menu"
                                      aria-label="Состояние"
                                      className="w-[var(--popover-w)]"
                                    >
                                      {STATUS_OPTIONS.map((opt) => {
                                        const on = sourceStatusFilter[opt.key];
                                        return (
                                          <ListRow
                                            key={opt.key}
                                            active={on}
                                            leading={
                                              <Icon
                                                name={opt.icon}
                                                size="md"
                                                aria-hidden
                                              />
                                            }
                                            title={opt.label}
                                            meta={
                                              on ? (
                                                <Icon
                                                  name="check"
                                                  size="md"
                                                  className="text-accent"
                                                  aria-hidden
                                                />
                                              ) : null
                                            }
                                            onClick={() =>
                                              toggleSourceStatusFilter(opt.key)
                                            }
                                          />
                                        );
                                      })}
                                    </MenuSurface>
                                  </div>
                                ) : null}
                              </div>
                            </MenuSurface>
                          </div>
                        </>
                      ) : null}
                    </span>

                    <IconButton
                      size="sm"
                      label="Добавить источники"
                      tooltip="Добавить источники · Ctrl + U"
                      onClick={() => setUploadModalOpen(true)}
                    >
                      <Icon name="plus" size="md" />
                    </IconButton>
                  </span>
                </SidebarPaneHead>
              }
            >
              {filteredSources.length === 0 ? (
                <SidebarEmpty>Ничего не нашлось</SidebarEmpty>
              ) : (
                filteredSources.map((item) => {
                  const isCurrent = item.id === activeSourceId;
                  const isIndexing = item.status === "indexing";
                  const isError = item.status === "error";

                  return (
                    <ListRow
                      key={item.id}
                      active={isCurrent}
                      leading={<SourceRowTile source={item} />}
                      title={item.name}
                      className={
                        isIndexing ? "[&_span.truncate]:text-subtle" : undefined
                      }
                      meta={
                        isIndexing ? (
                          <StatusIndicator
                            status="working"
                            wrapped
                            label={`Читаем и индексируем · ${item.indexProgress ?? 46}%`}
                          />
                        ) : isError ? (
                          <StatusIndicator
                            status="error"
                            label="Не удалось прочитать · откройте, чтобы исправить"
                          />
                        ) : undefined
                      }
                      onClick={() => handleOpenSource(item)}
                      actions={
                        <Menu>
                          <MenuTrigger
                            render={
                              <IconButton
                                size="sm"
                                label={`Действия с источником «${item.name}»`}
                                tooltip={false}
                              >
                                <Icon name="ellipsis" size="md" />
                              </IconButton>
                            }
                          />
                          <MenuContent align="end">
                            <MenuItem onClick={() => handleAskInNewChat(item)}>
                              <Icon name="chat" size="md" aria-hidden />
                              Спросить в новом чате
                            </MenuItem>
                            <MenuSeparator />
                            <MenuItem
                              className="text-danger"
                              onClick={() => deleteSource(item.id)}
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
              )}
            </Sidebar>
          </div>
        </>
      ) : null}

      <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-surface">
        {isLoading ? (
          <div aria-busy="true" className="flex h-full flex-1 bg-surface" />
        ) : source ? (
          <SourceViewerEditor
            key={source.id}
            source={source}
            sidebarOpen={sidebarOpen}
            onToggleSidebar={toggleSidebar}
          />
        ) : isApiEnabled() &&
          !isUuid(activeSourceId) &&
          sources.length === 0 ? (
          <RemovedScreen
            title="Источников пока нет"
            note="Загрузите PDF, DOCX, Markdown или добавьте веб-ссылку кнопкой «+» слева."
          />
        ) : (
          <RemovedScreen
            title="Источник удалён"
            note="Источник не найден или был удалён. Выберите другой источник слева или загрузите новый файл."
          />
        )}
      </div>

      <SourceUploadDialog onUploaded={handleUploaded} />
    </div>
  );
}
