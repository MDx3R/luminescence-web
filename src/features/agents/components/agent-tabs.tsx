"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import {
  ChevronDown,
  FilePlus,
  Globe,
  Lock,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  improveInstruction,
  knowledgeSummary,
} from "@/features/agents/catalog";
import {
  type Agent,
  type FolderPlacement,
  HISTORY_MODES,
  type HistoryMode,
  KNOWLEDGE_CATALOG,
  type KnowledgeItem,
  type PermissionKey,
  type PermissionMode,
  PERMISSION_MODES,
  PERMISSIONS,
  REASONING_DEPTHS,
  type ReasoningDepth,
  folderPlacement,
} from "@/features/agents/model";
import { folderQueries } from "@/features/folders/api";
import { cn } from "@/lib/utils";
import { useToastStore } from "@/stores/toast";

export function InstructionTab({
  agent,
  onChange,
}: {
  agent: Agent;
  onChange: (patch: Partial<Agent>) => void;
}) {
  const [paramsOpen, setParamsOpen] = useState(false);
  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <h2 className="flex-1 text-label font-medium">Инструкция</h2>
          <span className="text-meta text-subtle-foreground">
            {agent.instruction.length} симв.
          </span>
          <button
            type="button"
            onClick={() =>
              onChange({ instruction: improveInstruction(agent.instruction) })
            }
            className="inline-flex cursor-pointer items-center gap-1 text-label text-accent"
          >
            <Sparkles className="size-3.5" />
            Улучшить
          </button>
        </div>
        <Textarea
          aria-label="Инструкция агенту"
          rows={7}
          value={agent.instruction}
          placeholder="Кто он, что делает, как отвечает, на что опирается"
          onChange={(event) => onChange({ instruction: event.target.value })}
          className="min-h-36 resize-y leading-relaxed"
        />
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-label font-medium">Модель</h2>
        <div className="flex items-center gap-3 rounded-xl bg-accent-soft px-3.5 py-3">
          <Sparkles className="size-4 shrink-0 text-accent" />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-body font-medium">Auto</span>
            <span className="text-caption text-muted-foreground">
              Модель подбирается под каждый запрос
            </span>
          </span>
          <Switch
            checked={agent.auto}
            onCheckedChange={(auto) => onChange({ auto })}
            aria-label="Auto"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <span className="text-caption text-subtle-foreground">
              Глубина рассуждений
            </span>
            <SegmentedControl
              label="Глубина рассуждений"
              value={agent.depth}
              options={REASONING_DEPTHS}
              onValueChange={(depth: ReasoningDepth) => onChange({ depth })}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="text-caption text-subtle-foreground">
              Длинная история
            </span>
            <SegmentedControl
              label="Длинная история"
              value={agent.history}
              options={HISTORY_MODES}
              onValueChange={(history: HistoryMode) => onChange({ history })}
            />
          </div>
        </div>
        <button
          type="button"
          aria-expanded={paramsOpen}
          onClick={() => setParamsOpen((open) => !open)}
          className="flex cursor-pointer items-center gap-1.5 text-left text-label text-muted-foreground"
        >
          <ChevronDown
            className={cn(
              "size-3.5 transition-transform",
              paramsOpen && "rotate-180"
            )}
          />
          Параметры генерации
        </button>
        {paramsOpen && (
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-caption text-subtle-foreground">
              Температура
              <input
                type="number"
                min={0}
                max={2}
                step={0.1}
                value={agent.temperature}
                onChange={(event) =>
                  onChange({ temperature: Number(event.target.value) })
                }
                className="rounded-md border border-input bg-surface px-2 py-1.5 text-body text-foreground"
              />
            </label>
            <label className="flex flex-col gap-1 text-caption text-subtle-foreground">
              Разнообразие
              <input
                type="number"
                min={0}
                max={1}
                step={0.05}
                value={agent.topP}
                onChange={(event) =>
                  onChange({ topP: Number(event.target.value) })
                }
                className="rounded-md border border-input bg-surface px-2 py-1.5 text-body text-foreground"
              />
            </label>
          </div>
        )}
      </section>
    </div>
  );
}

