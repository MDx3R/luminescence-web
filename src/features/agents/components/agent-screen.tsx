"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useEffect, useState } from "react";

import { Icon } from "@/components/icon";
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
  hasUnpublishedEdits,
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
  HUE_REST,
  HUE_RING,
  type IconChoice,
  IconPicker,
  LibraryOriginIcon,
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
    <div className="relative flex h-full min-h-0 flex-col bg-surface">
      <div className="text-ui flex h-[var(--rail-w)] shrink-0 items-center gap-1 border-b border-hover bg-bg px-2.5">
        <IconButton
          label="Скрыть панель · Ctrl + \\"
          aria-pressed
          className="[&_svg]:size-[var(--icon-lg)]"
          onClick={toggleSidebar}
        >
          <Icon name="panel-left" size="md" />
        </IconButton>
        <span className="text-subtle ml-0.5 flex min-w-0 items-center gap-2">
          <span>{place === "mine" ? "Мои агенты" : "Агенты"}</span>
          <span className="text-faint" aria-hidden>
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
          <span className="text-ink truncate font-medium">
            {draft.name}
          </span>
        </span>
        {!dirty && (
          <span
            title={`Сохранено · v${draft.version}`}
            aria-label="Сохранено"
            className="ml-1.5 inline-flex text-success"
          >
            <Icon name="check" size="md" />
          </span>
        )}
        <span className="flex-1" />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex w-full flex-col px-6 pt-7 pb-24">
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
          <Tabs value={tab} onValueChange={setTab} className="mt-6">
            <TabsList
              aria-label="Настройки агента"
              className="gap-6 border-hover px-0"
            >
              {tabs.map((item) => (
                <TabsTab
                  key={item.value}
                  value={item.value}
                  className="h-[var(--row-h)] border-b-2! px-px! py-0! text-ui-row! aria-selected:border-accent!"
                >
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
      <div className="pointer-events-none absolute inset-x-0 bottom-5 flex justify-center">
        <div className="border-line-strong shadow-pop pointer-events-auto flex items-center gap-0.5 rounded-full border bg-surface p-1">
          <IslandStatus
            agent={agent}
            onPublish={() => openPublish(agent.id)}
            onUnpublish={() => {
              commands.replace({ ...agent, publication: null });
              showToast("Снят с публикации · у добавивших копии остаются");
            }}
          />
          <IslandRule />
          <VersionButton version={draft.version} />
          <IslandRule />
          <Button
            variant={dirty ? "primary" : "ghost"}
            className={cn(
              "h-[var(--control-sm)] gap-1.5 rounded-full px-2.5 text-ui",
              !dirty && "text-faint disabled:opacity-100"
            )}
            disabled={!dirty}
            title={dirty ? undefined : "Нет несохранённых правок"}
            onClick={save}
          >
            <Icon name="save" size="md" />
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
    <div className="flex flex-col items-start text-left">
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
              className="border-line-control rounded-md border bg-surface px-2 py-1 text-ui-title font-semibold"
            />
            <input
              aria-label="Роль агента"
              value={agent.role}
              onChange={(event) => onChange({ role: event.target.value })}
              className="border-line-control text-ink rounded-md border bg-surface px-2 py-1 text-ui-row"
            />
          </div>
        ) : (
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <h1 className="flex h-[var(--control-md)] items-center gap-1 text-ui-title leading-[34px] font-semibold tracking-[-0.01em]">
              <span className="truncate">{agent.name}</span>
              <IconButton
                label="Изменить имя и роль"
                size="sm"
                className="[&_svg]:size-[var(--icon-md)]"
                onClick={() => setEditing(true)}
              >
                <Icon name="pencil" size="md" />
              </IconButton>
            </h1>
            <p className="text-ink text-ui-row leading-snug">
              {agent.role}
            </p>
            <p className="text-xs text-faint">{agent.from}</p>
          </div>
        )}
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-5">
        <div role="radiogroup" aria-label="Цвет" className="flex gap-2">
          {AGENT_HUES.map((hue, index) => (
            <button
              key={hue.label}
              type="button"
              role="radio"
              aria-label={hue.label}
              aria-checked={agent.hue === index}
              onClick={() => onChange({ hue: index })}
              className={cn(
                "size-5 cursor-pointer rounded-full",
                agent.hue === index ? HUE_RING : HUE_REST
              )}
              style={{ backgroundColor: hue.color }}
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
      <MenuTrigger className="border-line-strong text-ui-meta inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border bg-surface px-2.5">
        <Icon name="tag" size="md" />
        {category}
        <Icon name="chevron-down" size="md" />
      </MenuTrigger>
      <MenuContent
        aria-label="Категория"
        className="max-h-80 w-[var(--sidebar-agents)] overflow-y-auto"
      >
        <div className="px-1.5 py-1">
          <label className="border-line-strong flex items-center gap-1.5 rounded-md border bg-surface px-2">
            <Icon name="search" size="md" className="text-subtle" />
            <input
              aria-label="Найти категорию"
              placeholder="Найти категорию"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => event.stopPropagation()}
              className="text-ui-meta placeholder:text-subtle h-7 min-w-0 flex-1 bg-transparent outline-none"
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
              <div className="text-ui-meta text-subtle px-2 py-1">
                {group.title}
              </div>
              {items.map((item) => {
                const count = counts.get(item);
                return (
                  <MenuItem key={item} onClick={() => onChange(item)}>
                    <span className="flex-1">{item}</span>
                    {category === item && (
                      <Icon
                        name="check"
                        size="md"
                        className="text-muted"
                      />
                    )}
                    {count !== undefined && (
                      <span className="text-ui-meta text-subtle">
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
    <div className="rounded-xl mt-5 flex items-center gap-3 border border-accent-tint bg-accent-tint px-3.5 py-3 text-left">
      <Icon name="refresh-cw" size="md" className="shrink-0 text-accent" />
      <span className="min-w-0 flex-1">
        <span className="text-ui block font-medium">Вышла новая версия</span>
        <span className="text-ui-meta text-muted block">{note}</span>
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

function IslandRule() {
  return <span aria-hidden className="h-[var(--icon-lg)] w-px shrink-0 bg-hover" />;
}

function IslandStatus({
  agent,
  onPublish,
  onUnpublish,
}: {
  agent: Agent;
  onPublish: () => void;
  onUnpublish: () => void;
}) {
  if (agent.origin === "library") {
    const author = agent.author ?? "Luminescence";
    return (
      <Link
        href={routes.library}
        title={`Агент ${author} · открыть в библиотеке`}
        className="inline-flex h-[var(--control-sm)] items-center gap-1.5 rounded-full px-2.5 text-ui-row hover:bg-hover"
      >
        <LibraryOriginIcon size={16} />
        Из библиотеки
      </Link>
    );
  }
  const published = Boolean(agent.publication);
  const behind = hasUnpublishedEdits(agent);
  const adds = agent.publication?.adds ?? 0;
  const title = !published
    ? "Опубликовать в библиотеке агентов"
    : behind
      ? "Опубликован · есть неопубликованные правки"
      : "Публикация в библиотеке";
  if (!published) {
    return (
      <button
        type="button"
        title={title}
        className="inline-flex h-[var(--control-sm)] cursor-pointer items-center gap-1.5 rounded-full px-2.5 text-ui-row hover:bg-hover"
        onClick={onPublish}
      >
        <Icon name="globe" size="md" className="text-muted" />
        Опубликовать
      </button>
    );
  }
  return (
    <Menu>
      <MenuTrigger
        title={title}
        className="inline-flex h-[var(--control-sm)] cursor-pointer items-center gap-1.5 rounded-full px-2.5 text-ui hover:bg-hover"
      >
        <Icon
          name="globe"
          size="md"
          className={published ? "text-success" : "text-muted"}
        />
        {published ? "Опубликован" : "Опубликовать"}
        {behind && (
          <span className="size-1.5 rounded-full bg-accent" aria-hidden />
        )}
        {published && (
          <Icon
            name="chevron-down"
            size="md"
            className="text-subtle"
          />
        )}
      </MenuTrigger>
      <MenuContent aria-label="Публикация" side="top">
        {published && (
          <div className="text-ui-meta text-subtle px-2 py-1.5">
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
        className="inline-flex h-[var(--control-sm)] cursor-pointer items-center gap-1.5 rounded-full px-2.5 text-ui hover:bg-hover"
      >
        <Icon name="clock" size="md" />v{version}
      </PopoverTrigger>
      <PopoverContent aria-label="История версий" side="top" className="w-56">
        <p className="text-ui-meta font-medium">История версий</p>
        <p className="text-ui-meta text-subtle mt-1">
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
        className="text-muted inline-flex size-8 cursor-pointer items-center justify-center rounded-full hover:bg-hover"
      >
        <Icon name="ellipsis" size="md" />
      </MenuTrigger>
      <MenuContent aria-label="Действия агента" side="top" align="end">
        <MenuItem onClick={() => commands.newChat(agent, place)}>
          <Icon name="chat" size="md" className="text-muted" />
          Новый чат с агентом
        </MenuItem>
        {place === "mine" && (
          <MenuItem onClick={onOpenFolders}>
            <Icon
              name="circle-user"
              size="md"
              className="text-muted"
            />
            Добавить в папку
          </MenuItem>
        )}
        <MenuItem onClick={() => commands.duplicate(agent, folderId)}>
          <Icon name="copy" size="md" className="text-muted" />
          Дублировать
        </MenuItem>
        {place === "folder" && (
          <MenuItem onClick={() => commands.saveToMine(agent)}>
            <Icon
              name="circle-user"
              size="md"
              className="text-muted"
            />
            Сохранить в Мои агенты
          </MenuItem>
        )}
        <MenuSeparator />
        {place === "mine" ? (
          <MenuItem
            className="text-danger"
            onClick={() => commands.removeFromMine(agent)}
          >
            <Icon name="trash-2" size="md" />
            Убрать из Моих агентов
          </MenuItem>
        ) : (
          folderId && (
            <MenuItem
              className="text-danger"
              onClick={() => commands.deleteFromFolder(agent, folderId)}
            >
              <Icon name="trash-2" size="md" />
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

/** Кадр /agents: коллекция или агент папки, публикация открывается поверх. */
export function AgentsRoute() {
  const place = useAgentUiStore((state) => state.place);
  const folderAgent = useAgentUiStore((state) => state.folderAgent);
  const openSection = useWorkspaceStore((state) => state.openSection);

  useEffect(() => {
    openSection(place === "folder" ? "folders" : "agents");
  }, [openSection, place]);

  if (place === "folder" && folderAgent) {
    return (
      <AgentScreen
        agentId={folderAgent.agentId}
        place="folder"
        folderId={folderAgent.folderId}
      />
    );
  }
  return <MineAgentsScreen />;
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
    const probe = window as Window & { __sb?: string };
    probe.__sb = JSON.stringify(useWorkspaceStore.getState());
  }, [openSection]);

  useEffect(() => {
    if (selected && selected !== mineId) selectMine(selected);
  }, [mineId, selectMine, selected]);

  if (!selected) return null;
  return <AgentScreen agentId={selected} place="mine" />;
}
