"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  BadgeCheck,
  Bookmark,
  ChevronDown,
  Copy,
  FileText,
  Link2,
  Plus,
  Scale,
  Search,
  Sparkles,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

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
import { AgentMark } from "@/features/agents/glyphs";
import type { Agent } from "@/features/agents/model";
import { folderQueries } from "@/features/folders/api";
import type { Folder, FolderEntry } from "@/features/folders/model";
import {
  LIBRARY_CARDS,
  LIBRARY_SORTS,
  type LibraryCard,
  type LibrarySection,
  type LibrarySort,
  cardsInSection,
  categoryCounts,
  filterLibraryCards,
} from "@/features/library/agent-cards";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { useAgentUiStore } from "@/stores/agent-ui";
import { useToastStore } from "@/stores/toast";

const SECTIONS: { value: LibrarySection; label: string }[] = [
  { value: "templates", label: "Шаблоны" },
  { value: "community", label: "Сообщество" },
];

/** Экран библиотеки агентов: каталог и карточка, с которой агента забирают себе. */
export function AgentLibraryScreen() {
  const [section, setSection] = useState<LibrarySection | "mine">("templates");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [sort, setSort] = useState<LibrarySort>("popular");
  const [moreCategories, setMoreCategories] = useState(false);
  const [openedId, setOpenedId] = useState<string | null>(null);
  const { data: agents } = useSuspenseQuery(agentQueries.list());
  const router = useRouter();
  const openCreate = useAgentUiStore((state) => state.openCreate);
  const selectMine = useAgentUiStore((state) => state.selectMine);
  const published = agents.filter(
    (agent) => agent.publication?.visibility === "all"
  );
  const opened = LIBRARY_CARDS.find((card) => card.id === openedId) ?? null;

  if (opened) {
    return (
      <LibraryDetail
        card={opened}
        owned={agents.find((agent) => agent.id === opened.ownedId) ?? null}
        onBack={() => setOpenedId(null)}
      />
    );
  }

  const pool = section === "mine" ? [] : cardsInSection(LIBRARY_CARDS, section);
  const cards = filterLibraryCards(pool, query, category, sort);
  const counts = categoryCounts(pool);
  const visibleCounts = moreCategories ? counts : counts.slice(0, 5);
  const hidden = counts.length - visibleCounts.length;
  const sortLabel =
    LIBRARY_SORTS.find((item) => item.value === sort)?.label ?? "Популярные";

  return (
    <main className="h-full overflow-y-auto bg-background px-8 pb-10">
      <header className="flex flex-wrap items-center gap-3 py-4">
        <h1 className="text-heading font-semibold">Библиотека агентов</h1>
        <div className="flex-1" />
        <Button
          variant="primary"
          className="h-9 rounded-lg px-3"
          onClick={() => openCreate({ scope: "mine" })}
        >
          <Plus className="size-4" />
          Новый агент
        </Button>
      </header>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <label className="flex h-9 min-w-64 flex-1 items-center gap-2 rounded-lg border border-border-strong bg-surface px-2.5">
          <Search className="size-4 text-subtle-foreground" />
          <input
            aria-label="Поиск в библиотеке"
            value={query}
            placeholder="Название, задача или автор"
            onChange={(event) => setQuery(event.target.value)}
            className="min-w-0 flex-1 bg-transparent text-body outline-none placeholder:text-subtle-foreground"
          />
        </label>
        <div
          role="tablist"
          aria-label="Раздел библиотеки"
          className="flex rounded-lg bg-separator p-0.5"
        >
          {SECTIONS.map((item) => (
            <SectionTab
              key={item.value}
              label={`${item.label} ${cardsInSection(LIBRARY_CARDS, item.value).length}`}
              selected={section === item.value}
              onClick={() => {
                setSection(item.value);
                setCategory(null);
              }}
            />
          ))}
          <SectionTab
            label={`Мои ${published.length}`}
            selected={section === "mine"}
            onClick={() => {
              setSection("mine");
              setCategory(null);
            }}
          />
        </div>
        <Menu>
          <MenuTrigger className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg px-2 text-label">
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
      {section !== "mine" && (
        <div className="mb-4 flex flex-wrap gap-2">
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
            <Chip
              label={`Ещё ${hidden}`}
              selected={false}
              onClick={() => setMoreCategories(true)}
            />
          )}
        </div>
      )}
      {section === "mine" ? (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-3.5">
          {published.map((agent) => (
            <li key={agent.id}>
              <button
                type="button"
                onClick={() => {
                  selectMine(agent.id);
                  router.push(routes.agents);
                }}
                className="flex w-full cursor-pointer flex-col gap-2 rounded-xl border border-border-strong bg-surface p-4 text-left hover:border-edge"
              >
                <span className="flex items-center gap-2">
                  <AgentMark glyph={agent.glyph} hue={agent.hue} />
                  <span className="font-medium">{agent.name}</span>
                </span>
                <span className="line-clamp-2 text-label text-muted-foreground">
                  {agent.role}
                </span>
                <span className="text-caption text-subtle-foreground">
                  Опубликован · {agent.publication?.adds ?? 0} добавлений
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-3.5">
          {cards.map((card) => (
            <li key={card.id}>
              <CardButton card={card} onOpen={() => setOpenedId(card.id)} />
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

function SectionTab({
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
        "cursor-pointer rounded-md px-3 py-1.5 text-label",
        selected ? "bg-surface font-medium shadow-sm" : "text-muted-foreground"
      )}
    >
      {label}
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
        "cursor-pointer rounded-full px-3 py-1 text-label",
        selected
          ? "bg-foreground text-background"
          : "bg-separator text-muted-foreground hover:bg-hover"
      )}
    >
      {label}
    </button>
  );
}

function CardButton({
  card,
  onOpen,
}: {
  card: LibraryCard;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex h-full w-full cursor-pointer flex-col gap-2 rounded-xl border border-border-strong bg-surface p-4 text-left hover:border-edge"
    >
      <span className="flex items-start gap-2">
        <AgentMark glyph={card.glyph} hue={card.hue} />
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1">
            <span className="truncate font-medium">{card.name}</span>
            {card.ownedId && (
              <span className="shrink-0 text-caption text-success">у вас</span>
            )}
          </span>
          <span className="flex items-center gap-1 text-caption text-muted-foreground">
            {card.author}
            <BadgeCheck
              className="size-3.5 text-accent"
              aria-label="Автор подтверждён"
            />
          </span>
        </span>
      </span>
      <span className="line-clamp-2 text-label text-muted-foreground">
        {card.role}
      </span>
      <span className="mt-auto flex items-center gap-2 text-caption text-subtle-foreground">
        <Sparkles className="size-3.5 text-accent" />
        {card.model}
        <span>{card.score}</span>
        <span>{card.copiesLabel}</span>
        {card.hasUpdate && (
          <span className="ml-auto rounded-full bg-accent-soft px-1.5 py-0.5 text-accent">
            новая версия
          </span>
        )}
      </span>
    </button>
  );
}

function LibraryDetail({
  card,
  owned,
  onBack,
}: {
  card: LibraryCard;
  owned: Agent | null;
  onBack: () => void;
}) {
  const commands = useAgentCommands();
  const { data: tree } = useSuspenseQuery(folderQueries.tree());
  const router = useRouter();
  const openUpdate = useAgentUiStore((state) => state.openUpdate);
  const selectMine = useAgentUiStore((state) => state.selectMine);
  const showToast = useToastStore((state) => state.showToast);
  const [tab, setTab] = useState<"overview" | "instruction">("overview");
  const [period, setPeriod] = useState<"30" | "12">("30");

  const take = (folderId: string | null) => {
    const created = buildAgent({
      name: card.name,
      role: card.role,
      category: card.category,
      hue: card.hue,
      glyph: card.glyph,
      compose: true,
      basis: null,
      folderId,
      fromLabel: `Из библиотеки · ${card.author} · ${card.published}`,
    });
    commands.add({
      ...created,
      origin: "library",
      author: card.author,
      instruction: card.instruction,
    });
  };

  return (
    <main className="h-full overflow-y-auto bg-background">
      <div className="mx-auto flex w-full max-w-[760px] flex-col gap-5 px-6 pt-4 pb-16">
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
          {owned ? (
            <>
              <Button
                className="h-8 rounded-lg"
                onClick={() => {
                  selectMine(owned.id);
                  router.push(routes.agents);
                }}
              >
                <Bookmark className="size-4" />
                Мои агенты
              </Button>
              <Button
                variant="primary"
                className="h-8 rounded-lg px-3"
                onClick={() => commands.newChat(owned)}
              >
                Начать чат
              </Button>
            </>
          ) : (
            <>
              <Button
                className="h-8 rounded-lg"
                onClick={() =>
                  showToast(
                    `Чат с «${card.name}» без папки — он будет оркестратором`
                  )
                }
              >
                Попробовать в чате без папки
              </Button>
              <AddMenu folders={tree.folders} onAdd={take} />
            </>
          )}
        </div>
        <header className="flex items-start gap-3">
          <AgentMark glyph={card.glyph} hue={card.hue} size="lg" />
          <div>
            <h1 className="text-[22px] font-semibold">{card.name}</h1>
            <p className="mt-1 text-body text-muted-foreground">{card.role}</p>
            <p className="mt-2 flex items-center gap-1 text-caption text-subtle-foreground">
              {card.author}
              <BadgeCheck className="size-3.5 text-accent" />
              <span>· {card.category}</span>
              <span>· {card.copiesLabel} копий</span>
              <span>· {card.version}</span>
              <span>· {card.published}</span>
            </p>
          </div>
        </header>
        {owned && card.hasUpdate && (
          <div className="flex items-center gap-3 rounded-xl bg-accent-soft px-3.5 py-3">
            <span className="min-w-0 flex-1 text-label">
              Вышла новая версия. Выводы теперь сверяются с задачами из
              введения. Агент может создавать документы, но сначала спросит.
              Приложены требования к ВКР.
            </span>
            <Button
              variant="primary"
              className="h-8 shrink-0 rounded-lg px-3"
              onClick={() => openUpdate(owned.id)}
            >
              Обновить
            </Button>
            <Button variant="ghost" className="shrink-0">
              Не сейчас
            </Button>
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
          <section className="flex flex-col gap-3">
            <h2 className="text-label font-medium">Инструкция</h2>
            <p className="text-body leading-relaxed whitespace-pre-wrap">
              {card.instruction}
            </p>
            <p className="text-label text-muted-foreground">
              Модель · {card.model}. Права документов — спросит, удаление
              нельзя.
            </p>
          </section>
        )}
      </div>
    </main>
  );
}

function AddMenu({
  folders,
  onAdd,
}: {
  folders: Folder[];
  onAdd: (folderId: string | null) => void;
}) {
  return (
    <Menu>
      <MenuTrigger className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-foreground px-3 text-label text-background">
        <Plus className="size-4" />
        Добавить
        <ChevronDown className="size-3.5" />
      </MenuTrigger>
      <MenuContent aria-label="Куда добавить" align="end" className="w-64">
        <div className="px-2 py-1 text-caption text-subtle-foreground">
          Куда добавить
        </div>
        <MenuItem onClick={() => onAdd(null)}>
          <Bookmark className="size-4 text-muted-foreground" />
          <span className="flex min-w-0 flex-1 flex-col">
            <span>Мои агенты</span>
            <span className="text-caption text-subtle-foreground">
              Во всех папках
            </span>
          </span>
        </MenuItem>
        <MenuSeparator />
        <div className="px-2 py-1 text-caption text-subtle-foreground">
          Только в папке
        </div>
        {folders.map((folder) => (
          <MenuItem key={folder.id} onClick={() => onAdd(folder.id)}>
            <span className="inline-flex size-5 items-center justify-center rounded bg-separator text-caption">
              {folder.name.slice(0, 1)}
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate">{folder.name}</span>
              <span className="text-caption text-subtle-foreground">
                {documentsLabel(countDocuments(folder.entries))}
              </span>
            </span>
          </MenuItem>
        ))}
        <MenuSeparator />
        <div className="px-2 py-1 text-caption text-subtle-foreground">
          Память у агента начнётся с нуля
        </div>
      </MenuContent>
    </Menu>
  );
}

function documentsLabel(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  const word =
    mod10 === 1 && mod100 !== 11
      ? "документ"
      : mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)
        ? "документа"
        : "документов";
  return `${count} ${word}`;
}

function countDocuments(entries: FolderEntry[]): number {
  return entries.reduce((sum, entry) => {
    if (entry.kind === "document") return sum + 1;
    if (entry.kind === "folder") return sum + countDocuments(entry.entries);
    return sum;
  }, 0);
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
  period: "30" | "12";
  onPeriod: (period: "30" | "12") => void;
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
    {
      icon: Copy,
      title: "Знания",
      text: "Автор ничего не приложил: агент работает с документами папки, куда добавите",
    },
    {
      icon: Bookmark,
      title: "Память",
      text: "Начнётся с нуля и будет своей в каждой папке",
    },
  ];
  const stats = [
    { label: "Пользователей", value: card.users },
    { label: "Чатов", value: card.chats },
    { label: "Сообщений", value: card.messages },
    { label: "Копий", value: card.copiesStat },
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
          <div className="flex rounded-lg bg-separator p-0.5">
            <SectionTab
              label="30 дней"
              selected={period === "30"}
              onClick={() => onPeriod("30")}
            />
            <SectionTab
              label="12 месяцев"
              selected={period === "12"}
              onClick={() => onPeriod("12")}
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
              <div className="text-heading font-semibold">{stat.value}</div>
              <div className="text-caption text-success">
                {period === "30" ? "+14%" : "+6%"}
              </div>
            </div>
          ))}
        </div>
        <div className="rounded-xl border border-border-strong px-3 py-3">
          <div className="mb-2 text-caption text-subtle-foreground">
            Токены ·{" "}
            {period === "30" ? "13,5 млн за 30 дней" : "120 млн за год"} · все
            пользователи
          </div>
          <svg viewBox="0 0 320 72" className="h-16 w-full" aria-hidden>
            <path
              d="M0 48 C 30 46, 40 40, 70 42 S 110 28, 150 30 S 200 22, 240 26 S 290 18, 320 20"
              fill="none"
              stroke="currentColor"
              className="text-accent"
              strokeWidth="2"
            />
          </svg>
        </div>
      </section>
    </div>
  );
}
