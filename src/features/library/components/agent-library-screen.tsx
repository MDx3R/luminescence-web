"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronRight,
  Link2,
  Plus,
  Search,
} from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";

import { AgentsIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu";
import { agentQueries, useAgentCommands } from "@/features/agents/api";
import { buildAgent } from "@/features/agents/catalog";
import { GlyphIcon } from "@/features/agents/glyphs";
import { hueOf, type AgentCategory } from "@/features/agents/model";
import type { Agent } from "@/features/agents/model";
import {
  LIBRARY_CARDS,
  LIBRARY_SORTS,
  type LibraryCard,
  type LibrarySection,
  type LibrarySort,
  type LibraryUsage,
  cardsInSection,
  categoryCounts,
  copiesPhrase,
  filterLibraryCards,
  groupedCategories,
} from "@/features/library/agent-cards";
import { cn } from "@/lib/utils";
import { useAgentUiStore } from "@/stores/agent-ui";
import { useToastStore } from "@/stores/toast";

const SECTIONS: { value: LibrarySection; label: string }[] = [
  { value: "templates", label: "Шаблоны" },
  { value: "community", label: "Сообщество" },
  { value: "mine", label: "Мои" },
];

const FOLDERS = [
  {
    id: "mine",
    name: "Мои агенты",
    hint: "Во всех папках",
    people: true,
  },
  {
    id: "ml",
    name: "ML-курсовая",
    hint: "14 документов",
    letter: "М",
    tile: "bg-[#eeeefb] text-[#5b5bd6]",
  },
  {
    id: "diploma",
    name: "Диплом",
    hint: "31 документов",
    letter: "Д",
    tile: "bg-[#e7f6ec] text-[#15803d]",
  },
  {
    id: "articles",
    name: "Статьи",
    hint: "9 документов",
    letter: "С",
    tile: "bg-[#f3e8ff] text-[#7c3aed]",
  },
] as const;

type FolderId = (typeof FOLDERS)[number]["id"];

type Place = { kind: "mine" } | { kind: "folder"; id: FolderId; name: string };

const VISIBLE_CHIPS = 5;

/** Вспышка библиотеки внизу экрана. Общий тостер на других экранах остаётся сверху. */
const LIBRARY_TOAST =
  "top-auto bottom-7 h-[38px] gap-3 py-0 pl-3.5 whitespace-nowrap shadow-[0_8px_24px_rgba(31,30,29,0.2)]! [&_svg]:hidden";

function initialPlaces(): Record<string, Place> {
  const places: Record<string, Place> = {};
  for (const card of LIBRARY_CARDS) {
    if (card.initialPlace === "mine") places[card.id] = { kind: "mine" };
    if (card.initialPlace === "ml") {
      places[card.id] = { kind: "folder", id: "ml", name: "ML-курсовая" };
    }
  }
  return places;
}

/** Экран библиотеки агентов: каталог и карточка, с которой агента забирают себе. */
export function AgentLibraryScreen() {
  const [section, setSection] = useState<LibrarySection>("templates");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [sort, setSort] = useState<LibrarySort>("popular");
  const [moreOpen, setMoreOpen] = useState(false);
  const [categoryQuery, setCategoryQuery] = useState("");
  const [openedId, setOpenedId] = useState<string | null>(null);
  const [places, setPlaces] = useState(initialPlaces);
  const [hiddenBanners, setHiddenBanners] = useState<Record<string, boolean>>(
    {}
  );
  const [created, setCreated] = useState<Record<string, boolean>>({});
  const moreRef = useRef<HTMLDivElement>(null);
  const { data: agents } = useSuspenseQuery(agentQueries.list());
  const openCreate = useAgentUiStore((state) => state.openCreate);
  const opened = LIBRARY_CARDS.find((card) => card.id === openedId) ?? null;

  useEffect(() => {
    if (!moreOpen) return;
    const close = (event: MouseEvent) => {
      if (!moreRef.current?.contains(event.target as Node)) setMoreOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [moreOpen]);

  if (opened) {
    return (
      <LibraryDetail
        card={opened}
        place={places[opened.id] ?? null}
        bannerHidden={hiddenBanners[opened.id] ?? false}
        owned={agents.find((agent) => agent.id === opened.ownedId) ?? null}
        alreadyAdded={Boolean(opened.ownedId) || Boolean(created[opened.id])}
        onCreated={() =>
          setCreated((current) => ({ ...current, [opened.id]: true }))
        }
        onBack={() => setOpenedId(null)}
        onHideBanner={() =>
          setHiddenBanners((current) => ({ ...current, [opened.id]: true }))
        }
        onPlace={(place) =>
          setPlaces((current) => ({ ...current, [opened.id]: place }))
        }
      />
    );
  }

  const pool = cardsInSection(LIBRARY_CARDS, section);
  const cards = filterLibraryCards(pool, query, category, sort);
  const counts = categoryCounts(pool);
  const visibleCounts = counts.slice(0, VISIBLE_CHIPS);
  const hidden = counts.length - visibleCounts.length;
  const hiddenActive =
    category !== null &&
    !visibleCounts.some((item) => item.category === category);
  const sortLabel =
    LIBRARY_SORTS.find((item) => item.value === sort)?.label ?? "Популярные";

  return (
    <main className="h-full overflow-y-auto bg-background px-12 pt-9 pb-16">
      <div className="mx-auto w-full max-w-[1120px]">
        <header className="flex items-center gap-3">
          <h1 className="text-[22px] leading-8 font-semibold">
            Библиотека агентов
          </h1>
          <div className="flex-1" />
          <Button
            variant="primary"
            className="h-[30px] rounded-lg px-3 font-medium"
            onClick={() => openCreate({ scope: "mine" })}
          >
            <Plus className="size-3.5 stroke-[2.25]" />
            Новый агент
          </Button>
        </header>
        <div className="mt-5 flex items-center gap-3">
          <label className="flex h-[38px] w-[406px] shrink-0 items-center gap-2 rounded-[10px] border border-input bg-surface px-3">
            <Search className="size-4 text-subtle-foreground" />
            <input
              aria-label="Поиск в библиотеке"
              value={query}
              placeholder="Название, задача или автор"
              onChange={(event) => setQuery(event.target.value)}
              className="min-w-0 flex-1 bg-transparent text-[13.5px] outline-none placeholder:text-subtle-foreground"
            />
          </label>
          <div
            role="tablist"
            aria-label="Раздел библиотеки"
            className="flex h-[30px] w-[334px] shrink-0 gap-0.5 rounded-lg bg-separator p-0.5"
          >
            {SECTIONS.map((item) => (
              <SectionTab
                key={item.value}
                label={item.label}
                count={cardsInSection(LIBRARY_CARDS, item.value).length}
                selected={section === item.value}
                onClick={() => {
                  setSection(item.value);
                  setCategory(null);
                  setMoreOpen(false);
                }}
              />
            ))}
          </div>
          <div className="flex-1" />
          <Menu>
            <MenuTrigger className="inline-flex h-[30px] cursor-pointer items-center gap-1.5 rounded-lg px-2 text-ui">
              {sortLabel}
              <ChevronDown className="size-3.5 text-subtle-foreground" />
            </MenuTrigger>
            <MenuContent aria-label="Сортировка">
              {LIBRARY_SORTS.map((item) => (
                <MenuItem key={item.value} onClick={() => setSort(item.value)}>
                  {item.label}
                </MenuItem>
              ))}
            </MenuContent>
          </Menu>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Chip
            label={`Все ${pool.length}`}
            selected={category === null}
            onClick={() => setCategory(null)}
          />
          {visibleCounts.map((item) => (
            <Chip
              key={item.category}
              label={`${item.category} ${item.count}`}
              selected={category === item.category}
              onClick={() => setCategory(item.category)}
            />
          ))}
          {hidden > 0 && (
            <div className="relative" ref={moreRef}>
              <button
                type="button"
                aria-expanded={moreOpen}
                onClick={() => {
                  setMoreOpen((open) => !open);
                  setCategoryQuery("");
                }}
                className={cn(
                  "inline-flex h-7 cursor-pointer items-center gap-1 rounded-full px-3 text-ui",
                  hiddenActive
                    ? "bg-foreground text-background"
                    : "bg-separator text-muted-foreground hover:bg-hover"
                )}
              >
                Ещё {hidden}
                <ChevronDown className="size-3.5" />
              </button>
              {moreOpen && (
                <CategoryMenu
                  cards={pool}
                  query={categoryQuery}
                  selected={category}
                  onQuery={setCategoryQuery}
                  onPick={(value) => {
                    setCategory(value);
                    setMoreOpen(false);
                  }}
                />
              )}
            </div>
          )}
        </div>
        <ul className="mt-6 grid grid-cols-3 gap-4">
          {cards.map((card) => (
            <li key={card.id}>
              <CardButton
                card={card}
                place={places[card.id] ?? null}
                onOpen={() => setOpenedId(card.id)}
              />
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}

function SectionTab({
  label,
  count,
  selected,
  onClick,
}: {
  label: string;
  count: number;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={selected}
      onClick={onClick}
      className={cn(
        "flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-md text-label",
        selected ? "bg-surface font-medium shadow-sm" : "text-muted-foreground"
      )}
    >
      {label}
      <span className={selected ? "text-foreground" : "text-subtle-foreground"}>
        {count}
      </span>
    </button>
  );
}

function Chip({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "h-7 cursor-pointer rounded-full px-3 text-ui",
        selected
          ? "bg-foreground text-background"
          : "bg-separator text-muted-foreground hover:bg-hover"
      )}
    >
      {label}
    </button>
  );
}

function CategoryMenu({
  cards,
  query,
  selected,
  onQuery,
  onPick,
}: {
  cards: LibraryCard[];
  query: string;
  selected: string | null;
  onQuery: (value: string) => void;
  onPick: (category: string) => void;
}) {
  const needle = query.trim().toLocaleLowerCase("ru");
  const groups = groupedCategories(cards)
    .map((group) => ({
      ...group,
      items: group.items.filter((item) =>
        item.category.toLocaleLowerCase("ru").includes(needle)
      ),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <div className="absolute top-9 left-0 z-popover flex max-h-[349px] w-[262px] flex-col overflow-hidden rounded-xl border border-border-strong bg-surface shadow-[0_8px_24px_rgba(31,30,29,0.12)]">
      <label className="flex h-[39px] shrink-0 items-center border-b border-separator px-3">
        <input
          autoFocus
          aria-label="Найти категорию"
          value={query}
          placeholder="Найти категорию"
          onChange={(event) => onQuery(event.target.value)}
          className="w-full bg-transparent text-ui outline-none placeholder:text-subtle-foreground"
        />
      </label>
      <div
        role="listbox"
        aria-label="Категории"
        className="overflow-y-auto py-1"
      >
        {groups.map((group) => (
          <div key={group.title} className="px-1.5 py-1">
            <div className="px-2 py-1 text-meta font-medium text-subtle-foreground">
              {group.title}
            </div>
            {group.items.map((item) => (
              <button
                key={item.category}
                type="button"
                role="option"
                aria-selected={selected === item.category}
                aria-disabled={item.count === 0}
                disabled={item.count === 0}
                onClick={() => onPick(item.category)}
                className="flex w-full cursor-pointer items-center justify-between rounded-md px-2 py-1.5 text-left text-ui text-foreground enabled:hover:bg-hover disabled:cursor-default disabled:text-[#b8b5ab]"
              >
                <span>{item.category}</span>
                {item.count > 0 && (
                  <span className="text-subtle-foreground">{item.count}</span>
                )}
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function HaveBadge({
  label,
  tip,
  icon,
}: {
  label: string;
  tip?: string;
  icon: "check" | "globe";
}) {
  return (
    <span
      title={tip}
      className="inline-flex h-5 shrink-0 items-center gap-1 rounded-full bg-[#e7f6ec] px-[7px] text-[11px] text-[#15803d]"
    >
      {icon === "globe" ? (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-2.5"
          aria-hidden
        >
          <circle cx="12" cy="12" r="8.5" />
          <path d="M3.5 12h17" />
          <path d="M12 3.5c2.4 2.5 3.5 5.3 3.5 8.5s-1.1 6-3.5 8.5c-2.4-2.5-3.5-5.3-3.5-8.5s1.1-6 3.5-8.5z" />
        </svg>
      ) : (
        <Check className="size-2.5 stroke-[3]" />
      )}
      {label}
    </span>
  );
}

function OfficialMark() {
  return (
    <span
      title="Шаблон Luminescence"
      className="inline-flex size-3.5 items-center justify-center rounded-full bg-[#5B5BD6] text-white"
    >
      <Check className="size-2.5 stroke-[3]" aria-hidden />
    </span>
  );
}

function AutoSpark({ size }: { size: number }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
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

function CopiesIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2.5" />
      <path d="M15.5 8.5V6.5A2.5 2.5 0 0 0 13 4H6.5A2.5 2.5 0 0 0 4 6.5V13a2.5 2.5 0 0 0 2.5 2.5h2" />
    </svg>
  );
}

function WrenchIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-3"
      aria-hidden
    >
      <path d="M14.5 5.5a4.5 4.5 0 0 0 4.9 6l-7.9 7.9a2.1 2.1 0 0 1-3-3l7.9-7.9a4.5 4.5 0 0 0-1.9-3z" />
    </svg>
  );
}

function TryChatIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.95"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M20 14.5a3 3 0 0 1-3 3H9.3l-4.5 3.2a.5.5 0 0 1-.8-.4V7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3z" />
      <path d="M12 7.8v6.4M8.8 11h6.4" />
    </svg>
  );
}

function ChatBubbleIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M20 14.5a3 3 0 0 1-3 3H9.3l-4.5 3.2a.5.5 0 0 1-.8-.4V7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3z" />
    </svg>
  );
}

function CopyBenefitIcon({
  kind,
}: {
  kind: "doc" | "sliders" | "book" | "brain";
}) {
  return (
    <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-[8px] bg-chrome text-muted-foreground">
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.95"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        {kind === "doc" && (
          <>
            <path d="M7 3.5h7.5L19 8v12.5H7z" />
            <path d="M14 3.5V8h5M10 12h6M10 15.5h6" />
          </>
        )}
        {kind === "sliders" && (
          <>
            <path d="M5 7h9M18 7h1M5 17h3M12 17h7" />
            <circle cx="16" cy="7" r="2" />
            <circle cx="10" cy="17" r="2" />
          </>
        )}
        {kind === "book" && (
          <>
            <path d="M12 6.5C10.5 5 8.5 4.5 5 4.5a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1c3.5 0 5.5.5 7 2 1.5-1.5 3.5-2 7-2a1 1 0 0 0 1-1v-12a1 1 0 0 0-1-1c-3.5 0-5.5.5-7 2z" />
            <path d="M12 6.5v14" />
          </>
        )}
        {kind === "brain" && (
          <>
            <path d="M12 4.5a4 4 0 0 0-4 4c-1.9.3-3.5 2-3.5 4a4 4 0 0 0 2.5 3.7A3.5 3.5 0 0 0 12 19.5a3.5 3.5 0 0 0 5-3.3 4 4 0 0 0 2.5-3.7c0-2-1.6-3.7-3.5-4a4 4 0 0 0-4-4z" />
            <path d="M12 4.5v15" />
          </>
        )}
      </svg>
    </span>
  );
}

function UpdateArrow() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#4A4ACF"
      strokeWidth="1.95"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M20 12a8 8 0 1 1-2.4-5.7" />
      <path d="M20 4.5v4h-4" />
    </svg>
  );
}

function CardButton({
  card,
  place,
  onOpen,
}: {
  card: LibraryCard;
  place: Place | null;
  onOpen: () => void;
}) {
  const palette = hueOf(card.hue);
  const tip =
    place?.kind === "folder"
      ? `В папке «${place.name}»`
      : place?.kind === "mine"
        ? "В Моих агентах"
        : undefined;
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group relative flex h-full w-full cursor-pointer flex-col gap-2 rounded-xl border border-border bg-surface p-4 text-left hover:border-[#D6D3C9] hover:shadow-[0_2px_8px_rgba(31,30,29,0.06)]"
    >
      <span className="flex items-start gap-2.5">
        <span
          aria-hidden
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-[11px]"
          style={{ backgroundColor: palette.tint, color: palette.color }}
        >
          <GlyphIcon glyph={card.glyph} size={22} strokeWidth={1.9} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[14px] font-semibold">
            {card.name}
          </span>
          <span className="flex items-center gap-1 text-caption text-subtle-foreground">
            {card.author}
            {card.author === "Luminescence" && <OfficialMark />}
          </span>
        </span>
        {card.yours ? (
          <HaveBadge label="ваш" icon="globe" />
        ) : place ? (
          <HaveBadge label="у вас" icon="check" tip={tip} />
        ) : null}
      </span>
      <span className="line-clamp-2 text-[13px] leading-5 text-body-foreground">
        {card.role}
      </span>
      <span className="mt-auto flex items-center gap-2 text-caption text-subtle-foreground">
        {card.model === "Auto" ? (
          <span className="inline-flex items-center gap-[5px] text-[#4A4ACF]">
            <AutoSpark size={14} />
            {card.model}
          </span>
        ) : (
          <span className="text-[#66645E]">{card.model}</span>
        )}
        <span
          className="inline-flex items-center gap-1"
          title={card.tools.join(", ")}
        >
          <WrenchIcon />
          {card.score}
        </span>
        <span className="inline-flex items-center gap-1">
          <CopiesIcon />
          {card.copiesLabel}
        </span>
        <span className="flex-1" />
        {card.updateOnCard && (
          <span className="inline-flex h-5 items-center rounded-full bg-accent-soft px-[7px] text-[11px] text-link group-hover:invisible">
            новая версия
          </span>
        )}
      </span>
      <span className="absolute right-4 bottom-4 inline-flex items-center gap-1 text-caption font-medium text-link opacity-0 transition-opacity group-hover:opacity-100">
        Открыть
        <ChevronRight className="size-3 stroke-[2.6]" />
      </span>
    </button>
  );
}

function LibraryDetail({
  card,
  place,
  bannerHidden,
  owned,
  alreadyAdded,
  onCreated,
  onBack,
  onHideBanner,
  onPlace,
}: {
  card: LibraryCard;
  place: Place | null;
  bannerHidden: boolean;
  owned: Agent | null;
  alreadyAdded: boolean;
  onCreated: () => void;
  onBack: () => void;
  onHideBanner: () => void;
  onPlace: (place: Place) => void;
}) {
  const commands = useAgentCommands();
  const openUpdate = useAgentUiStore((state) => state.openUpdate);
  const showToast = useToastStore((state) => state.showToast);
  const flash = (text: string) =>
    showToast(text, undefined, "top", LIBRARY_TOAST);
  const [tab, setTab] = useState<"overview" | "instruction">("overview");
  const [period, setPeriod] = useState<"month" | "year">("month");

  const take = (folder: (typeof FOLDERS)[number]) => {
    const next: Place =
      folder.id === "mine"
        ? { kind: "mine" }
        : { kind: "folder", id: folder.id, name: folder.name };
    onPlace(next);
    if (!alreadyAdded && !card.yours) {
      onCreated();
      const created = buildAgent({
        name: card.name,
        role: card.role,
        category: card.category as AgentCategory,
        hue: card.hue,
        glyph: card.glyph,
        compose: true,
        basis: null,
        folderId: null,
        fromLabel: `Из библиотеки · ${card.author} · ${card.published}`,
      });
      commands.add({
        ...created,
        origin: "library",
        author: card.author,
        instruction: card.instruction,
      });
    }
    flash(
      next.kind === "folder"
        ? `«${card.name}» добавлен в «${next.name}» · раздел «Агенты»`
        : `«${card.name}» в «Моих агентах» · доступен во всех папках`
    );
  };

  const startChat = () => {
    if (owned) commands.newChat(owned);
    else flash(`Новый чат с «${card.name}» — он будет оркестратором`);
  };

  return (
    <main className="h-full overflow-y-auto bg-background px-12 pt-5 pb-16">
      <div className="mx-auto flex w-full max-w-[720px] flex-col gap-5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex cursor-pointer items-center gap-1 text-ui text-muted-foreground"
          >
            <ArrowLeft className="size-3.5 stroke-[2.25]" />
            Библиотека
          </button>
          <div className="flex-1" />
          <IconButton
            label="Скопировать ссылку"
            onClick={() => {
              void navigator.clipboard?.writeText(
                `https://luminescence.app/a/${card.id}`
              );
              flash("Ссылка скопирована");
            }}
          >
            <Link2 className="stroke-[1.95]" />
          </IconButton>
          {!place && (
            <IconButton
              label="Попробовать в чате без папки"
              onClick={() =>
                flash(`Чат с «${card.name}» без папки — он будет оркестратором`)
              }
            >
              <TryChatIcon />
            </IconButton>
          )}
          <AddMenu place={place} onPick={take} />
          {place && (
            <Button
              variant="primary"
              className="h-[30px] rounded-lg px-3 font-medium"
              onClick={startChat}
            >
              <ChatBubbleIcon />
              Начать чат
            </Button>
          )}
        </div>
        <header className="flex items-start gap-3">
          <span
            aria-hidden
            className="inline-flex size-[52px] shrink-0 items-center justify-center rounded-[14px]"
            style={{
              backgroundColor: hueOf(card.hue).tint,
              color: hueOf(card.hue).color,
            }}
          >
            <GlyphIcon glyph={card.glyph} size={28} strokeWidth={1.75} />
          </span>
          <div>
            <h1 className="text-[20px] leading-7 font-semibold">{card.name}</h1>
            <p className="mt-1 text-body text-muted-foreground">{card.role}</p>
            <p className="mt-2 flex flex-wrap items-center gap-1 text-caption text-subtle-foreground">
              {card.author}
              {card.author === "Luminescence" && <OfficialMark />}
              <span>· {card.category}</span>
              <span>· {copiesPhrase(card.copies, card.copiesLabel)}</span>
              <span>
                · {card.version} · {card.published}
              </span>
            </p>
          </div>
        </header>
        {place && card.updateBanner && !bannerHidden && (
          <div className="flex flex-col items-start gap-2.5 rounded-xl border border-[#dcdcf7] bg-[#f6f6fe] px-4 py-3.5">
            <div className="flex items-center gap-2">
              <UpdateArrow />
              <div className="text-[13px] leading-[1.45] font-semibold">
                Вышла новая версия
              </div>
            </div>
            <div>
              <p className="text-[13px] leading-[1.6] text-body-foreground">
                Выводы теперь сверяются с задачами из введения. Агент может
                создавать документы, но сначала спросит. Приложены требования к
                ВКР.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="primary"
                className="h-[30px] rounded-lg px-3 font-medium"
                onClick={() => owned && openUpdate(owned.id)}
              >
                Обновить
              </Button>
              <button
                type="button"
                onClick={onHideBanner}
                className="cursor-pointer text-ui text-muted-foreground hover:text-foreground"
              >
                Не сейчас
              </button>
            </div>
          </div>
        )}
        <div
          role="tablist"
          aria-label="Карточка агента"
          className="flex gap-[22px] border-b border-border"
        >
          <DetailTab
            label="Обзор"
            selected={tab === "overview"}
            onClick={() => setTab("overview")}
          />
          <DetailTab
            label="Инструкция и модель"
            selected={tab === "instruction"}
            onClick={() => setTab("instruction")}
          />
        </div>
        {tab === "overview" ? (
          <Overview card={card} period={period} onPeriod={setPeriod} />
        ) : (
          <Instruction card={card} />
        )}
      </div>
    </main>
  );
}

function AddMenu({
  place,
  onPick,
}: {
  place: Place | null;
  onPick: (folder: (typeof FOLDERS)[number]) => void;
}) {
  const folder = place?.kind === "folder";
  const label = folder
    ? place.name
    : place?.kind === "mine"
      ? "Мои агенты"
      : "Добавить";
  return (
    <Menu>
      <MenuTrigger
        title={place ? "Добавить ещё куда-то" : undefined}
        className={cn(
          "inline-flex cursor-pointer items-center",
          place
            ? "h-7 gap-1.5 rounded-full border border-[#E3E1D8] bg-transparent px-2 text-ui text-[#256D47]"
            : "h-[30px] gap-1.5 rounded-lg bg-foreground px-3 text-ui font-medium text-background"
        )}
      >
        {place ? (
          <Check className="size-3.5 stroke-[2.25]" />
        ) : (
          <Plus className="size-3.5 stroke-[2.25]" />
        )}
        {label}
        <ChevronDown className="size-3 stroke-[2.6]" />
      </MenuTrigger>
      <MenuContent aria-label="Куда добавить" align="end" className="w-[322px]">
        <div className="px-2 py-1 text-caption text-subtle-foreground">
          Куда добавить
        </div>
        {FOLDERS.map((item, index) => (
          <div key={item.id}>
            {index === 1 && (
              <>
                <MenuSeparator />
                <div className="px-2 py-1 text-caption text-subtle-foreground">
                  Только в папке
                </div>
              </>
            )}
            <MenuItem onClick={() => onPick(item)}>
              {"people" in item ? (
                <span className="inline-flex size-[26px] items-center justify-center rounded-[7px] bg-[#eeeefb] text-[#4a4acf]">
                  <AgentsIcon className="size-3.5" strokeWidth={1.8} />
                </span>
              ) : (
                <span
                  className={cn(
                    "inline-flex size-[26px] items-center justify-center rounded-[7px] text-[13px] font-medium",
                    item.tile
                  )}
                >
                  {item.letter}
                </span>
              )}
              <span className="flex min-w-0 flex-1 flex-col">
                <span>{item.name}</span>
                <span className="text-caption text-subtle-foreground">
                  {item.hint}
                </span>
              </span>
            </MenuItem>
          </div>
        ))}
        <MenuSeparator />
        <div className="px-2 py-1 text-caption text-subtle-foreground">
          Память у агента начнётся с нуля
        </div>
      </MenuContent>
    </Menu>
  );
}

function DetailTab({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={selected}
      onClick={onClick}
      className={cn(
        "-mb-px flex h-[38px] cursor-pointer items-center border-b-2 px-px text-[13px] leading-[1.45]",
        selected
          ? "border-[#5B5BD6] font-medium text-foreground"
          : "border-transparent text-subtle-foreground"
      )}
    >
      {label}
    </button>
  );
}

function Overview({
  card,
  period,
  onPeriod,
}: {
  card: LibraryCard;
  period: "month" | "year";
  onPeriod: (period: "month" | "year") => void;
}) {
  const rows: {
    kind: "doc" | "sliders" | "book" | "brain";
    title: string;
    text: string;
  }[] = [
    {
      kind: "doc",
      title: "Инструкция",
      text: "Открыта — сможете поменять у себя",
    },
    {
      kind: "sliders",
      title: "Модель и права",
      text: "Как у автора, по умолчанию. Поиск — сам, правка документов — спросит; поменяете у себя",
    },
    { kind: "book", title: "Знания", text: card.knowledge },
    {
      kind: "brain",
      title: "Память",
      text: "Начнётся с нуля и будет своей в каждой папке",
    },
  ];
  const usage = period === "month" ? card.usage.month : card.usage.year;
  const stats = [
    { label: "Пользователей", value: usage.users, delta: usage.deltas[0] },
    { label: "Чатов", value: usage.chats, delta: usage.deltas[1] },
    { label: "Сообщений", value: usage.messages, delta: usage.deltas[2] },
    { label: "Копий", value: usage.copies, delta: usage.deltas[3] },
  ];
  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-2">
        <h2 className="text-[13px] leading-[1.45] font-semibold">
          Что получит ваша копия
        </h2>
        <ul className="overflow-hidden rounded-xl border border-[#E8E6DF] bg-surface">
          {rows.map((row) => (
            <li
              key={row.title}
              className="flex items-start gap-3 border-b border-separator px-3.5 py-2 last:border-b-0"
            >
              <CopyBenefitIcon kind={row.kind} />
              <span>
                <span className="block text-[13px] leading-[1.45]">
                  {row.title}
                </span>
                <span className="block text-[12px] leading-[1.45] text-subtle-foreground">
                  {row.text}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </section>
      <section className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <h2 className="flex-1 text-[13px] leading-[1.45] font-semibold">
            Использование
          </h2>
          <div
            role="tablist"
            aria-label="Период"
            className="flex h-[26px] rounded-lg bg-separator p-0.5"
          >
            <PeriodTab
              label="30 дней"
              selected={period === "month"}
              onClick={() => onPeriod("month")}
            />
            <PeriodTab
              label="12 месяцев"
              selected={period === "year"}
              onClick={() => onPeriod("year")}
            />
          </div>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-[#E8E6DF] bg-surface px-3 py-2.5"
            >
              <div className="text-[12px] leading-[1.45] text-subtle-foreground">
                {stat.label}
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-[19px] font-semibold">{stat.value}</span>
                <span className="text-meta text-subtle-foreground">
                  {stat.delta}
                </span>
              </div>
            </div>
          ))}
        </div>
        <UsageChart usage={usage} hue={card.hue} />
        <ModelBreakdown usage={usage} />
      </section>
    </div>
  );
}

function PeriodTab({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={selected}
      onClick={onClick}
      className={cn(
        "cursor-pointer rounded-md px-3 text-label",
        selected ? "bg-surface font-medium shadow-sm" : "text-muted-foreground"
      )}
    >
      {label}
    </button>
  );
}

const AUTO_SPLIT = [
  { name: "Sonnet", share: 62, color: "#5B5BD6" },
  { name: "Haiku", share: 24, color: "#ADADEB" },
  { name: "Opus", share: 8, color: "#2F2FA8" },
  { name: "Другие", share: 6, color: "#C9C6BB" },
] as const;

function amountOf(value: string): number {
  const normalized = value.replace(/\s/g, "").replace(",", ".");
  const match = normalized.match(/[\d.]+/);
  if (!match) return 0;
  const amount = Number(match[0]);
  if (normalized.includes("млрд")) return amount * 1_000_000_000;
  if (normalized.includes("млн")) return amount * 1_000_000;
  if (normalized.includes("тыс")) return amount * 1_000;
  return amount;
}

function callsOf(value: string): number {
  const match = value.replace(/\s/g, "").match(/\d+/);
  return match ? Number(match[0]) : 0;
}

function shareWidth(amount: number, top: number): string {
  if (top <= 0) return "0%";
  return `${Math.round((amount / top) * 100)}%`;
}

function chartLine(area: string): string {
  const close = area.search(/ L[\d.]+ 120 L[\d.]+ 120 Z$/);
  return close === -1 ? area : area.slice(0, close);
}

function UsageChart({ usage, hue }: { usage: LibraryUsage; hue: number }) {
  const palette = hueOf(hue);
  const [zero, mid, top, ...dates] = usage.axis;
  return (
    <div className="rounded-xl border border-[#E8E6DF] bg-surface px-3 py-3">
      <div className="mb-2 flex items-center gap-2">
        <span className="text-[13px] font-semibold text-foreground">
          Токены
        </span>
        <span className="text-[12px] text-subtle-foreground">
          {usage.tokens}
        </span>
      </div>
      <div className="flex gap-2">
        <div className="flex h-[120px] flex-col justify-between text-right text-micro text-subtle-foreground">
          <span>{top}</span>
          <span>{mid}</span>
          <span>{zero}</span>
        </div>
        <div className="relative h-[120px] min-w-0 flex-1">
          <div className="absolute inset-x-0 top-0 h-px bg-[#F0EEE7]" />
          <div className="absolute inset-x-0 top-1/2 h-px bg-[#F0EEE7]" />
          <div className="absolute inset-x-0 bottom-0 h-px bg-[#DAD8CE]" />
          <svg
            viewBox="0 0 1000 120"
            preserveAspectRatio="none"
            className="absolute inset-0 h-[120px] w-full"
            aria-hidden
          >
            <path d={usage.chart} fill={palette.tint} opacity="0.7" />
            <path
              d={chartLine(usage.chart)}
              fill="none"
              stroke={palette.color}
              strokeWidth="2"
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </div>
      </div>
      <div
        className="mt-1 flex justify-between pl-12 text-micro text-subtle-foreground"
        aria-hidden
      >
        {dates.map((date) => (
          <span key={date}>{date}</span>
        ))}
      </div>
    </div>
  );
}

function ModelBreakdown({ usage }: { usage: LibraryUsage }) {
  const amounts = usage.models.map((model) => amountOf(model.value));
  const top = amounts[0] || 1;
  const calls = usage.tools.map((tool) => callsOf(tool.calls));
  const callMax = Math.max(...calls, 1);
  return (
    <div className="grid grid-cols-2 gap-3">
      <section className="rounded-xl border border-[#E8E6DF] bg-surface px-3.5 py-3">
        <h3 className="mb-2 text-[13px] leading-[1.45] font-semibold">
          По моделям
        </h3>
        <ul className="flex flex-col gap-3">
          {usage.models.map((model, index) => {
            const width = shareWidth(amounts[index] ?? 0, top);
            const auto = model.name === "Auto";
            return (
              <li key={model.name}>
                <div className="flex items-center gap-1.5 text-ui">
                  {auto && <AutoSpark size={14} />}
                  <span
                    className={cn(
                      "min-w-0 flex-1 truncate",
                      auto ? "text-[#4A4ACF]" : "text-[#1F1E1D]"
                    )}
                  >
                    {model.name}
                  </span>
                  <span className="text-subtle-foreground tabular-nums">
                    {model.value}
                  </span>
                </div>
                {auto ? (
                  <div className="mt-[5px] flex h-1 gap-0.5" style={{ width }}>
                    {AUTO_SPLIT.map((part) => (
                      <span
                        key={part.name}
                        className="h-1 min-w-0.5 rounded-sm"
                        style={{
                          flex: `${part.share} 1 0`,
                          backgroundColor: part.color,
                        }}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="mt-[5px] h-1 rounded-sm bg-[#F0EEE7]">
                    <span
                      className="block h-1 rounded-sm bg-[#8282DE]"
                      style={{ width }}
                    />
                  </div>
                )}
                {model.note && (
                  <div className="mt-[5px] text-meta text-subtle-foreground">
                    {model.note}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </section>
      <section className="rounded-xl border border-[#E8E6DF] bg-surface px-3.5 py-3">
        <h3 className="mb-2 text-[13px] leading-[1.45] font-semibold">
          Вызовы инструментов
        </h3>
        <ul className="flex flex-col gap-3">
          {usage.tools.map((tool, index) => (
            <li key={tool.name}>
              <div className="flex items-baseline justify-between gap-3 text-ui">
                <span className="min-w-0 truncate">{tool.name}</span>
                <span className="text-subtle-foreground tabular-nums">
                  {tool.calls}
                </span>
              </div>
              <div className="mt-[5px] h-1 rounded-sm bg-[#F0EEE7]">
                <span
                  className="block h-1 rounded-sm bg-[#8282DE]"
                  style={{ width: shareWidth(calls[index] ?? 0, callMax) }}
                />
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Instruction({ card }: { card: LibraryCard }) {
  return (
    <div className="flex flex-col gap-5">
      <section className="flex flex-col gap-2">
        <h2 className="text-[13px] leading-[1.45] font-semibold">Инструкция</h2>
        <InstructionBody text={card.instruction} />
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="text-[13px] leading-[1.45] font-semibold">Модель</h2>
        <div className="overflow-hidden rounded-xl border border-[#E8E6DF] bg-surface">
          <SpecRow label="Модель" value={<ModelName name={card.model} />} />
          <SpecRow label="Глубина рассуждений" value={card.depth} />
          <SpecRow label="Длинная история" value={card.history} />
        </div>
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="flex items-center justify-between text-[13px] leading-[1.45] font-semibold">
          Инструменты
          <span className="text-[12px] leading-[1.45] font-normal text-[#A8A59B]">
            {card.tools.length} из {card.toolTotal}
          </span>
        </h2>
        <ul className="overflow-hidden rounded-xl border border-[#E8E6DF] bg-surface">
          {card.tools.map((tool) => (
            <li
              key={tool}
              className="box-content flex h-11 items-center border-t border-separator px-3.5 py-0 text-body first:border-t-0"
            >
              {tool}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function ModelName({ name }: { name: string }) {
  if (name === "Auto") {
    return (
      <span className="inline-flex items-center gap-1.5 font-medium text-[#4A4ACF]">
        <AutoSpark size={16} />
        Auto
      </span>
    );
  }
  return <span className="font-medium text-[#1F1E1D]">{name}</span>;
}

function SpecRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="box-content flex h-11 items-center justify-between gap-3 border-t border-separator px-3.5 py-0 first:border-t-0">
      <span className="text-[13px] leading-[1.45] text-subtle-foreground">
        {label}
      </span>
      <span className="text-[13px] leading-[1.45] font-normal">{value}</span>
    </div>
  );
}

function InstructionBody({ text }: { text: string }) {
  return (
    <div className="rounded-xl border border-[#E8E6DF] bg-surface px-4 py-[14px] text-[13.5px] leading-[1.65] whitespace-pre-wrap text-body-foreground">
      {text}
    </div>
  );
}
