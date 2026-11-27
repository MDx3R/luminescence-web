"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { Icon } from "@/components/icon";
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
  const [openedId, setOpenedId] = useState<string | null>("supervisor");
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
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMoreOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", onKey);
    };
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
    <main className="bg-background h-full overflow-y-auto px-12 pt-9 pb-16">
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
            <Icon name="plus" size="md" />
            Новый агент
          </Button>
        </header>
        <div className="mt-5 flex items-center gap-3">
          <label className="border-input flex h-[38px] w-[406px] shrink-0 items-center gap-2 rounded-[10px] border bg-surface px-3">
            <Icon name="search" size="md" className="text-subtle-foreground" />
            <input
              aria-label="Поиск в библиотеке"
              value={query}
              placeholder="Название, задача или автор"
              onChange={(event) => setQuery(event.target.value)}
              className="placeholder:text-subtle-foreground min-w-0 flex-1 bg-transparent text-[13.5px] outline-none"
            />
          </label>
          <div
            role="tablist"
            aria-label="Раздел библиотеки"
            className="bg-separator flex h-[30px] w-[334px] shrink-0 gap-0.5 rounded-lg p-0.5"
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
            <MenuTrigger className="inline-flex h-[30px] cursor-pointer items-center gap-1.5 rounded-pill px-2 text-ui hover:bg-hover">
              {sortLabel}
              <Icon name="chevron-down" size="md" className="text-subtle" />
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
                <Icon name="chevron-down" size="md" />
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
        {cards.length === 0 ? (
          <p className="py-10 text-center text-ui text-subtle">
            Ничего не нашлось.{" "}
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setCategory(null);
              }}
              className="cursor-pointer text-accent-ink"
            >
              Сбросить фильтры
            </button>
          </p>
        ) : (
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
        )}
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
        "text-label flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-md",
        selected ? "shadow-sm bg-surface font-medium" : "text-muted-foreground"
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
    <div className="z-popover border-border-strong absolute top-9 left-0 flex max-h-[349px] w-[262px] flex-col overflow-hidden rounded-xl border bg-surface shadow-[0_8px_24px_rgba(31,30,29,0.12)]">
      <label className="border-separator flex h-[39px] shrink-0 items-center border-b px-3">
        <input
          autoFocus
          aria-label="Найти категорию"
          value={query}
          placeholder="Найти категорию"
          onChange={(event) => onQuery(event.target.value)}
          className="placeholder:text-subtle-foreground w-full bg-transparent text-ui outline-none"
        />
      </label>
      <div
        role="listbox"
        aria-label="Категории"
        className="overflow-y-auto py-1"
      >
        {groups.map((group) => (
          <div key={group.title} className="px-1.5 py-1">
            <div className="text-meta text-subtle-foreground px-2 py-1 font-medium">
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
                className="text-foreground flex w-full cursor-pointer items-center justify-between rounded-md px-2 py-1.5 text-left text-ui enabled:hover:bg-hover disabled:cursor-default disabled:text-[#b8b5ab]"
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
      <Icon name={icon === "globe" ? "globe" : "check"} size="sm" />
      {label}
    </span>
  );
}

function OfficialMark() {
  return (
    <span
      title="Шаблон Luminescence"
      className="inline-flex size-3.5 items-center justify-center rounded-full bg-accent text-surface"
    >
      <Icon name="check" size="sm" aria-hidden />
    </span>
  );
}

function AutoSpark({ size }: { size: number }) {
  return <Icon name="quick-actions" size={size <= 14 ? "sm" : "md"} />;
}

function CopiesIcon() {
  return <Icon name="copy" size="sm" />;
}

function TryChatIcon() {
  return <Icon name="chat" size="md" />;
}

function ChatBubbleIcon() {
  return <Icon name="chat" size="md" />;
}

const BENEFIT_ICON = {
  doc: "file-text",
  sliders: "sliders-horizontal",
  book: "book",
  brain: "lightbulb",
} as const;

function CopyBenefitIcon({
  kind,
}: {
  kind: "doc" | "sliders" | "book" | "brain";
}) {
  return (
    <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-md bg-rail text-muted">
      <Icon name={BENEFIT_ICON[kind]} size="md" />
    </span>
  );
}

function UpdateArrow() {
  return <Icon name="refresh-cw" size="md" className="text-accent-ink" />;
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
      className="group border-border relative flex h-full w-full cursor-pointer flex-col gap-2 rounded-xl border bg-surface p-4 text-left hover:border-[#D6D3C9] hover:shadow-[0_2px_8px_rgba(31,30,29,0.06)]"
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
          <span className="text-caption text-subtle-foreground flex items-center gap-1">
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
      <span className="text-body-foreground line-clamp-2 text-[13px] leading-5">
        {card.role}
      </span>
      <span className="text-caption text-subtle-foreground mt-auto flex items-center gap-2">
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
          <Icon name="settings" size="sm" />
          {card.score}
        </span>
        <span className="inline-flex items-center gap-1">
          <CopiesIcon />
          {card.copiesLabel}
        </span>
        <span className="flex-1" />
        {card.updateOnCard && (
          <span className="bg-accent-soft text-link inline-flex h-5 items-center rounded-full px-[7px] text-[11px] group-hover:invisible">
            новая версия
          </span>
        )}
      </span>
      <span className="text-caption text-link absolute right-4 bottom-4 inline-flex items-center gap-1 font-medium opacity-0 transition-opacity group-hover:opacity-100">
        Открыть
        <Icon name="chevron-right" size="sm" />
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
    <main className="h-full overflow-y-auto bg-bg px-12 pt-5 pb-16">
      <div className="mx-auto flex w-full max-w-[720px] flex-col">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            className="-ml-2 inline-flex h-[28px] cursor-pointer items-center gap-1.5 rounded-pill px-2 text-ui-row text-muted hover:bg-hover"
          >
            <Icon name="arrow-left" size="md" />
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
            <Icon name="link" size="md" />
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
          <div className="ml-1 flex items-center gap-1.5">
            <AddMenu place={place} onPick={take} />
            {place && (
              <button
                type="button"
                onClick={startChat}
                className="inline-flex h-[var(--row-h)] cursor-pointer items-center gap-1.5 rounded-sm bg-ink px-3 text-ui-row font-medium text-on-ink hover:bg-[#3d3b37]"
              >
                <ChatBubbleIcon />
                Начать чат
              </button>
            )}
          </div>
        </div>
        <header className="mt-[18px] flex items-start gap-4">
          <span
            aria-hidden
            className="inline-flex size-[52px] shrink-0 items-center justify-center rounded-xl"
            style={{
              backgroundColor: hueOf(card.hue).tint,
              color: hueOf(card.hue).color,
            }}
          >
            <GlyphIcon glyph={card.glyph} size={28} strokeWidth={1.75} />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h1 className="text-ui-title tracking-[-0.01em] text-ink">
              {card.name}
            </h1>
            <p className="text-doc-body text-muted">{card.role}</p>
            <p className="mt-1 flex flex-wrap items-center gap-1.5 text-ui-row text-subtle">
              <span className="inline-flex items-center gap-[5px]">
                {card.author}
                {card.author === "Luminescence" && <OfficialMark />}
              </span>
              <span className="size-[3px] rounded-full bg-line-check" />
              <span>{card.category}</span>
              <span className="size-[3px] rounded-full bg-line-check" />
              <span>{copiesPhrase(card.copies, card.copiesLabel)}</span>
              <span className="size-[3px] rounded-full bg-line-check" />
              <span>{card.published}</span>
            </p>
          </div>
        </header>
        {place && card.updateBanner && !bannerHidden && (
          <div className="mt-[18px] flex flex-col items-start gap-2.5 rounded-lg border border-[#dcdcf7] bg-[#f6f6fe] px-4 py-3.5">
            <div className="flex items-center gap-2">
              <UpdateArrow />
              <div className="text-ui-title text-ink">Вышла новая версия</div>
            </div>
            <p className="text-doc-body text-[#3d3b37]">
              Выводы теперь сверяются с задачами из введения. Агент может
              создавать документы, но сначала спросит. Приложены требования к
              ВКР.
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => owned && openUpdate(owned.id)}
                className="inline-flex h-[var(--row-h)] cursor-pointer items-center gap-1.5 rounded-sm bg-ink px-3 text-ui-row font-medium text-on-ink hover:bg-[#3d3b37]"
              >
                Обновить
              </button>
              <button
                type="button"
                onClick={onHideBanner}
                className="cursor-pointer text-ui-row text-muted hover:text-accent-ink"
              >
                Не сейчас
              </button>
            </div>
          </div>
        )}
        <div
          role="tablist"
          aria-label="Карточка агента"
          className="mt-[22px] flex w-full gap-0.5 rounded-md bg-fill p-0.5"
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
        <div className="pt-[18px]">
          {tab === "overview" ? (
            <Overview card={card} period={period} onPeriod={setPeriod} />
          ) : (
            <Instruction card={card} />
          )}
        </div>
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
          "inline-flex cursor-pointer items-center gap-1.5",
          place
            ? "h-[28px] rounded-pill border border-line-strong bg-transparent px-2 text-ui-row text-success hover:bg-hover"
            : "h-[var(--row-h)] rounded-md bg-ink px-3 text-ui-row font-medium text-on-ink hover:bg-[#3d3b37]"
        )}
      >
        {place ? (
          <Icon name="check" size="md" />
        ) : (
          <Icon name="plus" size="md" />
        )}
        {label}
        <Icon name="chevron-down" size="sm" />
      </MenuTrigger>
      <MenuContent aria-label="Куда добавить" align="end" className="w-[322px]">
        <div className="text-caption text-subtle-foreground px-2 py-1">
          Куда добавить
        </div>
        {FOLDERS.map((item, index) => (
          <div key={item.id}>
            {index === 1 && (
              <>
                <MenuSeparator />
                <div className="text-caption text-subtle-foreground px-2 py-1">
                  Только в папке
                </div>
              </>
            )}
            <MenuItem onClick={() => onPick(item)}>
              {"people" in item ? (
                <span className="inline-flex size-[26px] items-center justify-center rounded-[7px] bg-[#eeeefb] text-[#4a4acf]">
                  <Icon name="agents" size="md" />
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
        <div className="text-caption text-subtle-foreground px-2 py-1">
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
        "flex h-[26px] flex-1 cursor-pointer items-center justify-center rounded-sm px-1.5 text-ui-meta font-normal",
        selected
          ? "bg-surface font-medium text-ink shadow-[0_1px_2px_rgba(31,30,29,0.1)]"
          : "text-muted hover:text-ink"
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
    <div className="flex flex-col">
      <section className="mb-[26px] flex flex-col gap-2">
        <h2 className="text-ui-title text-ink">Что получит ваша копия</h2>
        <ul className="overflow-hidden rounded-lg border border-line-strong bg-surface">
          {rows.map((row) => (
            <li
              key={row.title}
              className="flex min-h-[52px] items-center gap-3 border-b border-fill px-3.5 py-2 last:border-b-0"
            >
              <CopyBenefitIcon kind={row.kind} />
              <span className="flex min-w-0 flex-1 flex-col gap-px">
                <span className="text-ui text-ink">{row.title}</span>
                <span className="text-ui-meta font-normal text-subtle">
                  {row.text}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </section>
      <section className="flex flex-col">
        <div className="mb-2.5 flex items-center gap-2">
          <h2 className="flex-1 text-ui-title text-ink">Использование</h2>
          <div
            role="tablist"
            aria-label="Период"
            className="flex h-[30px] w-[184px] gap-0.5 rounded-md bg-fill p-0.5"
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
        <div className="grid grid-cols-4 gap-2.5">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="min-w-0 rounded-lg border border-line-strong bg-surface px-3.5 pt-3 pb-2.5"
            >
              <div className="truncate text-ui-meta font-normal text-subtle">
                {stat.label}
              </div>
              <div className="mt-0.5 flex items-baseline gap-1.5">
                <span className="text-ui-title tracking-[-0.01em] text-ink tabular-nums">
                  {stat.value}
                </span>
                <span className="text-ui-meta font-normal text-subtle">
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
        "flex h-[26px] flex-1 cursor-pointer items-center justify-center rounded-sm text-ui-meta font-normal",
        selected
          ? "bg-surface font-medium text-ink shadow-[0_1px_2px_rgba(31,30,29,0.1)]"
          : "text-muted hover:text-ink"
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
    <div className="mt-2.5 rounded-lg border border-line-strong bg-surface px-4 pt-3.5 pb-3">
      <div className="flex items-center gap-2">
        <span className="text-ui-title text-ink">Токены</span>
        <span className="text-ui-meta font-normal text-subtle">
          {usage.tokens}
        </span>
      </div>
      <div className="mt-3 flex gap-2">
        <div className="relative h-[120px] w-[50px] text-right text-ui-xs font-normal text-subtle">
          <span className="absolute right-0 bottom-[120px] translate-y-1/2">
            {top}
          </span>
          <span className="absolute right-0 bottom-[60px] translate-y-1/2">
            {mid}
          </span>
          <span className="absolute right-0 bottom-0 translate-y-1/2">
            {zero}
          </span>
        </div>
        <div className="relative h-[120px] min-w-0 flex-1">
          <div className="absolute inset-x-0 top-0 h-px bg-fill" />
          <div className="absolute inset-x-0 top-1/2 h-px bg-fill" />
          <div className="absolute inset-x-0 bottom-0 h-px bg-line-control" />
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
            />
          </svg>
        </div>
      </div>
      <div
        className="mt-1 flex justify-between pl-12 text-ui-meta text-subtle"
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
                  <div className="text-meta text-subtle-foreground mt-[5px]">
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
              className="border-separator text-body box-content flex h-11 items-center border-t px-3.5 py-0 first:border-t-0"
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
    <div className="border-separator box-content flex h-11 items-center justify-between gap-3 border-t px-3.5 py-0 first:border-t-0">
      <span className="text-subtle-foreground text-[13px] leading-[1.45]">
        {label}
      </span>
      <span className="text-[13px] leading-[1.45] font-normal">{value}</span>
    </div>
  );
}

function InstructionBody({ text }: { text: string }) {
  return (
    <div className="text-body-foreground rounded-xl border border-[#E8E6DF] bg-surface px-4 py-[14px] text-[13.5px] leading-[1.65] whitespace-pre-wrap">
      {text}
    </div>
  );
}
