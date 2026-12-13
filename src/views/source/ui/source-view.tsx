"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import {
  countSourcesByTag,
  countSourcesInKnowledgeBase,
  formatTagHash,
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
import { routes } from "@/shared/config/routes";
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
import { RemovedScreen } from "@/shared/ui/removed-screen";
import { StatusIndicator } from "@/shared/ui/status-indicator";
import {
  Sidebar,
  SidebarEmpty,
  SidebarHead,
  SidebarPaneHead,
  SidebarTitle,
  SidebarZones,
  SidebarZoneTab,
} from "@/widgets/sidebar";
import { useWorkspaceSidebarState } from "@/widgets/workspace-shell";

const SORT_OPTIONS: readonly { value: SourcesSortMode; label: string }[] = [
  { value: "recent", label: "Недавние" },
  { value: "name", label: "По названию" },
  { value: "err", label: "С ошибкой сверху" },
];

const KIND_OPTIONS: readonly { value: SourceKind | "all"; label: string }[] = [
  { value: "all", label: "Все" },
  { value: "file", label: "Файлы" },
  { value: "link", label: "Ссылки" },
  { value: "chat", label: "Из чата" },
  { value: "folder-document", label: "Из документа" },
];

const STATUS_OPTIONS: readonly {
  key: keyof SourcesStatusFilter;
  label: string;
}[] = [
  { key: "error", label: "С ошибкой" },
  { key: "indexing", label: "Читается" },
  { key: "watch", label: "Следим за страницей" },
];

export interface SourceViewProps {
  sourceId: string;
  className?: string;
}

/**
 * Экран источника (`Sources.dc.html`):
 * единый 280px `Sidebar` с 3 взаимоисключающими зонами («Базы знаний», «Теги», «Все источники»),
 * прокручиваемым списком под ними, областью чтения документа и плавающим `Island`.
 */
