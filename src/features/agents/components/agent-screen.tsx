"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import {
  Bookmark,
  Check,
  ChevronDown,
  Copy,
  Globe,
  Library,
  MessageSquarePlus,
  MoreHorizontal,
  PanelLeft,
  Pencil,
  Search,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { type CSSProperties, useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuLinkItem,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs";
import { agentQueries, useAgentCommands } from "@/features/agents/api";
import {
  contentSignature,
  hasLibraryUpdate,
  mineAgents,
  withSavedVersion,
} from "@/features/agents/catalog";
import {
  FoldersTab,
  InstructionTab,
  KnowledgeTab,
  MemoryTab,
  RightsTab,
} from "@/features/agents/components/agent-tabs";
import {
  AgentMark,
  type IconChoice,
  IconPicker,
} from "@/features/agents/glyphs";
import {
  AGENT_HUES,
  type Agent,
  CATEGORY_GROUPS,
} from "@/features/agents/model";
import { formatCount } from "@/lib/plural";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { useAgentUiStore } from "@/stores/agent-ui";
import { useToastStore } from "@/stores/toast";
import { useWorkspaceStore } from "@/stores/workspace";

type Place = "mine" | "folder";

const MINE_TABS = [
  { value: "instruction", label: "Инструкция и модель" },
  { value: "knowledge", label: "Знания" },
  { value: "rights", label: "Права" },
  { value: "folders", label: "Папки" },
] as const;

const FOLDER_TABS = [
  { value: "instruction", label: "Инструкция и модель" },
  { value: "knowledge", label: "Знания" },
  { value: "memory", label: "Память" },
  { value: "rights", label: "Права" },
] as const;

export function AgentScreen({
  agentId,
  place,
  folderId,
}: {
  agentId: string;
  place: Place;
  folderId?: string;
}) {
  const { data: agents } = useSuspenseQuery(agentQueries.list());
  const agent = agents.find((item) => item.id === agentId);
  if (!agent) return null;
  return (
    <AgentEditor
      key={agent.id}
      agent={agent}
      place={place}
      folderId={folderId}
    />
  );
}

function AgentEditor({
  agent,
  place,
  folderId,
}: {
  agent: Agent;
  place: Place;
  folderId?: string;
}) {
  const [draft, setDraft] = useState(agent);
  const commands = useAgentCommands();
  const showToast = useToastStore((state) => state.showToast);
  const openPublish = useAgentUiStore((state) => state.openPublish);
  const openUpdate = useAgentUiStore((state) => state.openUpdate);
  const dirty = contentSignature(draft) !== contentSignature(agent);
  const tabs = place === "mine" ? MINE_TABS : FOLDER_TABS;
  const [tab, setTab] = useState<(typeof tabs)[number]["value"]>("instruction");
  const [addFolders, setAddFolders] = useState(false);
  const toggleSidebar = useWorkspaceStore((state) => state.toggleSidebar);
  const [seen, setSeen] = useState(agent);
  // Обновление из библиотеки приходит в кэш, пока черновик не трогали.
  if (agent !== seen) {
    setSeen(agent);
    if (contentSignature(draft) === contentSignature(seen)) setDraft(agent);
  }

  const patch = (next: Partial<Agent>) =>
    setDraft((current) => ({ ...current, ...next }));

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "\\" || !(event.ctrlKey || event.metaKey)) return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        target.closest("input, textarea, [contenteditable='true']")
      ) {
        return;
      }
      event.preventDefault();
      toggleSidebar();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggleSidebar]);

  const save = () => {
    const saved = withSavedVersion(draft);
    commands.replace(saved);
    setDraft(saved);
    showToast("Сохранено");
  };

  return (
    <div className="relative flex h-full min-h-0 flex-col bg-background">
      <div className="flex h-12 shrink-0 items-center gap-1 border-b border-separator px-2.5 text-body">
        <IconButton
          label="Скрыть панель · Ctrl + \\"
          aria-pressed
          onClick={toggleSidebar}
        >
          <PanelLeft />
        </IconButton>
        <span className="ml-0.5 text-subtle-foreground">
          {place === "mine" ? "Мои агенты" : "Агенты"}
        </span>
        <span className="text-edge" aria-hidden>
          /
        </span>
        <AgentMark
          glyph={draft.glyph}
          hue={draft.hue}
          mark={draft.mark}
          letters={draft.letters}
          emoji={draft.emoji}
          size="sm"
        />
        <span className="truncate font-medium">{draft.name}</span>
        {!dirty && (
          <span title={`Сохранено · v${draft.version}`}>
            <Check className="size-3.5 text-success" aria-label="Сохранено" />
          </span>
        )}
        <span className="flex-1" />
        {place === "folder" && (
          <IconButton
            label="Сохранить в Мои агенты"
            aria-pressed={agent.inMine}
            onClick={() => commands.saveToMine(agent)}
          >
            <Bookmark className={cn(agent.inMine && "fill-current")} />
          </IconButton>
        )}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex w-full max-w-[760px] flex-col gap-5 px-6 pt-2 pb-28">
          <AgentHeading agent={draft} onChange={patch} />
          {place === "mine" && hasLibraryUpdate(agent) && (
            <UpdateBanner
              note="Выводы теперь сверяются с задачами из введения. Агент может создавать документы, но сначала спросит. Приложены требования к ВКР."
              onLater={() =>
                commands.replace({ ...agent, updateDismissed: true })
              }
              onUpdate={() => openUpdate(agent.id)}
            />
          )}
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList aria-label="Настройки агента" className="px-0">
              {tabs.map((item) => (
                <TabsTab key={item.value} value={item.value}>
                  {item.label}
                </TabsTab>
              ))}
            </TabsList>
            <TabsPanel value="instruction" className="pt-5">
              <InstructionTab agent={draft} onChange={patch} />
            </TabsPanel>
            <TabsPanel value="knowledge" className="pt-5">
              <KnowledgeTab agent={draft} onChange={patch} />
            </TabsPanel>
            <TabsPanel value="rights" className="pt-5">
              <RightsTab agent={draft} onChange={patch} />
            </TabsPanel>
            {place === "mine" && (
              <TabsPanel value="folders" className="pt-5">
                <FoldersTab
                  agent={draft}
                  onChange={patch}
                  addOpen={addFolders}
                  onAddOpenChange={setAddFolders}
                />
              </TabsPanel>
            )}
            {place === "folder" && folderId && (
              <TabsPanel value="memory" className="pt-5">
                <MemoryTab agent={draft} folderId={folderId} onChange={patch} />
              </TabsPanel>
            )}
          </Tabs>
        </div>
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center">
        <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-border-strong bg-surface px-1.5 py-1 shadow-popover">
          {place === "mine" && (
            <IslandStatus
              agent={agent}
              dirty={dirty}
              onPublish={() => openPublish(agent.id)}
              onUnpublish={() => {
                commands.replace({ ...agent, publication: null });
                showToast("Снят с публикации · у добавивших копии остаются");
              }}
            />
          )}
          <VersionButton version={draft.version} />
          <Button
            variant="primary"
            className="h-8 rounded-full px-3.5"
            disabled={!dirty}
            title={dirty ? undefined : "Нет несохранённых правок"}
            onClick={save}
          >
            Сохранить
          </Button>
          <AgentMoreMenu
            agent={draft}
            place={place}
            folderId={folderId}
            onOpenFolders={() => {
              setTab("folders");
              setAddFolders(true);
            }}
          />
        </div>
      </div>
    </div>
  );
}

