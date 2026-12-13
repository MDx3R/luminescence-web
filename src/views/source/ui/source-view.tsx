"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useEffect, useState } from "react";

import {
  sourceLibraryQueryOptions,
  sourceQueryOptions,
  type Source,
} from "@/entities/source";
import {
  filterSourcesByZone,
  SourceUploadDialog,
  SourceViewerEditor,
  SourcesZonesPanel,
  useManageSourcesStore,
} from "@/features/manage-sources";
import { routes } from "@/shared/config/routes";
import { cn } from "@/shared/lib/utils";
import { Icon } from "@/shared/ui/icon";
import { RemovedScreen } from "@/shared/ui/removed-screen";
import { SearchField } from "@/shared/ui/search-field";
import { StatusIndicator } from "@/shared/ui/status-indicator";
import { useWorkspaceSidebarState } from "@/widgets/workspace-shell";

export interface SourceViewProps {
  sourceId: string;
  className?: string;
}

/**
 * Экран источника (3-зонная библиотека + редактор метаданных):
 * навигация по базам знаний, плоским `#тегам` и всем источникам,
 * загрузка mock-файлов, дублирование/удаление баз с Undo-тостом
 * и редактирование источника с индикатором `source-unsaved` и `Ctrl + S`.
 */
export function SourceView({ sourceId, className }: SourceViewProps) {
  // Клиентски загруженный mock-источник живёт в кеше TanStack Query без серверного маршрута.
  const [clientSourceId, setClientSourceId] = useState<string | null>(null);

  const { sidebarOpen, railSection, toggleSidebar } =
    useWorkspaceSidebarState();

  const activeZone = useManageSourcesStore((state) => state.activeZone);
  const searchQuery = useManageSourcesStore((state) => state.searchQuery);
  const setSearchQuery = useManageSourcesStore((state) => state.setSearchQuery);
  const selectSource = useManageSourcesStore((state) => state.selectSource);

  const activeSourceId = clientSourceId ?? sourceId;

  useEffect(() => {
    selectSource(activeSourceId);
  }, [selectSource, activeSourceId]);

  const { data: library, isLoading: isLibraryLoading } = useQuery(
    sourceLibraryQueryOptions()
  );
  const { data: sourceDetail, isLoading: isDetailLoading } = useQuery(
    sourceQueryOptions(sourceId)
  );

  const sources = library?.sources ?? [];
  const source =
    sources.find((item) => item.id === activeSourceId) ??
    (activeSourceId === sourceId ? (sourceDetail ?? null) : null);
  const isLoading = (isLibraryLoading || isDetailLoading) && !source;

  const filteredSources = filterSourcesByZone(sources, activeZone, searchQuery);

  function handleUploaded(created: Source) {
    setClientSourceId(created.id);
    selectSource(created.id);
  }

  return (
    <div
      className={cn(
        "flex h-full min-h-0 min-w-0 flex-1 overflow-hidden bg-surface",
        className
      )}
    >
      {sidebarOpen && railSection === "sources" ? (
        <aside
          aria-label="Библиотека источников"
          className="flex h-full w-[var(--sidebar-w)] shrink-0 flex-col border-r border-line bg-bg"
        >
          <div className="px-[var(--space-3)] pt-[var(--space-3)]">
            <SearchField
              label="Поиск источников"
              placeholder="Поиск источников…"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          </div>

          <SourcesZonesPanel />

          <div className="flex min-h-0 flex-1 flex-col border-t border-line">
            <div className="flex items-center justify-between px-[var(--space-4)] py-[var(--space-2)] text-[length:var(--text-xs)] font-medium text-subtle">
              <span>Источники</span>
              <span className="tabular-nums">{`${filteredSources.length}`}</span>
            </div>

            <nav
              aria-label="Список источников"
              className="flex min-h-0 flex-1 flex-col gap-[var(--space-0-5)] overflow-y-auto px-[var(--space-2)] pb-[var(--space-3)]"
            >
              {filteredSources.length === 0 ? (
                <p className="px-[var(--space-2)] py-[var(--space-4)] text-center text-[length:var(--text-xs)] text-subtle">
                  Источники не найдены
                </p>
              ) : (
                filteredSources.map((item) => {
                  const isCurrent = item.id === activeSourceId;
                  const isClientUpload = item.id.startsWith("src-upload-");
                  return (
                    <Link
                      key={item.id}
                      href={routes.source(item.id)}
                      aria-current={isCurrent ? "page" : undefined}
                      onClick={(event) => {
                        if (isClientUpload) {
                          event.preventDefault();
                          setClientSourceId(item.id);
                          selectSource(item.id);
                        } else {
                          setClientSourceId(null);
                        }
                      }}
                      className={cn(
                        "flex min-h-[var(--row-h)] items-center gap-[var(--space-2)] rounded-sm px-[var(--space-2)] text-ui-row no-underline focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring)] focus-visible:outline-accent",
                        isCurrent
                          ? "bg-selected font-medium text-ink"
                          : "text-muted hover:bg-hover hover:text-ink"
                      )}
                    >
                      <Icon
                        name="document"
                        size="md"
                        className="shrink-0 text-subtle"
                        aria-hidden
                      />
                      <span className="min-w-0 flex-1 truncate">
                        {item.name}
                      </span>
                      {item.status === "indexing" ? (
                        <StatusIndicator status="working" label="Индексация" />
                      ) : item.status === "error" ? (
                        <StatusIndicator status="error" label="Ошибка" />
                      ) : null}
                    </Link>
                  );
                })
              )}
            </nav>
          </div>
        </aside>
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