export function SourceView({ sourceId, className }: SourceViewProps) {
  const router = useRouter();
  // Клиентски загруженный mock-источник живёт в кеше TanStack Query без серверного маршрута.
  const [clientSourceId, setClientSourceId] = useState<string | null>(null);
  const [addingKb, setAddingKb] = useState(false);
  const [newKbName, setNewKbName] = useState("");
  const [addingTag, setAddingTag] = useState(false);
  const [newTagName, setNewTagName] = useState("");
  const [renaming, setRenaming] = useState<{
    kind: "kb" | "tag";
    id: string;
  } | null>(null);
  const [renameValue, setRenameValue] = useState("");

  const { sidebarOpen, railSection, toggleSidebar } =
    useWorkspaceSidebarState();
  const openPalette = useCommandPaletteStore((state) => state.openPalette);
  const showToast = useToastStore((state) => state.showToast);

  const activeZone = useManageSourcesStore((state) => state.activeZone);
  const setActiveZone = useManageSourcesStore((state) => state.setActiveZone);
  const sidebarZone = useManageSourcesStore((state) => state.sidebarZone);
  const setSidebarZone = useManageSourcesStore((state) => state.setSidebarZone);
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
  const kbSort = useManageSourcesStore((state) => state.kbSort);
  const setKbSort = useManageSourcesStore((state) => state.setKbSort);
  const tagSort = useManageSourcesStore((state) => state.tagSort);
  const setTagSort = useManageSourcesStore((state) => state.setTagSort);
  const searchQuery = useManageSourcesStore((state) => state.searchQuery);
  const selectSource = useManageSourcesStore((state) => state.selectSource);
  const setUploadModalOpen = useManageSourcesStore(
    (state) => state.setUploadModalOpen
  );
  const setSettingsSourceId = useManageSourcesStore(
    (state) => state.setSettingsSourceId
  );

  const {
    createKb,
    renameKb,
    duplicateKb,
    deleteKb,
    createTag,
    renameTag,
    removeTag,
    deleteSource,
  } = useSourceMutations();

  const activeSourceId = clientSourceId ?? sourceId;

  useEffect(() => {
    selectSource(activeSourceId);
  }, [selectSource, activeSourceId]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "u") {
        event.preventDefault();
        setUploadModalOpen(true);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [setUploadModalOpen]);

  const { data: library, isLoading: isLibraryLoading } = useQuery(
    sourceLibraryQueryOptions()
  );
  const { data: sourceDetail, isLoading: isDetailLoading } = useQuery(
    sourceQueryOptions(sourceId)
  );

  const sources = library?.sources ?? [];
  const knowledgeBases = library?.knowledgeBases ?? [];
  const tags = library?.tags ?? [];

  const source =
    sources.find((item) => item.id === activeSourceId) ??
    (activeSourceId === sourceId ? (sourceDetail ?? null) : null);
  const isLoading = (isLibraryLoading || isDetailLoading) && !source;

  const filteredSources = filterAndSortSources(sources, {
    zone: activeZone,
    kind: sourceKindFilter,
    status: sourceStatusFilter,
    sort: sourceSort,
    query: searchQuery,
  });

  const sortedKnowledgeBases = [...knowledgeBases].sort((a, b) => {
    if (kbSort === "count") {
      const diff =
        countSourcesInKnowledgeBase(sources, b.id) -
        countSourcesInKnowledgeBase(sources, a.id);
      if (diff !== 0) return diff;
    }
    return a.name.localeCompare(b.name, "ru");
  });

  const sortedTags = [...tags].sort((a, b) => {
    if (tagSort === "count") {
      const diff =
        countSourcesByTag(sources, b.name) - countSourcesByTag(sources, a.name);
      if (diff !== 0) return diff;
    }
    return a.name.localeCompare(b.name, "ru");
  });

  const hasActiveFilterDot =
    sourceKindFilter !== "all" ||
    sourceSort !== "recent" ||
    sourceStatusFilter.error ||
    sourceStatusFilter.indexing ||
    sourceStatusFilter.watch;

  const activeKbName =
    activeZone.kind === "kb"
      ? (knowledgeBases.find((kb) => kb.id === activeZone.kbId)?.name ??
        "Все источники")
      : null;

  const paneTitle =
    sidebarZone === "bases"
      ? "Базы знаний"
      : sidebarZone === "tags"
        ? "Теги"
        : activeZone.kind === "tag"
          ? formatTagHash(activeZone.tag)
          : (activeKbName ?? "Все источники");

  function handleUploaded(created: Source) {
    setClientSourceId(created.id);
    selectSource(created.id);
    setSidebarZone("src");
  }

  function handleOpenSource(item: Source) {
    if (item.id.startsWith("src-upload-")) {
      setClientSourceId(item.id);
      selectSource(item.id);
      return;
    }
    setClientSourceId(null);
    router.push(routes.source(item.id));
  }

  function commitNewKb() {
    const trimmed = newKbName.trim();
    if (trimmed) {
      createKb(trimmed);
    }
    setAddingKb(false);
    setNewKbName("");
  }

  function commitNewTag() {
    const trimmed = newTagName.trim();
    if (trimmed) {
      createTag(trimmed);
    }
    setAddingTag(false);
    setNewTagName("");
  }

  function commitRename() {
    if (!renaming) return;
    const trimmed = renameValue.trim();
    if (trimmed) {
      if (renaming.kind === "kb") {
        renameKb(renaming.id, trimmed);
      } else {
        renameTag(renaming.id, trimmed);
      }
    }
    setRenaming(null);
    setRenameValue("");
  }

  return (
    <div
      className={cn(
        "flex h-full min-h-0 min-w-0 flex-1 overflow-hidden bg-surface",
        className
      )}
    >
      {sidebarOpen && railSection === "sources" ? (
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
          zones={
            <SidebarZones aria-label="Разделы источников">
              <SidebarZoneTab
                icon="database"
                label="Базы знаний"
                active={sidebarZone === "bases"}
                onClick={() => setSidebarZone("bases")}
              />
              <SidebarZoneTab
                icon="hash"
                label="Теги"
                active={sidebarZone === "tags"}
                onClick={() => setSidebarZone("tags")}
              />
              <SidebarZoneTab
                icon="list"
                label="Все источники"
                active={sidebarZone === "src"}
                onClick={() => {
                  setSidebarZone("src");
                  setActiveZone({ kind: "all" });
                }}
              />
            </SidebarZones>
          }
          paneHead={
            <SidebarPaneHead>
              <span className="truncate">{paneTitle}</span>
              <span className="flex items-center gap-[var(--space-0-5)]">
                {sidebarZone === "src" ? (
                  <>
                    <Menu>
                      <MenuTrigger
                        render={
                          <IconButton size="sm" label="Фильтр" tooltip="Фильтр">
                            <Icon name="funnel" size="md" />
                            {hasActiveFilterDot ? (
                              <span
                                aria-hidden="true"
                                className="absolute top-[var(--space-1)] right-[var(--space-1)] size-[var(--space-1-5)] rounded-pill bg-wait shadow-[0_0_0_var(--focus-ring)_var(--bg)]"
                              />
                            ) : null}
                          </IconButton>
                        }
                      />
                      <MenuContent align="end" className="w-[var(--popover-w)]">
                        {SORT_OPTIONS.map((opt) => (
                          <MenuItem
                            key={opt.value}
                            onClick={() => setSourceSort(opt.value)}
                          >
                            <Icon name="arrow-up-down" size="md" aria-hidden />
                            <span className="flex-1">{opt.label}</span>
                            {sourceSort === opt.value ? (
                              <Icon name="check" size="md" aria-hidden />
                            ) : null}
                          </MenuItem>
                        ))}
                        <MenuSeparator />
                        {KIND_OPTIONS.map((opt) => (
                          <MenuItem
                            key={opt.value}
                            onClick={() => setSourceKindFilter(opt.value)}
                          >
                            <Icon name="layers" size="md" aria-hidden />
                            <span className="flex-1">{opt.label}</span>
                            {sourceKindFilter === opt.value ? (
                              <Icon name="check" size="md" aria-hidden />
                            ) : null}
                          </MenuItem>
                        ))}
                        <MenuSeparator />
                        {STATUS_OPTIONS.map((opt) => (
                          <MenuItem
                            key={opt.key}
                            onClick={() => toggleSourceStatusFilter(opt.key)}
                          >
                            <Icon name="circle-alert" size="md" aria-hidden />
                            <span className="flex-1">{opt.label}</span>
                            {sourceStatusFilter[opt.key] ? (
                              <Icon name="check" size="md" aria-hidden />
                            ) : null}
                          </MenuItem>
                        ))}
                      </MenuContent>
                    </Menu>
                    <IconButton
                      size="sm"
                      label="Добавить источники"
                      tooltip="Добавить источники · Ctrl + U"
                      onClick={() => setUploadModalOpen(true)}
                    >
                      <Icon name="plus" size="md" />
                    </IconButton>
                  </>
                ) : sidebarZone === "bases" ? (
                  <>
                    <Menu>
                      <MenuTrigger
                        render={
                          <IconButton
                            size="sm"
                            label="Сортировка"
                            tooltip="Сортировка"
                          >
                            <Icon name="arrow-up-down" size="md" />
                            {kbSort === "count" ? (
                              <span
                                aria-hidden="true"
                                className="absolute top-[var(--space-1)] right-[var(--space-1)] size-[var(--space-1-5)] rounded-pill bg-wait shadow-[0_0_0_var(--focus-ring)_var(--bg)]"
                              />
                            ) : null}
                          </IconButton>
                        }
                      />
                      <MenuContent align="end">
                        <MenuItem onClick={() => setKbSort("name")}>
                          <Icon name="arrow-down-a-z" size="md" aria-hidden />
                          <span className="flex-1">По имени</span>
                          {kbSort === "name" ? (
                            <Icon name="check" size="md" aria-hidden />
                          ) : null}
                        </MenuItem>
                        <MenuItem onClick={() => setKbSort("count")}>
                          <Icon name="arrow-down-1-0" size="md" aria-hidden />
                          <span className="flex-1">По количеству</span>
                          {kbSort === "count" ? (
                            <Icon name="check" size="md" aria-hidden />
                          ) : null}
                        </MenuItem>
                      </MenuContent>
                    </Menu>
                    <IconButton
                      size="sm"
                      label="Новая база"
                      tooltip="Новая база"
                      onClick={() => {
                        setAddingKb(true);
                        setNewKbName("");
                      }}
                    >
                      <Icon name="plus" size="md" />
                    </IconButton>
                  </>
                ) : (
                  <>
                    <Menu>
                      <MenuTrigger
                        render={
                          <IconButton
                            size="sm"
                            label="Сортировка"
                            tooltip="Сортировка"
                          >
                            <Icon name="arrow-up-down" size="md" />
                            {tagSort === "count" ? (
                              <span
                                aria-hidden="true"
                                className="absolute top-[var(--space-1)] right-[var(--space-1)] size-[var(--space-1-5)] rounded-pill bg-wait shadow-[0_0_0_var(--focus-ring)_var(--bg)]"
                              />
                            ) : null}
                          </IconButton>
                        }
                      />
                      <MenuContent align="end">
                        <MenuItem onClick={() => setTagSort("name")}>
                          <Icon name="arrow-down-a-z" size="md" aria-hidden />
                          <span className="flex-1">По имени</span>
                          {tagSort === "name" ? (
                            <Icon name="check" size="md" aria-hidden />
                          ) : null}
                        </MenuItem>
                        <MenuItem onClick={() => setTagSort("count")}>
                          <Icon name="arrow-down-1-0" size="md" aria-hidden />
                          <span className="flex-1">По количеству</span>
                          {tagSort === "count" ? (
                            <Icon name="check" size="md" aria-hidden />
                          ) : null}
                        </MenuItem>
                      </MenuContent>
                    </Menu>
                    <IconButton
                      size="sm"
                      label="Новый тег"
                      tooltip="Новый тег"
                      onClick={() => {
                        setAddingTag(true);
                        setNewTagName("");
                      }}
                    >
                      <Icon name="plus" size="md" />
                    </IconButton>
                  </>
                )}
              </span>
            </SidebarPaneHead>
          }
        >
          {sidebarZone === "bases" ? (
            <>
              {addingKb ? (
                <div className="flex h-[var(--row-h)] items-center gap-[var(--space-2)] rounded-sm bg-surface px-[var(--space-2)] shadow-[inset_0_0_0_var(--check-border)_var(--accent)]">
                  <Icon
                    name="database"
                    size="md"
                    className="shrink-0 text-subtle"
                  />
                  <input
                    autoFocus
                    value={newKbName}
                    aria-label="Название базы"
                    placeholder="Название базы"
                    onChange={(event) => setNewKbName(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Escape") {
                        setAddingKb(false);
                        setNewKbName("");
                      } else if (event.key === "Enter") {
                        event.preventDefault();
                        commitNewKb();
                      }
                    }}
                    onBlur={commitNewKb}
                    className="min-w-0 flex-1 border-0 bg-transparent text-[length:var(--text-base)] text-ink outline-none"
                  />
                </div>
              ) : null}

              {sortedKnowledgeBases.map((kb) => {
                const isEditing =
                  renaming?.kind === "kb" && renaming.id === kb.id;
                if (isEditing) {
                  return (
                    <div
                      key={kb.id}
                      className="flex h-[var(--row-h)] items-center gap-[var(--space-2)] rounded-sm bg-surface px-[var(--space-2)] shadow-[inset_0_0_0_var(--check-border)_var(--accent)]"
                    >
                      <Icon
                        name="database"
                        size="md"
                        className="shrink-0 text-subtle"
                      />
                      <input
                        autoFocus
                        value={renameValue}
                        aria-label="Название базы"
                        onChange={(event) => setRenameValue(event.target.value)}
                        onKeyDown={(event) => {
                          if (event.key === "Escape") {
                            setRenaming(null);
                          } else if (event.key === "Enter") {
                            event.preventDefault();
                            commitRename();
                          }
                        }}
                        onBlur={commitRename}
                        className="min-w-0 flex-1 border-0 bg-transparent text-[length:var(--text-base)] text-ink outline-none"
                      />
                    </div>
                  );
                }

                const isSelected =
                  activeZone.kind === "kb" && activeZone.kbId === kb.id;
                const count = countSourcesInKnowledgeBase(sources, kb.id);

                return (
                  <ListRow
                    key={kb.id}
                    active={isSelected}
                    leading={
                      <Icon
                        name="database"
                        size="md"
                        className="shrink-0 text-subtle"
                      />
                    }
                    title={kb.name}
                    meta={count}
                    onClick={() => {
                      if (isSelected) {
                        setActiveZone({ kind: "all" });
                      } else {
                        setActiveZone({ kind: "kb", kbId: kb.id });
                        setSidebarZone("src");
                      }
                    }}
                    actions={
                      <Menu>
                        <MenuTrigger
                          render={
                            <IconButton
                              size="sm"
                              label={`Действия с базой «${kb.name}»`}
                              tooltip={false}
                            >
                              <Icon name="ellipsis" size="md" />
                            </IconButton>
                          }
                        />
                        <MenuContent align="end">
                          <MenuItem
                            onClick={() =>
                              showToast(
                                `База «${kb.name}» добавлена в папку «ML-курсовая»`
                              )
                            }
                          >
                            <Icon name="folder" size="md" aria-hidden />
                            Добавить в папку
                          </MenuItem>
                          <MenuItem
                            onClick={() => {
                              setRenaming({ kind: "kb", id: kb.id });
                              setRenameValue(kb.name);
                            }}
                          >
                            <Icon name="pencil" size="md" aria-hidden />
                            Переименовать
                          </MenuItem>
                          <MenuItem onClick={() => duplicateKb(kb.id)}>
                            <Icon name="copy" size="md" aria-hidden />
                            Дублировать
                          </MenuItem>
                          <MenuSeparator />
                          <MenuItem
                            className="text-danger"
                            onClick={() => {
                              if (isSelected) {
                                setActiveZone({ kind: "all" });
                              }
                              deleteKb(kb.id);
                            }}
                          >
                            <Icon name="trash-2" size="md" aria-hidden />
                            Удалить базу
                          </MenuItem>
                        </MenuContent>
                      </Menu>
                    }
                  />
                );
              })}

              {sortedKnowledgeBases.length === 0 ? (
                <SidebarEmpty>Баз знаний пока нет</SidebarEmpty>
              ) : null}
            </>
          ) : sidebarZone === "tags" ? (
            <>
              {addingTag ? (
                <div className="flex h-[var(--row-h)] items-center gap-[var(--space-2)] rounded-sm bg-surface px-[var(--space-2)] shadow-[inset_0_0_0_var(--check-border)_var(--tag)]">
                  <span className="w-[var(--icon-md)] flex-none text-center text-tag">
                    #
                  </span>
                  <input
                    autoFocus
                    value={newTagName}
                    aria-label="Название тега"
                    placeholder="Название тега"
                    onChange={(event) => setNewTagName(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Escape") {
                        setAddingTag(false);
                        setNewTagName("");
                      } else if (event.key === "Enter") {
                        event.preventDefault();
                        commitNewTag();
                      }
                    }}
                    onBlur={commitNewTag}
                    className="min-w-0 flex-1 border-0 bg-transparent text-[length:var(--text-base)] text-ink outline-none"
                  />
                </div>
              ) : null}

              {sortedTags.map((tag) => {
                const isEditing =
                  renaming?.kind === "tag" && renaming.id === tag.name;
                if (isEditing) {
                  return (
                    <div
                      key={tag.id}
                      className="flex h-[var(--row-h)] items-center gap-[var(--space-2)] rounded-sm bg-surface px-[var(--space-2)] shadow-[inset_0_0_0_var(--check-border)_var(--tag)]"
                    >
                      <span className="w-[var(--icon-md)] flex-none text-center text-tag">
                        #
                      </span>
                      <input
                        autoFocus
                        value={renameValue}
                        aria-label="Название тега"
                        onChange={(event) => setRenameValue(event.target.value)}
                        onKeyDown={(event) => {
                          if (event.key === "Escape") {
                            setRenaming(null);
                          } else if (event.key === "Enter") {
                            event.preventDefault();
                            commitRename();
                          }
                        }}
                        onBlur={commitRename}
                        className="min-w-0 flex-1 border-0 bg-transparent text-[length:var(--text-base)] text-ink outline-none"
                      />
                    </div>
                  );
                }

                const isSelected =
                  activeZone.kind === "tag" && activeZone.tag === tag.name;
                const count = countSourcesByTag(sources, tag.name);

                return (
                  <ListRow
                    key={tag.id}
                    active={isSelected}
                    leading={
                      <Icon
                        name="hash"
                        size="md"
                        className="shrink-0 text-tag"
                      />
                    }
                    title={tag.name}
                    meta={count}
                    onClick={() => {
                      if (isSelected) {
                        setActiveZone({ kind: "all" });
                      } else {
                        setActiveZone({ kind: "tag", tag: tag.name });
                        setSidebarZone("src");
                      }
                    }}
                    actions={
                      <Menu>
                        <MenuTrigger
                          render={
                            <IconButton
                              size="sm"
                              label={`Действия с тегом ${formatTagHash(tag.name)}`}
                              tooltip={false}
                            >
                              <Icon name="ellipsis" size="md" />
                            </IconButton>
                          }
                        />
                        <MenuContent align="end">
                          <MenuItem
                            onClick={() => {
                              setRenaming({ kind: "tag", id: tag.name });
                              setRenameValue(tag.name);
                            }}
                          >
                            <Icon name="pencil" size="md" aria-hidden />
                            Переименовать
                          </MenuItem>
                          <MenuSeparator />
                          <MenuItem
                            className="text-danger"
                            onClick={() => {
                              if (isSelected) {
                                setActiveZone({ kind: "all" });
                              }
                              removeTag(tag.name);
                            }}
                          >
                            <Icon name="trash-2" size="md" aria-hidden />
                            Удалить тег
                          </MenuItem>
                        </MenuContent>
                      </Menu>
                    }
                  />
                );
              })}

              {sortedTags.length === 0 ? (
                <SidebarEmpty>Тегов пока нет</SidebarEmpty>
              ) : null}
            </>
          ) : filteredSources.length === 0 ? (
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
                        <MenuItem
                          onClick={() =>
                            showToast(`Новый чат с источником «${item.name}»`)
                          }
                        >
                          <Icon name="chat" size="md" aria-hidden />
                          Спросить в новом чате
                        </MenuItem>
                        <MenuItem onClick={() => setSettingsSourceId(item.id)}>
                          <Icon
                            name="sliders-horizontal"
                            size="md"
                            aria-hidden
                          />
                          Настройки источника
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
