"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import {
  Bookmark,
  Check,
  ChevronDown,
  Copy,
  FolderPlus,
  Library,
  MessageSquarePlus,
  MoreHorizontal,
  Pencil,
  Trash2,
} from "lucide-react";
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
  withSavedVersion,
} from "@/features/agents/catalog";
import {
  FoldersTab,
  InstructionTab,
  KnowledgeTab,
  MemoryTab,
  RightsTab,
} from "@/features/agents/components/agent-tabs";
import { AgentMark, GLYPH_OPTIONS, GlyphIcon } from "@/features/agents/glyphs";
import {
  AGENT_HUES,
  type Agent,
  type AgentGlyph,
  CATEGORY_GROUPS,
} from "@/features/agents/model";
import { folderQueries } from "@/features/folders/api";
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
  const [seen, setSeen] = useState(agent);
  // Обновление из библиотеки приходит в кэш, пока черновик не трогали.
  if (agent !== seen) {
    setSeen(agent);
    if (contentSignature(draft) === contentSignature(seen)) setDraft(agent);
  }

  const patch = (next: Partial<Agent>) =>
    setDraft((current) => ({ ...current, ...next }));

  const save = () => {
    const saved = withSavedVersion(draft);
    commands.replace(saved);
    setDraft(saved);
    showToast("Сохранено");
  };

  return (
    <div className="relative flex h-full min-h-0 flex-col bg-background">
      <div className="flex h-12 shrink-0 items-center gap-2 px-4 text-body">
        <span className="text-subtle-foreground">
          {place === "mine" ? "Мои агенты" : "Агенты"}
        </span>
        <span className="text-edge" aria-hidden>
          /
        </span>
        <AgentMark glyph={draft.glyph} hue={draft.hue} size="sm" />
        <span className="truncate font-medium">{draft.name}</span>
        {!dirty && (
          <Check className="size-3.5 text-success" aria-label="Сохранено" />
        )}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex w-full max-w-[760px] flex-col gap-5 px-6 pt-2 pb-28">
          <AgentHeading
            agent={draft}
            place={place}
            onChange={patch}
            onSaveToMine={() => commands.saveToMine(agent)}
          />
          {place === "mine" && hasLibraryUpdate(agent) && (
            <UpdateBanner
              note="Выводы теперь сверяются с задачами из введения. Агент может создавать документы, но сначала спросит. Приложены требования к ВКР."
              onLater={() =>
                commands.replace({ ...agent, updateDismissed: true })
              }
              onUpdate={() => openUpdate(agent.id)}
            />
          )}
          <Tabs defaultValue="instruction">
            <TabsList aria-label="Настройки агента" className="px-0">
              {tabs.map((tab) => (
                <TabsTab key={tab.value} value={tab.value}>
                  {tab.label}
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
                <FoldersTab agent={draft} onChange={patch} />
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
          <IslandStatus
            agent={agent}
            dirty={dirty}
            onPublish={() => openPublish(agent.id)}
            onUnpublish={() => {
              commands.replace({ ...agent, publication: null });
              showToast("Публикация снята");
            }}
          />
          <span className="px-2 text-label text-muted-foreground">
            v{draft.version}
          </span>
          <Button
            variant="primary"
            className="h-8 rounded-full px-3.5"
            disabled={!dirty}
            onClick={save}
          >
            Сохранить
          </Button>
          <AgentMoreMenu
            agent={draft}
            place={place}
            folderId={folderId}
            onChange={patch}
          />
        </div>
      </div>
    </div>
  );
}

function AgentHeading({
  agent,
  place,
  onChange,
  onSaveToMine,
}: {
  agent: Agent;
  place: Place;
  onChange: (patch: Partial<Agent>) => void;
  onSaveToMine: () => void;
}) {
  const [editing, setEditing] = useState(false);
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <div className="flex items-start gap-2">
        <GlyphPicker
          glyph={agent.glyph}
          hue={agent.hue}
          onGlyph={(glyph) => onChange({ glyph })}
        />
        {place === "folder" && (
          <IconButton
            label={
              agent.inMine ? "Открыть в Моих агентах" : "Сохранить в Мои агенты"
            }
            onClick={onSaveToMine}
          >
            <Bookmark className={cn(agent.inMine && "fill-current")} />
          </IconButton>
        )}
      </div>
      {editing ? (
        <div className="flex w-full max-w-md flex-col gap-2">
          <input
            aria-label="Имя агента"
            value={agent.name}
            onChange={(event) => onChange({ name: event.target.value })}
            className="rounded-md border border-input bg-surface px-2 py-1 text-center text-heading font-semibold"
          />
          <input
            aria-label="Роль агента"
            value={agent.role}
            onChange={(event) => onChange({ role: event.target.value })}
            className="rounded-md border border-input bg-surface px-2 py-1 text-center text-body text-muted-foreground"
          />
        </div>
      ) : (
        <div>
          <h1 className="inline-flex items-center gap-1.5 text-[22px] font-semibold tracking-[-0.01em]">
            {agent.name}
            <IconButton
              label="Изменить имя и роль"
              size="sm"
              onClick={() => setEditing(true)}
            >
              <Pencil />
            </IconButton>
          </h1>
          <p className="text-body text-muted-foreground">{agent.role}</p>
        </div>
      )}
      <p className="text-caption text-subtle-foreground">{agent.from}</p>
      <div className="flex flex-wrap items-center justify-center gap-3">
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

function GlyphPicker({
  glyph,
  hue,
  onGlyph,
}: {
  glyph: AgentGlyph;
  hue: number;
  onGlyph: (glyph: AgentGlyph) => void;
}) {
  return (
    <Popover>
      <PopoverTrigger
        aria-label="Сменить иконку"
        className="cursor-pointer rounded-[14px]"
      >
        <AgentMark glyph={glyph} hue={hue} size="lg" />
      </PopoverTrigger>
      <PopoverContent aria-label="Иконка" className="w-[280px] p-2">
        <div className="grid grid-cols-6 gap-1">
          {GLYPH_OPTIONS.map((option) => (
            <button
              key={option.glyph}
              type="button"
              aria-label={option.label}
              aria-pressed={option.glyph === glyph}
              onClick={() => onGlyph(option.glyph)}
              className={cn(
                "flex size-9 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-hover",
                option.glyph === glyph && "bg-active text-foreground"
              )}
            >
              <GlyphIcon glyph={option.glyph} />
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

function CategoryMenu({
  category,
  onChange,
}: {
  category: string;
  onChange: (category: string) => void;
}) {
  return (
    <Menu>
      <MenuTrigger className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-2.5 text-label">
        {category}
        <ChevronDown className="size-3.5 text-subtle-foreground" />
      </MenuTrigger>
      <MenuContent
        aria-label="Категория"
        className="max-h-80 w-56 overflow-y-auto"
      >
        {CATEGORY_GROUPS.map((group) => (
          <div key={group.title} className="py-1">
            <div className="px-2 py-1 text-caption text-subtle-foreground">
              {group.title}
            </div>
            {group.items.map((item) => (
              <MenuItem key={item} onClick={() => onChange(item)}>
                {item}
              </MenuItem>
            ))}
          </div>
        ))}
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
    return (
      <span className="inline-flex items-center gap-1.5 px-2 text-label text-muted-foreground">
        <Library className="size-3.5" />
        Из библиотеки
      </span>
    );
  }
  const published = Boolean(agent.publication);
  return (
    <Menu>
      <MenuTrigger className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2 py-1 text-label hover:bg-hover">
        {(dirty || !published) && (
          <span className="size-1.5 rounded-full bg-accent" aria-hidden />
        )}
        {published ? "Опубликован" : "Опубликовать"}
      </MenuTrigger>
      <MenuContent aria-label="Публикация" side="top">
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

function AgentMoreMenu({
  agent,
  place,
  folderId,
  onChange,
}: {
  agent: Agent;
  place: Place;
  folderId?: string;
  onChange: (patch: Partial<Agent>) => void;
}) {
  const commands = useAgentCommands();
  const { data: tree } = useSuspenseQuery(folderQueries.tree());
  const placed = new Set([
    ...agent.folderIds,
    ...agent.placements.map((item) => item.folderId),
  ]);
  const missing = tree.folders.filter((folder) => !placed.has(folder.id));
  return (
    <Menu>
      <MenuTrigger
        aria-label="Ещё"
        className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:bg-hover"
      >
        <MoreHorizontal className="size-4" />
      </MenuTrigger>
      <MenuContent aria-label="Действия агента" side="top" align="end">
        <MenuItem onClick={() => commands.newChat(agent)}>
          <MessageSquarePlus className="size-4 text-muted-foreground" />
          Новый чат с агентом
        </MenuItem>
        {place === "mine" &&
          missing.map((folder) => (
            <MenuItem
              key={folder.id}
              onClick={() =>
                onChange({
                  folderIds: [...agent.folderIds, folder.id],
                  placements: agent.placements.some(
                    (item) => item.folderId === folder.id
                  )
                    ? agent.placements
                    : [
                        ...agent.placements,
                        {
                          folderId: folder.id,
                          role: "Агент папки",
                          memories: [],
                        },
                      ],
                })
              }
            >
              <FolderPlus className="size-4 text-muted-foreground" />
              Добавить в «{folder.name}»
            </MenuItem>
          ))}
        <MenuItem onClick={() => commands.duplicate(agent, folderId)}>
          <Copy className="size-4 text-muted-foreground" />
          Дублировать
        </MenuItem>
        {place === "folder" && (
          <MenuItem onClick={() => commands.saveToMine(agent)}>
            <Bookmark className="size-4 text-muted-foreground" />
            {agent.inMine ? "Открыть в Моих агентах" : "Сохранить в Мои агенты"}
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
