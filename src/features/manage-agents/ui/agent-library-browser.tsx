"use client";

import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";

import {
  AgentCard,
  AgentGlyph,
  countEnabledPermissions,
  describeEnabledPermissions,
  libraryAgentsQueryOptions,
  type LibraryAgentItem,
} from "@/entities/agent";
import {
  filterLibraryAgents,
  useManageAgentsStore,
  type LibrarySortOption,
} from "@/features/manage-agents/model/store";
import { routes } from "@/shared/config/routes";
import { cn } from "@/shared/lib/utils";
import { buttonVariants } from "@/shared/ui/button";
import { Icon } from "@/shared/ui/icon";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/shared/ui/menu";
import { SegmentedControl } from "@/shared/ui/segmented-control";

type LibraryTab = "tpl" | "com" | "mine";

const SORT_OPTIONS: readonly { value: LibrarySortOption; label: string }[] = [
  { value: "pop", label: "Популярные" },
  { value: "new", label: "Новые" },
  { value: "name", label: "По названию" },
];

const SYSTEM_CATEGORY_GROUPS: readonly (readonly [
  string,
  readonly string[],
])[] = [
  [
    "Учёба и наука",
    ["Исследование", "Учёба", "Проверка", "Математика", "Иностранные языки"],
  ],
  ["Текст", ["Письмо", "Перевод", "Презентации", "Креатив"]],
  ["Данные и техника", ["Данные и код", "Программирование"]],
  ["Предметные", ["Право", "Экономика", "Медицина"]],
  ["Прочее", ["Карьера", "Общие"]],
];

const TOP_CATEGORY_LIMIT = 5;

const FRESH_AGENT_IDS = new Set(["l1", "l4", "l9"]);

const MODEL_DISPLAY_NAMES: Readonly<Record<string, string>> = {
  "sonnet-5.5": "Claude Sonnet 5.5",
  "opus-5.5": "Claude Opus 5.5",
  "haiku-4.5": "Claude Haiku 4.5",
};

function matchesLibraryTab(item: LibraryAgentItem, tab: LibraryTab): boolean {
  if (tab === "tpl") return item.official;
  if (tab === "mine") return Boolean(item.isOwn);
  return !item.official && !item.isOwn;
}

export interface AgentLibraryBrowserProps {
  onSelectAgent: (agentId: string) => void;
}

/**
 * Каталог библиотеки агентов (`AgentLibrary.dc.html@37f6649`):
 * поиск, 3-вкладочный `SegmentedControl` («Шаблоны» / «Сообщество» / «Мои публикации»),
 * сортировка в меню, топ-5 категорий + «Ещё N» с поиском и 3-колоночная сетка `AgentCard`.
 */
