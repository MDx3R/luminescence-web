"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import {
  ArrowUpDown,
  BookOpen,
  ChartColumn,
  ChevronDown,
  ChevronRight,
  Code,
  Copy,
  GraduationCap,
  Languages,
  MessageCircle,
  Pencil,
  Plus,
  Rocket,
  Scale,
  Search,
  Shield,
  Sparkles,
  Star,
  Target,
  X,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useId } from "react";

import { IconButton } from "@/components/ui/icon-button";
import {
  Menu,
  MenuContent,
  MenuRadioGroup,
  MenuRadioItem,
  MenuTrigger,
} from "@/components/ui/menu";
import {
  CATALOG_SECTIONS,
  CATALOG_SORTS,
  NEW_AGENT_NOTICE,
  buildCatalogFrame,
  formatCopies,
  isAutoModel,
  isCatalogSort,
  sortLabel,
  toolsTip,
  type AgentCatalogCard,
  type CatalogGlyph,
  type CatalogMore,
} from "@/features/library/agent-catalog";
import { libraryQueries } from "@/features/library/api";
import { cn } from "@/lib/utils";
import { useLibraryUiStore } from "@/stores/library-ui";
import { useToastStore } from "@/stores/toast";

const GLYPHS: Record<CatalogGlyph, LucideIcon> = {
  cap: GraduationCap,
  book: BookOpen,
  chart: ChartColumn,
  pen: Pencil,
  spark: Sparkles,
  target: Target,
  talk: MessageCircle,
  code: Code,
  shield: Shield,
  lang: Languages,
  law: Scale,
  star: Star,
  rocket: Rocket,
};

/**
 * Каталог библиотеки. Страница агента и окно обновления в начальном кадре
 * закрыты и сюда не входят: их графики и плашки просят цвета без токена.
 * Карточка остаётся в этом экране и не становится общим компонентом «Моих агентов».
 */
