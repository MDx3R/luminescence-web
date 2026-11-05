"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  Bookmark,
  Check,
  ChevronDown,
  Copy,
  FileText,
  Link2,
  MessageCircle,
  Plus,
  Scale,
  Search,
  Sparkles,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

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
    <main className="h-full overflow-y-auto bg-background px-12 pt-9 pb-10">
      <header className="flex items-center gap-3">
        <h1 className="text-[22px] leading-8 font-semibold">
          Библиотека агентов
        </h1>
        <div className="flex-1" />
        <Button
          variant="primary"
          className="h-[30px] rounded-lg px-3"
          onClick={() => openCreate({ scope: "mine" })}
        >
          <Plus className="size-3.5" />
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
      <ul className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(320px,1fr))] gap-4">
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

function HaveBadge({ label, tip }: { label: string; tip?: string }) {
  return (
    <span
      title={tip}
      className="inline-flex h-5 shrink-0 items-center gap-1 rounded-full bg-[#e7f6ec] px-[7px] text-[11px] text-[#15803d]"
    >
      <Check className="size-2.5 stroke-[3]" />
      {label}
    </span>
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
  const tip = place?.kind === "folder" ? `В папке «${place.name}»` : undefined;
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex h-full w-full cursor-pointer flex-col gap-2 rounded-xl border border-border bg-surface p-4 text-left hover:border-border-hover"
    >
      <span className="flex items-start gap-2.5">
        <span
          aria-hidden
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-[10px]"
          style={{ backgroundColor: palette.tint, color: palette.color }}
        >
          <GlyphIcon glyph={card.glyph} size={18} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[14px] font-semibold">
            {card.name}
          </span>
          <span className="flex items-center gap-1 text-caption text-subtle-foreground">
            {card.author}
            <BadgeCheck className="size-3.5 text-accent" aria-hidden />
          </span>
        </span>
        {card.yours ? (
          <HaveBadge label="ваш" tip={tip} />
        ) : place ? (
          <HaveBadge label="у вас" tip={tip} />
        ) : null}
      </span>
      <span className="line-clamp-2 text-[13px] leading-5 text-body-foreground">
        {card.role}
      </span>
      <span className="mt-auto flex items-center gap-2 text-caption text-subtle-foreground">
        <Sparkles className="size-3.5 text-accent" />
        <span
          className={
            card.model === "Auto" ? "text-link" : "text-muted-foreground"
          }
        >
          {card.model}
        </span>
        <span
          className="inline-flex items-center gap-1"
          title={card.tools.join(", ")}
        >
          <Scale className="size-3" />
          {card.score}
        </span>
        <span className="inline-flex items-center gap-1">
          <Copy className="size-3" />
          {card.copiesLabel}
        </span>
        {card.updateOnCard && (
          <span className="rounded-full bg-accent-soft px-1.5 py-0.5 text-[11px] text-accent">
            новая версия
          </span>
        )}
        <span className="ml-auto inline-flex items-center gap-1 font-medium text-link">
          Открыть
          <ArrowUpRight className="size-3" />
        </span>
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
    if (next.kind === "folder") showToast(`В папке «${next.name}»`);
  };

  const startChat = () => {
    if (owned) commands.newChat(owned);
    else showToast(`Новый чат с «${card.name}» — он будет оркестратором`);
  };

  return (
    <main className="h-full overflow-y-auto bg-background">
      <div className="flex w-full max-w-[880px] flex-col gap-5 px-12 pt-5 pb-16">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex cursor-pointer items-center gap-1 text-label text-muted-foreground"
          >
            <ArrowLeft className="size-4" />
            Библиотека
          </button>
          <div className="flex-1" />
          <IconButton
            label="Скопировать ссылку"
            onClick={() => {
              void navigator.clipboard?.writeText(
                `https://luminescence.app/a/${card.id}`
              );
              showToast("Ссылка скопирована");
            }}
          >
            <Link2 />
          </IconButton>
          {!place && (
            <IconButton
              label="Попробовать в чате без папки"
              onClick={() =>
                showToast(
                  `Чат с «${card.name}» без папки — он будет оркестратором`
                )
              }
            >
              <MessageCircle />
            </IconButton>
          )}
          <AddMenu place={place} onPick={take} />
          {place && (
            <Button
              variant="primary"
              className="h-[30px] rounded-lg px-3"
              onClick={startChat}
            >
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
            <GlyphIcon glyph={card.glyph} size={26} />
          </span>
          <div>
            <h1 className="text-[22px] leading-7 font-semibold">{card.name}</h1>
            <p className="mt-1 text-body text-muted-foreground">{card.role}</p>
            <p className="mt-2 flex flex-wrap items-center gap-1 text-caption text-subtle-foreground">
              {card.author}
              <BadgeCheck className="size-3.5 text-accent" />
              <span>· {card.category}</span>
              <span>· {copiesPhrase(card.copies, card.copiesLabel)}</span>
              <span>
                · {card.version} · {card.published}
              </span>
            </p>
          </div>
        </header>
        {place && card.updateBanner && !bannerHidden && (
          <div className="flex flex-col items-start gap-3 rounded-xl bg-accent-soft px-4 py-3.5">
            <div>
              <div className="text-label font-medium">Вышла новая версия</div>
              <p className="mt-1 text-label text-muted-foreground">
                Выводы теперь сверяются с задачами из введения. Агент может
                создавать документы, но сначала спросит. Приложены требования к
                ВКР.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="primary"
                className="h-[30px] rounded-lg px-3"
                onClick={() => owned && openUpdate(owned.id)}
              >
                Обновить
              </Button>
              <button
                type="button"
                onClick={onHideBanner}
                className="cursor-pointer text-label text-muted-foreground hover:text-foreground"
              >
                Не сейчас
              </button>
            </div>
          </div>
        )}
        <div
          role="tablist"
          aria-label="Карточка агента"
          className="flex gap-4 border-b border-border"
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
        className={cn(
          "inline-flex h-[30px] cursor-pointer items-center gap-1.5 rounded-lg px-3 text-label",
          folder
            ? "bg-[#256d47] text-white"
            : place?.kind === "mine"
              ? "border border-border-strong bg-surface text-foreground"
              : "bg-foreground text-background"
        )}
      >
        {place?.kind === "mine" ? (
          <Bookmark className="size-3.5" />
        ) : folder ? null : (
          <Plus className="size-3.5" />
        )}
        {label}
        <ChevronDown className="size-3.5" />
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
        "-mb-px cursor-pointer border-b-[1.5px] px-1 py-2 text-label",
        selected
          ? "border-foreground font-medium text-foreground"
          : "border-transparent text-muted-foreground"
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
  const rows = [
    {
      icon: FileText,
      title: "Инструкция",
      text: "Открыта — сможете поменять у себя",
    },
    {
      icon: Scale,
      title: "Модель и права",
      text: "Как у автора, по умолчанию. Поиск — сам, правка документов — спросит; поменяете у себя",
    },
    { icon: Copy, title: "Знания", text: card.knowledge },
    {
      icon: Bookmark,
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
        <h2 className="text-label font-medium">Что получит ваша копия</h2>
        <ul className="overflow-hidden rounded-xl border border-border-strong">
          {rows.map((row) => (
            <li
              key={row.title}
              className="flex items-start gap-3 border-b border-separator px-3.5 py-3 last:border-b-0"
            >
              <row.icon className="mt-0.5 size-4 text-muted-foreground" />
              <span>
                <span className="block text-body font-medium">{row.title}</span>
                <span className="block text-label text-muted-foreground">
                  {row.text}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </section>
      <section className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <h2 className="flex-1 text-label font-medium">Использование</h2>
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
              className="rounded-xl border border-border-strong px-3 py-2.5"
            >
              <div className="text-caption text-subtle-foreground">
                {stat.label}
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-[22px] font-semibold">{stat.value}</span>
                <span className="text-meta text-subtle-foreground">
                  {stat.delta}
                </span>
              </div>
            </div>
          ))}
        </div>
        <UsageChart usage={usage} />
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

function UsageChart({ usage }: { usage: LibraryUsage }) {
  const [zero, mid, top, ...dates] = usage.axis;
  return (
    <div className="rounded-xl border border-border-strong px-3 py-3">
      <div className="mb-2 text-caption text-subtle-foreground">
        Токены · {usage.tokens}
      </div>
      <div className="flex gap-2">
        <div className="flex h-[120px] flex-col justify-between text-right text-micro text-subtle-foreground">
          <span>{top}</span>
          <span>{mid}</span>
          <span>{zero}</span>
        </div>
        <svg
          viewBox="0 0 1000 120"
          className="h-[120px] min-w-0 flex-1"
          aria-hidden
        >
          <path d={usage.chart} fill="#4a4acf" fillOpacity="0.16" />
        </svg>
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
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <section className="rounded-xl border border-border-strong px-3.5 py-3">
        <h3 className="mb-2 text-label font-medium">По моделям</h3>
        <ul className="flex flex-col gap-2">
          {usage.models.map((model) => (
            <li key={model.name}>
              <div className="flex items-baseline justify-between gap-3 text-label">
                <span>{model.name}</span>
                <span className="text-muted-foreground">{model.value}</span>
              </div>
              {model.note && (
                <div className="text-caption text-subtle-foreground">
                  {model.note}
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>
      <section className="rounded-xl border border-border-strong px-3.5 py-3">
        <h3 className="mb-2 text-label font-medium">Вызовы инструментов</h3>
        <ul className="flex flex-col gap-2">
          {usage.tools.map((tool) => (
            <li
              key={tool.name}
              className="flex items-baseline justify-between gap-3 text-label"
            >
              <span>{tool.name}</span>
              <span className="text-muted-foreground">{tool.calls}</span>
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
        <h2 className="text-label font-medium">Инструкция</h2>
        <InstructionBody text={card.instruction} />
      </section>
      <section className="overflow-hidden rounded-xl border border-border-strong">
        <h2 className="border-b border-separator px-3.5 py-2.5 text-label font-medium">
          Модель
        </h2>
        <SpecRow label="Модель" value={card.model} />
        <SpecRow label="Глубина рассуждений" value={card.depth} />
        <SpecRow label="Длинная история" value={card.history} />
      </section>
      <section className="overflow-hidden rounded-xl border border-border-strong">
        <h2 className="flex items-center justify-between border-b border-separator px-3.5 py-2.5 text-label font-medium">
          Инструменты
          <span className="font-normal text-muted-foreground">
            {card.tools.length} из {card.toolTotal}
          </span>
        </h2>
        <ul>
          {card.tools.map((tool) => (
            <li
              key={tool}
              className="border-b border-separator px-3.5 py-2.5 text-body last:border-b-0"
            >
              {tool}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function SpecRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-separator px-3.5 py-2.5 last:border-b-0">
      <span className="text-label text-muted-foreground">{label}</span>
      <span className="text-label">{value}</span>
    </div>
  );
}

function InstructionBody({ text }: { text: string }) {
  const parts = text.split(/\n\n/);
  return (
    <div className="flex flex-col gap-3 text-body leading-relaxed">
      {parts.map((part) => {
        const lines = part.split("\n");
        if (lines.every((line) => /^\d+\.\s/.test(line))) {
          return (
            <ol key={part} className="list-decimal space-y-1 pl-5">
              {lines.map((line) => (
                <li key={line}>{line.replace(/^\d+\.\s/, "")}</li>
              ))}
            </ol>
          );
        }
        return <p key={part}>{part}</p>;
      })}
    </div>
  );
}
