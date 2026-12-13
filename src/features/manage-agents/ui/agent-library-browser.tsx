"use client";

import { useQuery } from "@tanstack/react-query";

import {
  AgentCard,
  AgentGlyph,
  countEnabledPermissions,
  describeEnabledPermissions,
  libraryAgentsQueryOptions,
  type LibraryAgentItem,
} from "@/entities/agent";
import { formatTagHash } from "@/entities/source";
import { useAgentMutations } from "@/features/manage-agents/api/mutations";
import {
  collectLibraryCategories,
  collectLibraryTags,
  filterLibraryAgents,
  useManageAgentsStore,
  type LibrarySortOption,
} from "@/features/manage-agents/model/store";
import { Button } from "@/shared/ui/button";
import { Chip } from "@/shared/ui/chip";
import { Dialog, DialogSheet, DialogTitle } from "@/shared/ui/dialog";
import { Icon } from "@/shared/ui/icon";
import { IconButton } from "@/shared/ui/icon-button";
import { SearchField } from "@/shared/ui/search-field";
import { SegmentedControl } from "@/shared/ui/segmented-control";

const SORT_OPTIONS: readonly { value: LibrarySortOption; label: string }[] = [
  { value: "pop", label: "Популярные" },
  { value: "new", label: "Новые" },
  { value: "name", label: "По имени" },
];

export interface AgentLibraryBrowserProps {
  onInstalled?: (agentId: string) => void;
}

/**
 * Каталог библиотеки агентов: поиск, фильтры по категориям и плоским `#тегам`,
 * карточки `AgentCard`, боковая панель предпросмотра (`DialogSheet`) и установка в «Мои агенты».
 */