export function AgentLibraryBrowser({
  onSelectAgent,
}: AgentLibraryBrowserProps) {
  const libraryQuery = useManageAgentsStore((state) => state.libraryQuery);
  const libraryCategory = useManageAgentsStore(
    (state) => state.libraryCategory
  );
  const librarySort = useManageAgentsStore((state) => state.librarySort);

  const setLibraryQuery = useManageAgentsStore(
    (state) => state.setLibraryQuery
  );
  const setLibraryCategory = useManageAgentsStore(
    (state) => state.setLibraryCategory
  );
  const setLibrarySort = useManageAgentsStore((state) => state.setLibrarySort);

  const [activeTab, setActiveTab] = useState<LibraryTab>("tpl");
  const [moreOpen, setMoreOpen] = useState(false);
  const [moreQuery, setMoreQuery] = useState("");

  const { data: items = [] } = useQuery(libraryAgentsQueryOptions());

  const tplCount = items.filter((item) =>
    matchesLibraryTab(item, "tpl")
  ).length;
  const comCount = items.filter((item) =>
    matchesLibraryTab(item, "com")
  ).length;
  const mineCount = items.filter((item) =>
    matchesLibraryTab(item, "mine")
  ).length;

  const itemsInTab = items.filter((item) => matchesLibraryTab(item, activeTab));
  const visibleItems = filterLibraryAgents(itemsInTab, {
    query: libraryQuery,
    category: libraryCategory,
    sort: librarySort,
  });

  const countByCategory = (category: string) =>
    itemsInTab.filter((item) => item.category === category).length;

  const usedCategories = SYSTEM_CATEGORY_GROUPS.flatMap((group) => group[1])
    .filter((category) => countByCategory(category) > 0)
    .sort((a, b) => countByCategory(b) - countByCategory(a));

  const topCategories = usedCategories.slice(0, TOP_CATEGORY_LIMIT);
  const hasMoreCategories = usedCategories.length > TOP_CATEGORY_LIMIT;
  const hiddenCategoryActive =
    libraryCategory !== "Все" && !topCategories.includes(libraryCategory);

  const normalizedMoreQuery = moreQuery.trim().toLowerCase();
  const moreGroups = SYSTEM_CATEGORY_GROUPS.map(([title, categories]) => ({
    title,
    items: categories
      .filter(
        (category) =>
          !normalizedMoreQuery ||
          category.toLowerCase().includes(normalizedMoreQuery)
      )
      .map((category) => ({
        name: category,
        count: countByCategory(category),
        selected: libraryCategory === category,
      })),
  })).filter((group) => group.items.length > 0);

  const activeSortLabel =
    SORT_OPTIONS.find((option) => option.value === librarySort)?.label ??
    "Популярные";

  function handleTabChange(nextTab: LibraryTab) {
    setActiveTab(nextTab);
    setLibraryCategory("Все");
    setMoreOpen(false);
    setMoreQuery("");
  }

  function handlePickCategory(category: string) {
    setLibraryCategory(category);
    setMoreOpen(false);
    setMoreQuery("");
  }

  function handleResetFilters() {
    setLibraryQuery("");
    setLibraryCategory("Все");
  }

  return (
    <div className="mx-auto flex w-full max-w-[var(--catalog-w)] flex-col gap-[var(--space-5)] px-[var(--space-12)] pt-[var(--space-8)] pb-[var(--space-10)] max-md:px-[var(--space-4)] max-md:pt-[var(--space-5)] max-md:pb-[var(--space-8)]">
      <div className="flex items-center gap-[var(--space-3)] max-sm:flex-wrap">
        <h1 className="m-0 flex-1 text-doc-title text-ink">
          Библиотека агентов
        </h1>
        <Link
          href={routes.agents}
          className={buttonVariants({ variant: "primary" })}
        >
          <Icon name="plus" size="md" aria-hidden />
          <span>Новый агент</span>
        </Link>
      </div>

      <div className="flex flex-col gap-[var(--space-3)]">
        <div className="flex items-center gap-[var(--space-3)] max-lg:flex-wrap">
          <div className="flex h-[var(--row-h)] flex-[0_1_var(--chat-panel-w)] items-center gap-[var(--space-2)] rounded-card border border-line-control bg-surface px-[var(--space-3)] max-lg:flex-1 max-lg:basis-full">
            <Icon name="search" size="md" className="shrink-0 text-subtle" />
            <input
              type="search"
              aria-label="Поиск агентов в библиотеке"
              placeholder="Название, задача или автор"
              value={libraryQuery}
              onChange={(event) => setLibraryQuery(event.target.value)}
              className="min-w-0 flex-1 border-0 bg-transparent font-[inherit] text-[length:var(--text-base)] text-ink outline-none placeholder:text-faint"
            />
            {libraryQuery ? (
              <button
                type="button"
                aria-label="Очистить"
                onClick={() => setLibraryQuery("")}
                className="inline-flex size-[var(--seg-h)] shrink-0 cursor-pointer items-center justify-center rounded-pill border-0 bg-hover p-0 text-muted hover:text-ink"
              >
                <Icon name="close" size="sm" aria-hidden />
              </button>
            ) : null}
          </div>

          <SegmentedControl
            label="Раздел библиотеки"
            value={activeTab}
            onValueChange={handleTabChange}
            className="w-[calc(var(--sidebar-w)+var(--space-12))] flex-none max-sm:w-full"
            options={[
              { value: "tpl", label: "Шаблоны", count: tplCount },
              { value: "com", label: "Сообщество", count: comCount },
              { value: "mine", label: "Мои публикации", count: mineCount },
            ]}
          />

          <div className="ml-auto max-sm:ml-0">
            <Menu>
              <MenuTrigger
                render={
                  <button
                    type="button"
                    aria-label={`Сортировка: ${activeSortLabel}`}
                    className="box-border inline-flex h-[var(--control-md)] cursor-pointer items-center justify-center gap-[var(--space-1)] rounded-pill border border-transparent bg-transparent px-[var(--space-2-5)] font-[inherit] text-[length:var(--text-xs)] leading-[var(--leading-snug)] font-medium text-muted hover:bg-hover focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring)] focus-visible:outline-accent"
                  >
                    <Icon name="arrow-up-down" size="md" aria-hidden />
                    <span>{activeSortLabel}</span>
                    <Icon name="chevron-down" size="sm" aria-hidden />
                  </button>
                }
              />
              <MenuContent
                align="end"
                className="w-[calc(var(--popover-w)-var(--space-10))]"
              >
                {SORT_OPTIONS.map((option) => (
                  <MenuItem
                    key={option.value}
                    onClick={() => setLibrarySort(option.value)}
                  >
                    <span className="min-w-0 flex-1">{option.label}</span>
                    {librarySort === option.value ? (
                      <Icon
                        name="check"
                        size="sm"
                        className="text-accent-ink"
                        aria-hidden
                      />
                    ) : null}
                  </MenuItem>
                ))}
              </MenuContent>
            </Menu>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-[var(--space-1-5)]">
          <button
            type="button"
            aria-pressed={libraryCategory === "Все"}
            onClick={() => handlePickCategory("Все")}
            className={cn(
              "inline-flex h-[var(--seg-h)] cursor-pointer items-center gap-[var(--space-1-5)] rounded-pill border-0 px-[var(--space-3)] font-[inherit] text-[length:var(--text-xs)] leading-[var(--leading-snug)] font-medium",
              libraryCategory === "Все"
                ? "bg-ink text-on-ink"
                : "bg-fill text-muted hover:bg-hover hover:text-ink"
            )}
          >
            <span>Все</span>
            <span className="tabular-nums opacity-60">{itemsInTab.length}</span>
          </button>

          {topCategories.map((category) => {
            const active = libraryCategory === category;
            return (
              <button
                key={category}
                type="button"
                aria-pressed={active}
                onClick={() => handlePickCategory(active ? "Все" : category)}
                className={cn(
                  "inline-flex h-[var(--seg-h)] cursor-pointer items-center gap-[var(--space-1-5)] rounded-pill border-0 px-[var(--space-3)] font-[inherit] text-[length:var(--text-xs)] leading-[var(--leading-snug)] font-medium",
                  active
                    ? "bg-ink text-on-ink"
                    : "bg-fill text-muted hover:bg-hover hover:text-ink"
                )}
              >
                <span>{category}</span>
                <span className="tabular-nums opacity-60">
                  {countByCategory(category)}
                </span>
              </button>
            );
          })}

          {hasMoreCategories ? (
            <PopoverPrimitive.Root
              open={moreOpen}
              onOpenChange={(nextOpen) => {
                setMoreOpen(nextOpen);
                if (!nextOpen) setMoreQuery("");
              }}
            >
              <PopoverPrimitive.Trigger
                render={
                  <button
                    type="button"
                    aria-haspopup="listbox"
                    aria-expanded={moreOpen}
                    className={cn(
                      "inline-flex h-[var(--seg-h)] cursor-pointer items-center gap-[var(--space-1)] rounded-pill border-0 pr-[var(--space-2)] pl-[var(--space-3)] font-[inherit] text-[length:var(--text-xs)] leading-[var(--leading-snug)] font-medium",
                      hiddenCategoryActive
                        ? "bg-ink text-on-ink"
                        : "bg-fill text-muted hover:bg-hover hover:text-ink"
                    )}
                  >
                    <span>
                      {hiddenCategoryActive
                        ? libraryCategory
                        : `Ещё ${usedCategories.length - topCategories.length}`}
                    </span>
                    <Icon name="chevron-down" size="sm" aria-hidden />
                  </button>
                }
              />
              <PopoverPrimitive.Portal>
                <PopoverPrimitive.Positioner align="start" sideOffset={6}>
                  <PopoverPrimitive.Popup className="z-50 box-border flex w-[var(--popover-w)] flex-col overflow-hidden rounded-lg border border-line-strong bg-surface shadow-palette outline-none">
                    <div className="flex items-center gap-[var(--space-2)] border-b border-line px-[var(--space-3)] py-[var(--space-2)]">
                      <Icon
                        name="search"
                        size="md"
                        className="shrink-0 text-subtle"
                        aria-hidden
                      />
                      <input
                        type="search"
                        aria-label="Найти категорию"
                        placeholder="Найти категорию"
                        value={moreQuery}
                        onChange={(event) => setMoreQuery(event.target.value)}
                        className="min-w-0 flex-1 border-0 bg-transparent font-[inherit] text-[length:var(--text-sm)] text-ink outline-none placeholder:text-faint"
                      />
                    </div>
                    <div
                      role="listbox"
                      aria-label="Категории агентов"
                      className="max-h-[calc(var(--row-h)*7)] overflow-y-auto p-[var(--space-1-5)]"
                    >
                      {moreGroups.length > 0 ? (
                        moreGroups.map((group) => (
                          <div
                            key={group.title}
                            role="group"
                            aria-label={group.title}
                            className="flex flex-col"
                          >
                            <div
                              aria-hidden="true"
                              className="px-[var(--space-2)] py-[var(--space-1)] text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-faint"
                            >
                              {group.title}
                            </div>
                            {group.items.map((option) => (
                              <button
                                key={option.name}
                                type="button"
                                role="option"
                                aria-selected={option.selected}
                                disabled={option.count === 0}
                                onClick={() =>
                                  option.count > 0 &&
                                  handlePickCategory(option.name)
                                }
                                className={cn(
                                  "box-border flex h-[var(--row-h)] w-full cursor-pointer items-center gap-[var(--space-2)] rounded-sm border-0 bg-transparent px-[var(--space-2)] text-left font-[inherit] text-[length:var(--text-sm)] hover:bg-hover disabled:cursor-default disabled:hover:bg-transparent",
                                  option.count === 0 ? "text-faint" : "text-ink"
                                )}
                              >
                                <span className="min-w-0 flex-1 truncate">
                                  {option.name}
                                </span>
                                {option.count > 0 ? (
                                  <span className="text-[length:var(--text-xs)] text-subtle tabular-nums">
                                    {option.count}
                                  </span>
                                ) : null}
                                {option.selected ? (
                                  <Icon
                                    name="check"
                                    size="md"
                                    className="text-accent-ink"
                                    aria-hidden
                                  />
                                ) : null}
                              </button>
                            ))}
                          </div>
                        ))
                      ) : (
                        <div className="px-[var(--space-2)] py-[var(--space-3)] text-center text-[length:var(--text-xs)] text-subtle">
                          Такой категории нет
                        </div>
                      )}
                    </div>
                  </PopoverPrimitive.Popup>
                </PopoverPrimitive.Positioner>
              </PopoverPrimitive.Portal>
            </PopoverPrimitive.Root>
          ) : null}
        </div>
      </div>

      {visibleItems.length === 0 ? (
        <div className="py-[var(--space-10)] text-center text-[length:var(--text-base)] leading-[var(--leading-normal)] text-subtle">
          <span>Ничего не нашлось. </span>
          <button
            type="button"
            onClick={handleResetFilters}
            className="cursor-pointer border-0 bg-transparent p-0 font-[inherit] text-[length:var(--text-sm)] leading-[var(--leading-ui)] text-accent-ink hover:underline"
          >
            Сбросить фильтры
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-[var(--space-4)] max-lg:grid-cols-2 max-sm:grid-cols-1">
          {visibleItems.map((item) => {
            const badge = item.isOwn
              ? {
                  icon: <Icon name="globe" size="sm" aria-hidden />,
                  label: "ваш",
                }
              : item.installedAgentId
                ? {
                    icon: <Icon name="check" size="sm" aria-hidden />,
                    label: "у вас",
                  }
                : null;
            const modelNode = item.model.auto ? (
              <>
                <Icon name="quick-actions" size="md" aria-hidden />
                <span>Auto</span>
              </>
            ) : (
              (MODEL_DISPLAY_NAMES[item.model.modelId] ?? item.model.modelId)
            );
            return (
              <AgentCard
                key={item.id}
                as="button"
                name={item.name}
                author={item.author}
                official={item.official}
                avatar={<AgentGlyph icon={item.icon} size="lg" />}
                badge={badge}
                role={item.description}
                model={modelNode}
                isAuto={item.model.auto}
                toolsCount={countEnabledPermissions(item.permissions)}
                toolsTip={describeEnabledPermissions(item.permissions)}
                copiesCount={item.copiesCount}
                freshBadge={
                  FRESH_AGENT_IDS.has(item.id) ? "новая версия" : undefined
                }
                actionLabel="Открыть"
                onClick={() => onSelectAgent(item.id)}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
