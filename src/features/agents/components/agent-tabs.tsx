"use client";

import { useState } from "react";

import { Icon } from "@/components/icon";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  improveInstruction,
  knowledgeSummary,
} from "@/features/agents/catalog";
import { GlyphIcon } from "@/features/agents/glyphs";
import {
  AGENT_PLACEMENT_FOLDERS,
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
  placementFolderName,
} from "@/features/agents/model";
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
          <h2 className="text-label flex-1 font-medium">Инструкция</h2>
          <span className="text-meta text-subtle-foreground">
            {agent.instruction.length} симв.
          </span>
          <button
            type="button"
            onClick={() =>
              onChange({ instruction: improveInstruction(agent.instruction) })
            }
            className="text-label inline-flex cursor-pointer items-center gap-1 text-accent"
          >
            <Icon name="sparkles" size="md" />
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
        <ModelCard agent={agent} onChange={onChange} />
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <span className="text-caption text-subtle-foreground">
              Глубина рассуждений
            </span>
            <SegmentedControl
              label="Глубина рассуждений"
              value={agent.auto ? "flex" : agent.depth}
              options={REASONING_DEPTHS.map((option) => ({
                ...option,
                disabled: agent.auto && option.value !== "flex",
              }))}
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
          className="text-label text-muted-foreground flex cursor-pointer items-center gap-1.5 text-left"
        >
          <Icon
            name="chevron-right"
            size="md"
            className={cn("transition-transform", paramsOpen && "rotate-90")}
          />
          Параметры генерации
        </button>
        {paramsOpen && (
          <div className="grid grid-cols-3 gap-3">
            <ParamField
              label="Температура"
              value={agent.temperature}
              onChange={(temperature) => {
                if (temperature !== null) onChange({ temperature });
              }}
            />
            <ParamField
              label="Top-p"
              value={agent.topP}
              onChange={(topP) => {
                if (topP !== null) onChange({ topP });
              }}
            />
            <ParamField
              label="Top-k"
              value={agent.topK ?? 40}
              onChange={(topK) => {
                if (topK !== null) onChange({ topK });
              }}
            />
            <ParamField
              label="Макс. токенов"
              value={agent.maxTokens ?? 4096}
              onChange={(maxTokens) => {
                if (maxTokens !== null) onChange({ maxTokens });
              }}
            />
            <ParamField
              label="Seed"
              value={agent.seed ?? null}
              onChange={(seed) => onChange({ seed })}
            />
            <ParamField
              label="Штраф повторов"
              value={agent.repeatPenalty ?? 0}
              onChange={(repeatPenalty) => {
                if (repeatPenalty !== null) onChange({ repeatPenalty });
              }}
            />
          </div>
        )}
      </section>
    </div>
  );
}

const SELECTED_MODEL = {
  name: "Claude Sonnet 5.5",
  detail: "Anthropic · 1M · баланс · $$",
};

function ModelCard({
  agent,
  onChange,
}: {
  agent: Agent;
  onChange: (patch: Partial<Agent>) => void;
}) {
  return (
    <div
      className={cn(
        "rounded-xl flex items-center gap-3 p-3",
        agent.auto
          ? "border border-[#dcdcf7] bg-[#f7f7fe]"
          : "border-border-strong border bg-surface"
      )}
    >
      {agent.auto ? (
        <>
          <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-[6px] bg-[rgb(238,238,252)]">
            <Icon name="sparkles" size="md" />
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-[13.5px] font-medium text-accent">Auto</span>
            <span className="text-xs text-subtle-foreground">
              Модель подбирается под каждый запрос
            </span>
          </span>
        </>
      ) : (
        <span className="flex min-w-0 flex-1 items-center gap-2.5">
          <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#FBEFE7] text-[13px] font-semibold text-[#C2410C]">
            A
          </span>
          <span className="flex min-w-0 flex-col">
            <span className="inline-flex items-center gap-1.5 text-[13.5px] font-medium">
              {SELECTED_MODEL.name}
              <Icon
                name="chevron-down"
                size="md"
                className="text-subtle-foreground"
              />
            </span>
            <span className="text-xs text-subtle-foreground">
              {SELECTED_MODEL.detail}
            </span>
          </span>
        </span>
      )}
      <Switch
        checked={agent.auto}
        onCheckedChange={(auto) => onChange({ auto })}
        aria-label="Auto"
        title={
          agent.auto ? "Выключить и выбрать модель" : "Включить умный выбор"
        }
      />
    </div>
  );
}