export function KnowledgeTab({
  agent,
  onChange,
}: {
  agent: Agent;
  onChange: (patch: Partial<Agent>) => void;
}) {
  const available = KNOWLEDGE_CATALOG.filter(
    (item) => !agent.knowledge.some((known) => known.id === item.id)
  );
  const remove = (id: string) =>
    onChange({
      knowledge: agent.knowledge.filter(
        (item) => item.id !== id || item.locked
      ),
    });
  const add = (item: KnowledgeItem) =>
    onChange({ knowledge: [...agent.knowledge, item] });

  return (
    <section className="flex flex-col gap-2">
      <div className="flex items-baseline gap-3">
        <h2 className="flex-1 text-label font-medium">Где агент ищет</h2>
        <span className="text-meta text-subtle-foreground">
          {knowledgeSummary(agent.knowledge)}
        </span>
      </div>
      <ul className="overflow-hidden rounded-xl border border-border-strong">
        {agent.knowledge.map((item) => (
          <li
            key={item.id}
            className="flex items-center gap-2.5 border-b border-separator px-3 py-2.5 last:border-b-0"
          >
            {item.locked ? (
              <Lock className="size-3.5 text-subtle-foreground" />
            ) : (
              <span className="size-3.5 rounded-sm border border-accent-border bg-accent-soft" />
            )}
            <span className="min-w-0 flex-1 truncate text-body">
              {item.label}
            </span>
            {!item.locked && item.count > 0 && (
              <span className="text-caption text-subtle-foreground">
                {item.count} док.
              </span>
            )}
            {!item.locked && (
              <IconButton
                size="xs"
                label={`Убрать ${item.label}`}
                onClick={() => remove(item.id)}
              >
                <Trash2 />
              </IconButton>
            )}
          </li>
        ))}
      </ul>
      {available.length > 0 && (
        <Menu>
          <MenuTrigger className="inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.5 text-label text-muted-foreground hover:bg-hover">
            <Plus className="size-3.5" />
            Добавить области, теги или документы
          </MenuTrigger>
          <MenuContent aria-label="Знания" className="w-56">
            {available.map((item) => (
              <MenuItem key={item.id} onClick={() => add(item)}>
                <span className="flex-1">{item.label}</span>
                <span className="text-caption text-subtle-foreground">
                  {item.count} док.
                </span>
              </MenuItem>
            ))}
          </MenuContent>
        </Menu>
      )}
    </section>
  );
}

const PERMISSION_ICON = {
  search: Search,
  web: Globe,
  edit: Pencil,
  create: FilePlus,
  del: Trash2,
} as const;