export function AgentCatalogScreen() {
  const { data: cards } = useSuspenseQuery(libraryQueries.agents());
  const section = useLibraryUiStore((state) => state.section);
  const query = useLibraryUiStore((state) => state.query);
  const category = useLibraryUiStore((state) => state.category);
  const sort = useLibraryUiStore((state) => state.sort);
  const sortOpen = useLibraryUiStore((state) => state.sortOpen);
  const moreOpen = useLibraryUiStore((state) => state.moreOpen);
  const categoryQuery = useLibraryUiStore((state) => state.categoryQuery);
  const setSection = useLibraryUiStore((state) => state.setSection);
  const setQuery = useLibraryUiStore((state) => state.setQuery);
  const clearQuery = useLibraryUiStore((state) => state.clearQuery);
  const toggleCategory = useLibraryUiStore((state) => state.toggleCategory);
  const showAll = useLibraryUiStore((state) => state.showAll);
  const pickCategory = useLibraryUiStore((state) => state.pickCategory);
  const setSort = useLibraryUiStore((state) => state.setSort);
  const setSortOpen = useLibraryUiStore((state) => state.setSortOpen);
  const setMoreOpen = useLibraryUiStore((state) => state.setMoreOpen);
  const setCategoryQuery = useLibraryUiStore((state) => state.setCategoryQuery);
  const closeMenus = useLibraryUiStore((state) => state.closeMenus);
  const resetFilters = useLibraryUiStore((state) => state.resetFilters);
  const showToast = useToastStore((state) => state.showToast);
  const frame = buildCatalogFrame(cards, {
    section,
    query,
    category,
    sort,
    categoryQuery,
  });

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMenus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [closeMenus]);

  return (
    <div className="h-full overflow-y-auto bg-background text-foreground">
      <div className="px-10 pt-[var(--row-h)] pb-10">
        <header className="flex items-center gap-3">
          <h1 className="min-w-0 flex-1 text-doc-title">Библиотека агентов</h1>
          <button
            type="button"
            onClick={() => showToast(NEW_AGENT_NOTICE, undefined, "bottom")}
            className="inline-flex h-[var(--row-h)] cursor-pointer items-center gap-1.5 rounded-md bg-foreground px-3 text-ui-row font-medium text-background"
          >
            <Plus aria-hidden className="size-[var(--icon-md)]" />
            Новый агент
          </button>
        </header>
        <div className="mt-5 flex items-center gap-3">
          <div className="flex h-[var(--row-h)] min-w-0 flex-1 items-center gap-2 rounded-md border border-input bg-surface px-3">
            <Search
              aria-hidden
              className="size-[var(--icon-md)] shrink-0 text-subtle-foreground"
            />
            <input
              aria-label="Поиск в библиотеке"
              value={query}
              placeholder="Название, задача или автор"
              onChange={(event) => setQuery(event.target.value)}
              className="min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-edge"
            />
            {query && (
              <IconButton label="Очистить" size="xs" onClick={clearQuery}>
                <X />
              </IconButton>
            )}
          </div>
          <div
            role="tablist"
            aria-label="Раздел библиотеки"
            className="flex shrink-0 gap-0.5 rounded-lg bg-separator p-0.5"
          >
            {CATALOG_SECTIONS.map((item) => (
              <SectionTab
                key={item.id}
                label={item.label}
                count={frame.counts[item.id]}
                selected={section === item.id}
                onSelect={() => setSection(item.id)}
              />
            ))}
          </div>
          <SortMenu
            sort={sort}
            open={sortOpen}
            onOpenChange={setSortOpen}
            onSort={(next) => {
              if (isCatalogSort(next)) setSort(next);
            }}
          />
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {frame.chips.map((chip) => (
            <button
              key={chip.label}
              type="button"
              aria-pressed={chip.selected}
              onClick={() =>
                chip.category === null
                  ? showAll()
                  : toggleCategory(chip.category)
              }
              className={`text-ui-row ${cn(
                "inline-flex h-[var(--seg-h)] cursor-pointer items-center rounded-full px-3",
                chip.selected
                  ? "bg-foreground text-background"
                  : "bg-separator text-muted-foreground hover:bg-active"
              )}`}
            >
              {chip.label}
              <span className="ml-1.5 tabular-nums">{chip.count}</span>
            </button>
          ))}
          {frame.more && (
            <CategoryMore
              more={frame.more}
              open={moreOpen}
              query={categoryQuery}
              onOpenChange={setMoreOpen}
              onQuery={setCategoryQuery}
              onPick={pickCategory}
            />
          )}
        </div>
        {frame.empty ? (
          <p className="py-10 text-center text-base text-subtle-foreground">
            Ничего не нашлось.{" "}
            <button
              type="button"
              onClick={resetFilters}
              className="cursor-pointer text-link"
            >
              Сбросить фильтры
            </button>
          </p>
        ) : (
          <ul className="mt-6 grid list-none grid-cols-3 gap-4 p-0">
            {frame.cards.map((card) => (
              <li key={card.id} className="min-w-0">
                <CatalogCard card={card} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function SectionTab({
  label,
  count,
  selected,
  onSelect,
}: {
  label: string;
  count: number;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={selected}
      onClick={onSelect}
      className={`text-ui-meta ${cn(
        "inline-flex h-[var(--seg-h)] cursor-pointer items-center justify-center rounded-md px-3",
        selected
          ? "bg-surface font-medium text-foreground shadow-hairline"
          : "text-muted-foreground hover:text-foreground"
      )}`}
    >
      {label}
      <span className="ml-1.5 tabular-nums">{count}</span>
    </button>
  );
}

function SortMenu({
  sort,
  open,
  onOpenChange,
  onSort,
}: {
  sort: (typeof CATALOG_SORTS)[number]["id"];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSort: (value: string) => void;
}) {
  return (
    <Menu open={open} onOpenChange={onOpenChange}>
      <MenuTrigger className="inline-flex h-[var(--control-md)] shrink-0 cursor-pointer items-center gap-1.5 rounded-pill px-2 text-ui-row text-muted-foreground hover:bg-hover">
        <ArrowUpDown aria-hidden className="size-[var(--icon-md)]" />
        {sortLabel(sort)}
        <ChevronDown aria-hidden className="size-[var(--icon-sm)]" />
      </MenuTrigger>
      <MenuContent aria-label="Сортировка" align="end">
        <MenuRadioGroup value={sort} onValueChange={onSort}>
          {CATALOG_SORTS.map((item) => (
            <MenuRadioItem key={item.id} value={item.id}>
              {item.label}
            </MenuRadioItem>
          ))}
        </MenuRadioGroup>
      </MenuContent>
    </Menu>
  );
}

function CategoryMore({
  more,
  open,
  query,
  onOpenChange,
  onQuery,
  onPick,
}: {
  more: CatalogMore;
  open: boolean;
  query: string;
  onOpenChange: (open: boolean) => void;
  onQuery: (query: string) => void;
  onPick: (category: string) => void;
}) {
  return (
    <div className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => onOpenChange(!open)}
        className={`text-ui-row ${cn(
          "inline-flex h-[var(--seg-h)] cursor-pointer items-center gap-1 rounded-full pr-2 pl-3",
          more.selected
            ? "bg-foreground text-background"
            : "bg-separator text-muted-foreground hover:bg-active"
        )}`}
      >
        {more.label}
        <ChevronDown aria-hidden className="size-[var(--icon-sm)]" />
      </button>
      {open && (
        <>
          <div
            className="fixed inset-0 z-dialog"
            onClick={() => onOpenChange(false)}
          />
          <div
            role="listbox"
            aria-label="Категории"
            className="absolute top-full left-0 z-popover mt-1 flex flex-col rounded-xl border border-border-strong bg-surface shadow-popover"
          >
            <label className="flex h-[var(--row-h)] items-center gap-2 border-b border-separator px-3">
              <Search
                aria-hidden
                className="size-[var(--icon-md)] shrink-0 text-edge"
              />
              <input
                autoFocus
                aria-label="Найти категорию"
                value={query}
                placeholder="Найти категорию"
                onChange={(event) => onQuery(event.target.value)}
                className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-edge"
              />
            </label>
            <div className="p-1">
              {more.empty ? (
                <p className="px-2 py-3 text-ui-row text-subtle-foreground">
                  Такой категории нет
                </p>
              ) : (
                more.groups.map((group) => (
                  <div key={group.title} className="py-1">
                    <div className="px-2 py-1 text-ui-meta font-medium text-subtle-foreground">
                      {group.title}
                    </div>
                    {group.items.map((item) => (
                      <button
                        key={item.category}
                        type="button"
                        role="option"
                        aria-selected={item.selected}
                        aria-disabled={item.disabled}
                        disabled={item.disabled}
                        onClick={() => onPick(item.category)}
                        className="flex h-[var(--row-h)] w-full cursor-pointer items-center gap-2 rounded-md px-2 text-left text-ui-row text-foreground enabled:hover:bg-hover disabled:cursor-default disabled:text-edge"
                      >
                        <span className="min-w-0 flex-1">{item.category}</span>
                        {item.count > 0 && (
                          <span className="text-ui-meta text-edge tabular-nums">
                            {item.count}
                          </span>
                        )}
                        {item.selected && <CheckMark />}
                      </button>
                    ))}
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function CheckMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className="size-[var(--icon-md)] text-link"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.95"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m5 12 4.5 4.5L19 7" />
    </svg>
  );
}

function CatalogCard({ card }: { card: AgentCatalogCard }) {
  const Glyph = GLYPHS[card.glyph];
  return (
    <button
      type="button"
      className="group flex h-full w-full cursor-pointer flex-col gap-3 rounded-xl border border-border bg-surface p-4 text-left"
    >
      <span className="flex items-center gap-3">
        <span
          aria-hidden
          className="inline-flex size-[var(--control-md)] shrink-0 items-center justify-center rounded-lg bg-separator text-muted-foreground"
        >
          <Glyph className="size-[var(--icon-lg)]" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-ui-row font-semibold">
            {card.name}
          </span>
          <span className="mt-0.5 flex items-center gap-1 text-ui-meta text-subtle-foreground">
            {card.author}
          </span>
        </span>
      </span>
      <p className="line-clamp-2 min-h-[var(--zone-h)] text-doc-body">
        {card.description}
      </p>
      <span className="flex items-center gap-3 text-ui-meta text-subtle-foreground">
        {isAutoModel(card.model) ? (
          <span className="inline-flex items-center gap-1 text-link">
            <AutoSpark />
            {card.model}
          </span>
        ) : (
          <span className="text-muted-foreground">{card.model}</span>
        )}
        <span
          className="inline-flex items-center gap-1"
          title={toolsTip(card.tools)}
        >
          <Pencil aria-hidden className="size-[var(--icon-sm)]" />
          {card.tools.length}
        </span>
        <span className="inline-flex items-center gap-1">
          <Copy aria-hidden className="size-[var(--icon-sm)]" />
          {formatCopies(card.copies)}
        </span>
        <span className="ml-auto inline-flex items-center gap-1 font-medium text-link opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100">
          Открыть
          <ChevronRight aria-hidden className="size-[var(--icon-sm)]" />
        </span>
      </span>
    </button>
  );
}

/**
 * Знак Auto из assets/Icons/quick-actions.svg.
 * #8F8FEA живёт в файле знака: токена под него нет.
 */
function AutoSpark() {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-[var(--icon-md)]">
      <defs>
        <radialGradient id={id}>
          <stop offset="0" stopColor="#8F8FEA" stopOpacity="0.55" />
          <stop offset="1" stopColor="#5B5BD6" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="12" cy="12" r="11" fill={`url(#${id})`} />
      <path
        d="M14.2 2.7Q13.9 10.7 20.2 12.9Q13.4 13.7 8.9 20.1Q10.2 12.8 5.4 9.8Q11.0 9.6 14.2 2.7Z"
        fill="#5B5BD6"
        stroke="#5B5BD6"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="12.3" cy="11.8" r="3.2" fill="#5B5BD6" />
    </svg>
  );
}