function formatParam(value: number | null): string {
  if (value === null) return "—";
  return new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 3 }).format(
    value
  );
}

function parseParam(value: string): number | null {
  const trimmed = value.trim();
  if (trimmed === "" || trimmed === "—" || trimmed === "-") return null;
  const parsed = Number(trimmed.replace(/\s/g, "").replace(",", "."));
  return Number.isFinite(parsed) ? parsed : null;
}

function ParamField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number | null;
  onChange: (value: number | null) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <label className="text-caption text-subtle-foreground flex flex-col gap-1">
      {label}
      <input
        aria-label={label}
        value={draft ?? formatParam(value)}
        onFocus={() => setDraft(formatParam(value))}
        onBlur={() => setDraft(null)}
        onChange={(event) => {
          setDraft(event.target.value);
          onChange(parseParam(event.target.value));
        }}
        className="border-input text-body text-foreground rounded-md border bg-surface px-2 py-1.5"
      />
    </label>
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
        <h2 className="text-label flex-1 font-medium">Где агент ищет</h2>
        <span className="text-meta text-subtle-foreground">
          {knowledgeSummary(agent.knowledge)}
        </span>
      </div>
      <ul className="rounded-xl border-border-strong overflow-hidden border">
        {agent.knowledge.map((item) => (
          <li
            key={item.id}
            className="group border-separator flex items-center gap-2.5 border-b px-3 py-2.5 last:border-b-0"
          >
            {item.locked ? (
              <span className="text-subtle-foreground inline-flex items-center gap-1">
                <GlyphIcon glyph="folder" size={14} strokeWidth={2.25} />
                <Icon name="lock" size="sm" />
              </span>
            ) : item.label.startsWith("#") ? (
              <span className="text-caption text-subtle-foreground inline-flex w-3.5 justify-center font-medium">
                #
              </span>
            ) : (
              <Icon name="book" size="md" className="text-subtle-foreground" />
            )}
            <span className="text-body min-w-0 flex-1 truncate">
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
                label="Убрать"
                aria-label={`Убрать ${item.label}`}
                className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
                onClick={() => remove(item.id)}
              >
                <Icon name="close" size="md" />
              </IconButton>
            )}
          </li>
        ))}
      </ul>
      {available.length > 0 && (
        <Menu>
          <MenuTrigger className="text-label text-muted-foreground inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.5 hover:bg-hover">
            <Icon name="plus" size="sm" />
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
  search: "search",
  web: "globe",
  edit: "pencil",
  create: "document",
  del: "trash-2",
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
    <ul className="rounded-xl border-border-strong overflow-hidden border">
      {PERMISSIONS.map((permission) => {
        const permissionIcon = PERMISSION_ICON[permission.key];
        return (
          <li
            key={permission.key}
            className="border-separator flex flex-wrap items-center gap-3 border-b px-3 py-2.5 last:border-b-0"
          >
            <Icon
              name={permissionIcon}
              size="md"
              className="text-muted-foreground"
            />
            <span className="text-body min-w-32 flex-1">
              {permission.label}
            </span>
            <div
              role="radiogroup"
              aria-label={permission.label}
              className="bg-separator grid grid-cols-3 gap-0.5 rounded-md p-0.5"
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
                      "text-label cursor-pointer rounded-[5px] px-2.5 py-1",
                      selected
                        ? "shadow-node bg-surface"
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
  addOpen = false,
  onAddOpenChange,
}: {
  agent: Agent;
  onChange: (patch: Partial<Agent>) => void;
  addOpen?: boolean;
  onAddOpenChange?: (open: boolean) => void;
}) {
  const showToast = useToastStore((state) => state.showToast);
  const missing = AGENT_PLACEMENT_FOLDERS.filter(
    (folder) => !agent.placements.some((item) => item.folderId === folder.id)
  );
  return (
    <div className="flex flex-col gap-3">
      <ul className="rounded-xl border-border-strong overflow-hidden border">
        {agent.placements.map((placement) => {
          const name = placementFolderName(placement.folderId);
          return (
            <li
              key={placement.folderId}
              className="group border-separator flex items-center gap-3 border-b px-3 py-2.5 last:border-b-0"
            >
              <span className="text-caption inline-flex size-7 items-center justify-center rounded-lg bg-accent-tint font-semibold text-accent">
                {name.slice(0, 1)}
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-body truncate font-medium">{name}</span>
                <span className="text-caption text-subtle-foreground truncate">
                  {placement.role}
                </span>
              </span>
              <button
                type="button"
                title="Память агента в этой папке"
                onClick={() =>
                  showToast(`Откроется память агента в папке «${name}»`)
                }
                className="text-xs text-muted-foreground cursor-pointer rounded-md px-2 py-1 hover:bg-hover"
              >
                {placement.memories.length === 0
                  ? "Память пуста"
                  : `Память · ${placement.memories.length}`}
              </button>
              <IconButton
                size="xs"
                label={`Убрать из папки ${name}`}
                className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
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
                <Icon name="close" size="md" />
              </IconButton>
            </li>
          );
        })}
      </ul>
      <div className="flex flex-wrap items-center gap-3">
        {missing.length > 0 && (
          <Menu open={addOpen} onOpenChange={onAddOpenChange}>
            <MenuTrigger className="border-border-strong text-label inline-flex cursor-pointer items-center gap-1.5 rounded-lg border bg-surface px-2.5 py-1.5">
              <Icon name="plus" size="sm" />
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
                  <span className="text-caption inline-flex size-6 items-center justify-center rounded-md bg-accent-tint font-semibold text-accent">
                    {folder.name.slice(0, 1)}
                  </span>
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
      <label className="rounded-xl border-border-strong flex items-center gap-3 border px-3 py-3">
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
          <h2 className="text-label flex-1 font-medium">Что агент помнит</h2>
          <span className="text-meta text-subtle-foreground">
            {placement.memories.length}
          </span>
        </div>
        <ul className="rounded-xl border-border-strong overflow-hidden border">
          {placement.memories.map((memory) => (
            <li
              key={memory.id}
              className="group border-separator flex items-start gap-2 border-b px-3 py-2.5 last:border-b-0"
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
                aria-label="Забыть запись"
                className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
                onClick={() =>
                  write({
                    ...placement,
                    memories: placement.memories.filter(
                      (item) => item.id !== memory.id
                    ),
                  })
                }
              >
                <Icon name="close" size="md" />
              </IconButton>
            </li>
          ))}
          <li className="px-3 py-2">
            <input
              value={text}
              aria-label="Новая запись памяти"
              placeholder="Запомнить вручную…"
              onChange={(event) => setText(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== "Enter") return;
                const trimmed = text.trim();
                if (!trimmed) return;
                const item = {
                  id: `mem-${trimmed.length}-${placement.memories.length}`,
                  text: trimmed,
                  source: "добавлено вручную · сегодня",
                };
                write({
                  ...placement,
                  memories: [...placement.memories, item],
                });
                setText("");
              }}
              className="text-body placeholder:text-subtle-foreground w-full bg-transparent outline-none"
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