export function RightsTab({
  agent,
  onChange,
}: {
  agent: Agent;
  onChange: (patch: Partial<Agent>) => void;
}) {
  const setMode = (key: PermissionKey, mode: PermissionMode) =>
    onChange({ permissions: { ...agent.permissions, [key]: mode } });
  return (
    <ul className="overflow-hidden rounded-xl border border-border-strong">
      {PERMISSIONS.map((permission) => {
        const Icon = PERMISSION_ICON[permission.key];
        return (
          <li
            key={permission.key}
            className="flex flex-wrap items-center gap-3 border-b border-separator px-3 py-2.5 last:border-b-0"
          >
            <Icon className="size-4 text-muted-foreground" />
            <span className="min-w-32 flex-1 text-body">
              {permission.label}
            </span>
            <div
              role="radiogroup"
              aria-label={permission.label}
              className="grid grid-cols-3 gap-0.5 rounded-md bg-separator p-0.5"
            >
              {PERMISSION_MODES.map((mode) => {
                const selected =
                  agent.permissions[permission.key] === mode.value;
                return (
                  <button
                    key={mode.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setMode(permission.key, mode.value)}
                    className={cn(
                      "cursor-pointer rounded-[5px] px-2.5 py-1 text-label",
                      selected
                        ? "bg-surface shadow-node"
                        : "text-muted-foreground",
                      selected && mode.value === "no" && "text-danger",
                      selected && mode.value !== "no" && "text-foreground"
                    )}
                  >
                    {mode.label}
                  </button>
                );
              })}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function FoldersTab({
  agent,
  onChange,
}: {
  agent: Agent;
  onChange: (patch: Partial<Agent>) => void;
}) {
  const { data: tree } = useSuspenseQuery(folderQueries.tree());
  const missing = tree.folders.filter(
    (folder) => !agent.placements.some((item) => item.folderId === folder.id)
  );
  return (
    <div className="flex flex-col gap-3">
      <ul className="overflow-hidden rounded-xl border border-border-strong">
        {agent.placements.map((placement) => {
          const folder = tree.folders.find(
            (item) => item.id === placement.folderId
          );
          const name = folder?.name ?? placement.folderId;
          return (
            <li
              key={placement.folderId}
              className="flex items-center gap-3 border-b border-separator px-3 py-2.5 last:border-b-0"
            >
              <span className="inline-flex size-7 items-center justify-center rounded-md bg-accent-tint text-caption font-semibold text-accent">
                {name.slice(0, 1)}
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-body font-medium">{name}</span>
                <span className="truncate text-caption text-subtle-foreground">
                  {placement.role}
                </span>
              </span>
              <MemoryPopover placement={placement} />
              <IconButton
                size="xs"
                label={`Убрать из папки ${name}`}
                onClick={() =>
                  onChange({
                    placements: agent.placements.filter(
                      (item) => item.folderId !== placement.folderId
                    ),
                    folderIds: agent.folderIds.filter(
                      (id) => id !== placement.folderId
                    ),
                  })
                }
              >
                <Trash2 />
              </IconButton>
            </li>
          );
        })}
      </ul>
      <div className="flex flex-wrap items-center gap-3">
        {missing.length > 0 && (
          <Menu>
            <MenuTrigger className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-2.5 py-1.5 text-label">
              <Plus className="size-3.5" />
              Добавить в папку
            </MenuTrigger>
            <MenuContent aria-label="Папки">
              {missing.map((folder) => (
                <MenuItem
                  key={folder.id}
                  onClick={() =>
                    onChange({
                      placements: [
                        ...agent.placements,
                        {
                          folderId: folder.id,
                          role: "Агент папки",
                          memories: [],
                        },
                      ],
                      folderIds: agent.folderIds.includes(folder.id)
                        ? agent.folderIds
                        : [...agent.folderIds, folder.id],
                    })
                  }
                >
                  {folder.name}
                </MenuItem>
              ))}
            </MenuContent>
          </Menu>
        )}
        <p className="text-caption text-subtle-foreground">
          Инструкция, модель, права и знания — общие. Память у каждой папки
          своя.
        </p>
      </div>
    </div>
  );
}

function MemoryPopover({ placement }: { placement: FolderPlacement }) {
  return (
    <Popover>
      <PopoverTrigger className="cursor-pointer text-label text-muted-foreground hover:text-foreground">
        Память · {placement.memories.length}
      </PopoverTrigger>
      <PopoverContent aria-label="Память папки" className="w-80 p-3">
        {placement.memories.length === 0 ? (
          <p className="text-label text-subtle-foreground">
            В этой папке агент ещё ничего не запомнил.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {placement.memories.map((memory) => (
              <li key={memory.id} className="flex flex-col gap-0.5">
                <span className="text-label">{memory.text}</span>
                <span className="text-caption text-subtle-foreground">
                  {memory.source}
                </span>
              </li>
            ))}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  );
}

export function MemoryTab({
  agent,
  folderId,
  onChange,
}: {
  agent: Agent;
  folderId: string;
  onChange: (patch: Partial<Agent>) => void;
}) {
  const showToast = useToastStore((state) => state.showToast);
  const placement = folderPlacement(agent, folderId) ?? {
    folderId,
    role: "Агент папки",
    memories: [],
  };
  const [text, setText] = useState("");
  const write = (next: FolderPlacement) =>
    onChange({
      placements: [
        ...agent.placements.filter((item) => item.folderId !== folderId),
        next,
      ],
    });

  return (
    <div className="flex flex-col gap-4">
      <label className="flex items-center gap-3 rounded-xl border border-border-strong px-3 py-3">
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-body font-medium">Помнить между чатами</span>
          <span className="text-caption text-subtle-foreground">
            Решения, договорённости и ваши предпочтения в этой папке
          </span>
        </span>
        <Switch
          checked={agent.memoryEnabled}
          onCheckedChange={(memoryEnabled) => onChange({ memoryEnabled })}
          aria-label="Помнить между чатами"
        />
      </label>
      <section className="flex flex-col gap-2">
        <div className="flex items-baseline">
          <h2 className="flex-1 text-label font-medium">Что агент помнит</h2>
          <span className="text-meta text-subtle-foreground">
            {placement.memories.length}
          </span>
        </div>
        <ul className="overflow-hidden rounded-xl border border-border-strong">
          {placement.memories.map((memory) => (
            <li
              key={memory.id}
              className="group flex items-start gap-2 border-b border-separator px-3 py-2.5 last:border-b-0"
            >
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-body">{memory.text}</span>
                <span className="text-caption text-subtle-foreground">
                  {memory.source}
                </span>
              </span>
              <IconButton
                size="xs"
                label="Забыть"
                className="opacity-0 group-hover:opacity-100"
                onClick={() =>
                  write({
                    ...placement,
                    memories: placement.memories.filter(
                      (item) => item.id !== memory.id
                    ),
                  })
                }
              >
                <Trash2 />
              </IconButton>
            </li>
          ))}
          <li className="px-3 py-2">
            <input
              value={text}
              aria-label="Запомнить вручную"
              placeholder="Запомнить вручную..."
              onChange={(event) => setText(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== "Enter") return;
                const trimmed = text.trim();
                if (!trimmed) return;
                const item = {
                  id: `mem-${trimmed.length}-${placement.memories.length}`,
                  text: trimmed,
                  source: "добавлено вручную · только что",
                };
                write({
                  ...placement,
                  memories: [...placement.memories, item],
                });
                setText("");
              }}
              className="w-full bg-transparent text-body outline-none placeholder:text-subtle-foreground"
            />
          </li>
        </ul>
        <Button
          variant="ghost"
          className="w-fit px-0 text-danger hover:bg-transparent hover:text-danger"
          onClick={() => {
            const previous = placement.memories;
            write({ ...placement, memories: [] });
            showToast("Память очищена", {
              label: "Отменить",
              onSelect: () => write({ ...placement, memories: previous }),
            });
          }}
        >
          Очистить память
        </Button>
      </section>
    </div>
  );
}