function iconChoice(agent: Agent): IconChoice {
  return {
    glyph: agent.glyph,
    hue: agent.hue,
    mark: agent.mark ?? "glyph",
    letters: agent.letters ?? "",
    emoji: agent.emoji ?? "",
  };
}

function AgentHeading({
  agent,
  onChange,
}: {
  agent: Agent;
  onChange: (patch: Partial<Agent>) => void;
}) {
  const [editing, setEditing] = useState(false);
  return (
    <div className="flex flex-col items-start gap-4 text-left">
      <div className="flex w-full items-start gap-4">
        <IconPicker
          value={iconChoice(agent)}
          onChange={(next) => onChange(next)}
        />
        {editing ? (
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <input
              aria-label="Имя агента"
              value={agent.name}
              onChange={(event) => onChange({ name: event.target.value })}
              className="rounded-md border border-input bg-surface px-2 py-1 text-[20px] font-semibold"
            />
            <input
              aria-label="Роль агента"
              value={agent.role}
              onChange={(event) => onChange({ role: event.target.value })}
              className="rounded-md border border-input bg-surface px-2 py-1 text-[13.5px] text-body-foreground"
            />
          </div>
        ) : (
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <h1 className="flex h-[34px] items-center gap-1 text-[20px] leading-[34px] font-semibold tracking-[-0.01em]">
              <span className="truncate">{agent.name}</span>
              <IconButton
                label="Изменить имя и роль"
                size="sm"
                onClick={() => setEditing(true)}
              >
                <Pencil />
              </IconButton>
            </h1>
            <p className="text-[13.5px] leading-snug text-body-foreground">
              {agent.role}
            </p>
            <p className="text-xs text-edge">{agent.from}</p>
          </div>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <div role="radiogroup" aria-label="Цвет" className="flex gap-1.5">
          {AGENT_HUES.map((hue, index) => (
            <button
              key={hue.label}
              type="button"
              role="radio"
              aria-label={hue.label}
              aria-checked={agent.hue === index}
              onClick={() => onChange({ hue: index })}
              className={cn(
                "size-[18px] cursor-pointer rounded-full",
                agent.hue === index &&
                  "shadow-[0_0_0_2px_var(--color-background),0_0_0_3.5px_var(--swatch)]"
              )}
              style={
                {
                  backgroundColor: hue.color,
                  "--swatch": hue.color,
                } as CSSProperties
              }
            />
          ))}
        </div>
        <CategoryMenu
          category={agent.category}
          onChange={(category) => onChange({ category })}
        />
      </div>
    </div>
  );
}

function CategoryMenu({
  category,
  onChange,
}: {
  category: string;
  onChange: (category: string) => void;
}) {
  const { data: agents } = useSuspenseQuery(agentQueries.list());
  const [query, setQuery] = useState("");
  const counts = new Map<string, number>();
  for (const agent of mineAgents(agents)) {
    counts.set(agent.category, (counts.get(agent.category) ?? 0) + 1);
  }
  const needle = query.trim().toLowerCase();
  return (
    <Menu>
      <MenuTrigger className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-2.5 text-label">
        {category}
        <ChevronDown className="size-3.5 text-subtle-foreground" />
      </MenuTrigger>
      <MenuContent
        aria-label="Категория"
        className="max-h-80 w-[262px] overflow-y-auto"
      >
        <div className="px-1.5 py-1">
          <label className="flex items-center gap-1.5 rounded-md border border-border-strong bg-surface px-2">
            <Search className="size-3.5 text-subtle-foreground" />
            <input
              aria-label="Найти категорию"
              placeholder="Найти категорию"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => event.stopPropagation()}
              className="h-7 min-w-0 flex-1 bg-transparent text-label outline-none placeholder:text-subtle-foreground"
            />
          </label>
        </div>
        {CATEGORY_GROUPS.map((group) => {
          const items = group.items.filter((item) =>
            item.toLowerCase().includes(needle)
          );
          if (items.length === 0) return null;
          return (
            <div key={group.title} className="py-1">
              <div className="px-2 py-1 text-caption text-subtle-foreground">
                {group.title}
              </div>
              {items.map((item) => {
                const count = counts.get(item);
                return (
                  <MenuItem key={item} onClick={() => onChange(item)}>
                    <span className="flex-1">{item}</span>
                    {category === item && (
                      <Check className="size-3.5 text-muted-foreground" />
                    )}
                    {count !== undefined && (
                      <span className="text-caption text-subtle-foreground">
                        {count}
                      </span>
                    )}
                  </MenuItem>
                );
              })}
            </div>
          );
        })}
      </MenuContent>
    </Menu>
  );
}

function UpdateBanner({
  note,
  onLater,
  onUpdate,
}: {
  note: string;
  onLater: () => void;
  onUpdate: () => void;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-accent-soft px-3.5 py-3 text-left">
      <span className="mt-0.5 size-4 shrink-0 rounded-full border-2 border-accent" />
      <span className="min-w-0 flex-1">
        <span className="block text-body font-medium">Вышла новая версия</span>
        <span className="block text-label text-muted-foreground">{note}</span>
      </span>
      <Button variant="ghost" className="shrink-0" onClick={onLater}>
        Не сейчас
      </Button>
      <Button
        variant="primary"
        className="h-8 shrink-0 rounded-lg px-3"
        onClick={onUpdate}
      >
        Обновить
      </Button>
    </div>
  );
}

function IslandStatus({
  agent,
  dirty,
  onPublish,
  onUnpublish,
}: {
  agent: Agent;
  dirty: boolean;
  onPublish: () => void;
  onUnpublish: () => void;
}) {
  if (agent.origin === "library") {
    const author = agent.author ?? "Luminescence";
    return (
      <Link
        href={routes.library}
        title={`Агент ${author} · открыть в библиотеке`}
        className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-label hover:bg-hover"
      >
        <Library className="size-3.5" />
        Из библиотеки
      </Link>
    );
  }
  const published = Boolean(agent.publication);
  const adds = agent.publication?.adds ?? 0;
  const clean = published && !dirty;
  const title = clean
    ? "Публикация в библиотеке"
    : published
      ? undefined
      : "Опубликовать в библиотеке агентов";
  return (
    <Menu>
      <MenuTrigger
        title={title}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2 py-1 text-label hover:bg-hover"
      >
        {clean && (
          <Globe
            className="size-3.5 text-success"
            strokeWidth={2.25}
            aria-hidden
          />
        )}
        {!published && (
          <Globe
            className="size-3.5 text-muted-foreground"
            strokeWidth={2.25}
            aria-hidden
          />
        )}
        {published && dirty && (
          <span className="size-1.5 rounded-full bg-accent" aria-hidden />
        )}
        {published ? "Опубликован" : "Опубликовать"}
      </MenuTrigger>
      <MenuContent aria-label="Публикация" side="top">
        {published && (
          <div className="px-2 py-1.5 text-caption text-subtle-foreground">
            В библиотеке · добавили{" "}
            {formatCount(adds, ["человек", "человека", "человек"])}
          </div>
        )}
        <MenuItem onClick={onPublish}>
          {published ? "Что видят в библиотеке" : "Опубликовать"}
        </MenuItem>
        {published && (
          <MenuLinkItem href={routes.library}>
            Открыть в библиотеке
          </MenuLinkItem>
        )}
        {published && (
          <MenuItem onClick={() => copyAgentLink(agent.id)}>
            Скопировать ссылку
          </MenuItem>
        )}
        {published && (
          <MenuItem onClick={onUnpublish}>Снять с публикации</MenuItem>
        )}
      </MenuContent>
    </Menu>
  );
}

function VersionButton({ version }: { version: number }) {
  return (
    <Popover>
      <PopoverTrigger
        title="История версий"
        className="cursor-pointer rounded-full px-2 py-1 text-label hover:bg-hover"
      >
        v{version}
      </PopoverTrigger>
      <PopoverContent aria-label="История версий" side="top" className="w-56">
        <p className="text-label font-medium">История версий</p>
        <p className="mt-1 text-caption text-subtle-foreground">
          v{version} · текущая
        </p>
      </PopoverContent>
    </Popover>
  );
}

function AgentMoreMenu({
  agent,
  place,
  folderId,
  onOpenFolders,
}: {
  agent: Agent;
  place: Place;
  folderId?: string;
  onOpenFolders: () => void;
}) {
  const commands = useAgentCommands();
  return (
    <Menu>
      <MenuTrigger
        aria-label="Ещё"
        className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:bg-hover"
      >
        <MoreHorizontal className="size-4" />
      </MenuTrigger>
      <MenuContent aria-label="Действия агента" side="top" align="end">
        <MenuItem onClick={() => commands.newChat(agent, place)}>
          <MessageSquarePlus className="size-4 text-muted-foreground" />
          Новый чат с агентом
        </MenuItem>
        {place === "mine" && (
          <MenuItem onClick={onOpenFolders}>Добавить в папку</MenuItem>
        )}
        <MenuItem onClick={() => commands.duplicate(agent, folderId)}>
          <Copy className="size-4 text-muted-foreground" />
          Дублировать
        </MenuItem>
        {place === "folder" && (
          <MenuItem onClick={() => commands.saveToMine(agent)}>
            <Bookmark className="size-4 text-muted-foreground" />
            Сохранить в Мои агенты
          </MenuItem>
        )}
        <MenuSeparator />
        {place === "mine" ? (
          <MenuItem
            className="text-danger"
            onClick={() => commands.removeFromMine(agent)}
          >
            <Trash2 className="size-4" />
            Убрать из Моих агентов
          </MenuItem>
        ) : (
          folderId && (
            <MenuItem
              className="text-danger"
              onClick={() => commands.deleteFromFolder(agent, folderId)}
            >
              <Trash2 className="size-4" />
              Удалить агента
            </MenuItem>
          )
        )}
      </MenuContent>
    </Menu>
  );
}

function copyAgentLink(id: string) {
  const link = `https://luminescence.app/a/${id}`;
  void navigator.clipboard?.writeText(link);
  useToastStore.getState().showToast("Ссылка скопирована");
}

/** Экран «Мои агенты»: коллекция в сайдбаре, выбранный агент на всю ширину. */
export function MineAgentsScreen() {
  const { data: agents } = useSuspenseQuery(agentQueries.list());
  const mineId = useAgentUiStore((state) => state.mineId);
  const selectMine = useAgentUiStore((state) => state.selectMine);
  const openSection = useWorkspaceStore((state) => state.openSection);
  const mine = agents.filter((agent) => agent.inMine);
  const selected = mine.some((agent) => agent.id === mineId)
    ? mineId
    : mine[0]?.id;

  useEffect(() => {
    openSection("agents");
  }, [openSection]);

  useEffect(() => {
    if (selected && selected !== mineId) selectMine(selected);
  }, [mineId, selectMine, selected]);

  if (!selected) return null;
  return <AgentScreen agentId={selected} place="mine" />;
}