export function AgentLibraryBrowser({ onInstalled }: AgentLibraryBrowserProps) {
  const libraryQuery = useManageAgentsStore((state) => state.libraryQuery);
  const libraryCategory = useManageAgentsStore(
    (state) => state.libraryCategory
  );
  const libraryTag = useManageAgentsStore((state) => state.libraryTag);
  const librarySort = useManageAgentsStore((state) => state.librarySort);
  const libraryPreviewAgentId = useManageAgentsStore(
    (state) => state.libraryPreviewAgentId
  );

  const setLibraryQuery = useManageAgentsStore(
    (state) => state.setLibraryQuery
  );
  const setLibraryCategory = useManageAgentsStore(
    (state) => state.setLibraryCategory
  );
  const setLibraryTag = useManageAgentsStore((state) => state.setLibraryTag);
  const setLibrarySort = useManageAgentsStore((state) => state.setLibrarySort);
  const openLibraryPreview = useManageAgentsStore(
    (state) => state.openLibraryPreview
  );

  const { data: items = [] } = useQuery(libraryAgentsQueryOptions());
  const { installLibraryAgent } = useAgentMutations();

  const categories = collectLibraryCategories(items);
  const tags = collectLibraryTags(items);
  const visibleItems = filterLibraryAgents(items, {
    query: libraryQuery,
    category: libraryCategory,
    tag: libraryTag,
    sort: librarySort,
  });

  const previewAgent: LibraryAgentItem | null =
    items.find((item) => item.id === libraryPreviewAgentId) ?? null;

  function handleInstall(item: LibraryAgentItem) {
    const installed = installLibraryAgent(item);
    openLibraryPreview(null);
    onInstalled?.(installed.id);
  }

  return (
    <div className="flex flex-col gap-[var(--space-4)]">
      <div className="flex flex-wrap items-center gap-[var(--space-3)]">
        <SearchField
          label="Поиск агентов в библиотеке"
          placeholder="Найти агента по названию, описанию или автору…"
          value={libraryQuery}
          onChange={(event) => setLibraryQuery(event.target.value)}
          className="min-w-[var(--popover-w)] flex-1"
        />
        <SegmentedControl
          label="Сортировка каталога"
          options={SORT_OPTIONS}
          value={librarySort}
          onValueChange={setLibrarySort}
        />
      </div>

      <div className="flex flex-wrap items-center gap-[var(--space-1-5)]">
        {categories.map((category) => {
          const active = libraryCategory === category.name;
          return (
            <button
              key={category.name}
              type="button"
              aria-pressed={active}
              onClick={() => setLibraryCategory(active ? "Все" : category.name)}
              className={
                active
                  ? "inline-flex h-[var(--tile-24)] cursor-pointer items-center gap-[var(--space-1)] rounded-pill border-0 bg-selected px-[var(--space-2-5)] text-[length:var(--text-xs)] font-medium text-ink"
                  : "inline-flex h-[var(--tile-24)] cursor-pointer items-center gap-[var(--space-1)] rounded-pill border border-line bg-surface px-[var(--space-2-5)] text-[length:var(--text-xs)] text-muted hover:bg-hover hover:text-ink"
              }
            >
              <span>{category.name}</span>
              <span className="text-subtle tabular-nums">{category.count}</span>
            </button>
          );
        })}
      </div>

      {tags.length > 0 ? (
        <div className="flex flex-wrap items-center gap-[var(--space-1-5)]">
          {tags.map((tag) => {
            const active = libraryTag === tag;
            return (
              <button
                key={tag}
                type="button"
                aria-pressed={active}
                onClick={() => setLibraryTag(active ? null : tag)}
                className={
                  active
                    ? "inline-flex h-[var(--tile-24)] cursor-pointer items-center rounded-pill border-0 bg-tag-tint px-[var(--space-2)] text-[length:var(--text-xs)] font-medium text-tag"
                    : "inline-flex h-[var(--tile-24)] cursor-pointer items-center rounded-pill border border-line bg-surface px-[var(--space-2)] text-[length:var(--text-xs)] text-subtle hover:bg-hover hover:text-ink"
                }
              >
                {formatTagHash(tag)}
              </button>
            );
          })}
        </div>
      ) : null}

      {visibleItems.length === 0 ? (
        <p className="m-0 rounded-lg border border-line bg-surface p-[var(--space-4)] text-[length:var(--text-sm)] text-subtle">
          По вашему запросу агенты не нашлись
        </p>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(var(--sidebar-w),1fr))] gap-[var(--space-3)]">
          {visibleItems.map((item) => (
            <AgentCard
              key={item.id}
              as="button"
              name={item.name}
              author={item.author}
              official={item.official}
              avatar={<AgentGlyph icon={item.icon} size="md" />}
              badge={item.installedAgentId ? "Добавлен" : null}
              role={item.description}
              model={item.model.auto ? "Auto" : item.model.modelId}
              isAuto={item.model.auto}
              toolsCount={countEnabledPermissions(item.permissions)}
              toolsTip={describeEnabledPermissions(item.permissions)}
              copiesCount={item.copiesCount}
              actionLabel="Открыть"
              onClick={() => openLibraryPreview(item.id)}
            />
          ))}
        </div>
      )}

      <Dialog
        open={previewAgent !== null}
        onOpenChange={(open) => {
          if (!open) openLibraryPreview(null);
        }}
      >
        <DialogSheet className="w-[var(--modal-md-w)] p-[var(--space-5)]">
          {previewAgent ? (
            <div className="flex h-full flex-col gap-[var(--space-4)]">
              <div className="flex items-start justify-between gap-[var(--space-3)]">
                <div className="flex min-w-0 items-center gap-[var(--space-3)]">
                  <AgentGlyph icon={previewAgent.icon} size="lg" />
                  <div className="min-w-0">
                    <DialogTitle className="truncate">
                      {previewAgent.name}
                    </DialogTitle>
                    <div className="text-[length:var(--text-xs)] text-subtle">
                      {`${previewAgent.author} · v${previewAgent.version}`}
                    </div>
                  </div>
                </div>
                <IconButton
                  size="sm"
                  label="Закрыть"
                  tooltip={false}
                  onClick={() => openLibraryPreview(null)}
                >
                  <Icon name="close" size="sm" />
                </IconButton>
              </div>

              <p className="m-0 text-[length:var(--text-sm)] leading-[var(--leading-normal)] text-ink-body">
                {previewAgent.description}
              </p>

              {previewAgent.tags.length > 0 ? (
                <div className="flex flex-wrap gap-[var(--space-1-5)]">
                  {previewAgent.tags.map((tag) => (
                    <Chip key={tag} variant="tag">
                      {formatTagHash(tag)}
                    </Chip>
                  ))}
                </div>
              ) : null}

              <div className="flex flex-1 flex-col gap-[var(--space-1-5)] overflow-y-auto">
                <span className="text-[length:var(--text-xs)] font-medium text-muted">
                  Инструкция
                </span>
                <pre className="m-0 rounded-lg border border-line bg-bg p-[var(--space-3)] font-sans text-[length:var(--text-sm)] leading-[var(--leading-normal)] whitespace-pre-wrap text-ink">
                  {previewAgent.instruction}
                </pre>
              </div>

              <div className="flex items-center justify-end gap-[var(--space-2)] border-t border-line pt-[var(--space-3)]">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => openLibraryPreview(null)}
                >
                  Закрыть
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleInstall(previewAgent)}
                >
                  {previewAgent.installedAgentId
                    ? "Скопировать ещё раз"
                    : "Добавить в Мои агенты"}
                </Button>
              </div>
            </div>
          ) : null}
        </DialogSheet>
      </Dialog>
    </div>
  );
}
