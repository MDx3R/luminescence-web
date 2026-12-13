"use client";

import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import {
  AGENT_AVATAR_HUES,
  AGENT_HUE_LABELS,
  AgentGlyph,
  CANONICAL_PERMISSIONS,
  IconPicker,
  getAgentFolderMemory,
  isAgentReadOnlyInFolder,
  normalizePermissionMode,
  type AgentAvatarHue,
  type AgentRecord,
  type IconPickerMode,
  type PermissionId,
  type PermissionMode,
} from "@/entities/agent";
import { folderTreeQueryOptions } from "@/entities/folder";
import {
  DEFAULT_GENERATION_PARAMS,
  LONG_HISTORY_OPTIONS,
  ModelConfig,
  REASONING_DEPTH_OPTIONS,
  isGenerationParamsDirty,
  modelCatalogQueryOptions,
} from "@/entities/model";
import {
  countSourcesInKnowledgeBase,
  formatTagHash,
  knowledgeBasesQueryOptions,
  normalizeTagName,
  sourceTagsQueryOptions,
  sourcesQueryOptions,
} from "@/entities/source";
import { useAgentMutations } from "@/features/manage-agents/api/mutations";
import {
  getLinkedFoldersSummary,
  useManageAgentsStore,
  type AgentEditorTab,
} from "@/features/manage-agents/model/store";
import { formatCount } from "@/shared/lib/plural";
import { useSaveShortcut } from "@/shared/lib/use-save-shortcut";
import { cn } from "@/shared/lib/utils";
import { useToastStore } from "@/shared/model/toast";
import { Button } from "@/shared/ui/button";
import { Checkbox } from "@/shared/ui/checkbox";
import { Chip } from "@/shared/ui/chip";
import { Icon } from "@/shared/ui/icon";
import { IconButton } from "@/shared/ui/icon-button";
import { PanelKnowledge } from "@/shared/ui/panel";
import { SegmentedControl } from "@/shared/ui/segmented-control";
import { Switch } from "@/shared/ui/switch";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/shared/ui/tabs";
import { TextInput } from "@/shared/ui/text-input";
import { Textarea } from "@/shared/ui/textarea";
import { Tile } from "@/shared/ui/tile";

import { AgentBottomIsland } from "./agent-bottom-island";
import {
  AgentCategoryPicker,
  HUE_DOT_CLASS,
  formatAgentOrigin,
  formatMemoryProvenance,
  resolveDefaultAgentCategory,
} from "./agent-category-picker";

const PERMISSION_MODE_LABELS: Readonly<Record<PermissionMode, string>> = {
  always: "Всегда",
  ask: "Спрашивать",
  no: "Запретить",
};

function isAgentEditorTab(value: unknown): value is AgentEditorTab {
  return (
    value === "instr" ||
    value === "know" ||
    value === "mem" ||
    value === "perm" ||
    value === "folders"
  );
}

function isReasoningDepth(
  value: string
): value is AgentRecord["model"]["depth"] {
  return (
    value === "flex" || value === "low" || value === "mid" || value === "high"
  );
}

function isLongHistoryMode(
  value: string
): value is AgentRecord["model"]["history"] {
  return value === "compress" || value === "window";
}

export interface AgentEditorProps {
  agent: AgentRecord;
  /** Если редактор открыт внутри конкретной папки, задаётся её ID. */
  folderId?: string;
  onDirtyChange?: (dirty: boolean) => void;
  onDeleted?: () => void;
  onSelectAgent?: (agentId: string) => void;
}

/**
 * Единый лист редактора агента (`.agent-sheet`, `Agents.dc.html@37f6649` и `MyAgents.dc.html@37f6649`):
 * шапка `.agent-hero` с инлайн-редактированием имени/роли, полоса оттенков и категории `.agent-meta-bar`,
 * 4 вкладки (плюс 5-я «Папки» для глобальных агентов) и плавающий островок действий внизу.
 */
export function AgentEditor({
  agent,
  folderId,
  onDirtyChange,
  onDeleted,
  onSelectAgent,
}: AgentEditorProps) {
  const activeEditorTab = useManageAgentsStore(
    (state) => state.activeEditorTab
  );
  const setActiveEditorTab = useManageAgentsStore(
    (state) => state.setActiveEditorTab
  );
  const openPublishDialog = useManageAgentsStore(
    (state) => state.openPublishDialog
  );
  const openUpdateDialog = useManageAgentsStore(
    (state) => state.openUpdateDialog
  );
  const showToast = useToastStore((state) => state.showToast);

  const [iconPickerOpen, setIconPickerOpen] = useState(false);
  const [editingIdentity, setEditingIdentity] = useState(false);
  const [category, setCategory] = useState(() =>
    resolveDefaultAgentCategory(agent)
  );
  const [dismissedUpdate, setDismissedUpdate] = useState(false);
  const [paramsOpen, setParamsOpen] = useState(false);
  const [topK, setTopK] = useState("40");
  const [seed, setSeed] = useState("");
  const [repetitionPenalty, setRepetitionPenalty] = useState("0");
  const [knowledgePickerOpen, setKnowledgePickerOpen] = useState(false);
  const [newTagInput, setNewTagInput] = useState("");
  const [memoryEnabled, setMemoryEnabled] = useState(true);
  const [newMemoryInput, setNewMemoryInput] = useState("");
  const [isDirty, setIsDirty] = useState(false);
  const [isRewritingInstr, setIsRewritingInstr] = useState(false);

  const { data: models = [] } = useQuery(modelCatalogQueryOptions());
  const { data: knowledgeBases = [] } = useQuery(knowledgeBasesQueryOptions());
  const { data: allSources = [] } = useQuery(sourcesQueryOptions());
  const { data: allTags = [] } = useQuery(sourceTagsQueryOptions());
  const { data: folderTree } = useQuery(folderTreeQueryOptions());

  const {
    saveAgent,
    duplicateAgent,
    deleteAgent,
    moveAgentToMyAgents,
    copyAgentToMyAgents,
    makeLocalAgentCopy,
    addMemoryEntry,
    clearMemory,
  } = useAgentMutations();

  const isFolderMode = Boolean(folderId);
  const isReadOnlyInFolder = Boolean(
    folderId && isAgentReadOnlyInFolder(agent, folderId)
  );
  const isLocal = agent.scope.kind === "local";
  const showFoldersTab = agent.scope.kind === "global" && !isFolderMode;
  // В «Моих агентах» память привязана к конкретной папке и открывается на вкладке «Папки» (MyAgents.dc.html).
  const showMemoryTab = !showFoldersTab;

  const effectiveTab: AgentEditorTab =
    (!showFoldersTab && activeEditorTab === "folders") ||
    (!showMemoryTab && activeEditorTab === "mem")
      ? "instr"
      : activeEditorTab;

  function markDirty(nextDirty: boolean) {
    setIsDirty(nextDirty);
    onDirtyChange?.(nextDirty);
  }

  function handleSaveExplicit() {
    if (isReadOnlyInFolder) return;
    saveAgent(agent, "Сохранено");
    markDirty(false);
  }

  useSaveShortcut(() => {
    if (!isReadOnlyInFolder) {
      handleSaveExplicit();
    }
  });

  const foldersById = Object.fromEntries(
    (folderTree?.folders ?? []).map((folder) => [
      folder.id,
      { id: folder.id, name: folder.name },
    ])
  );
  const linkedFolders = getLinkedFoldersSummary(agent, foldersById);
  const currentMemory = folderId
    ? getAgentFolderMemory(agent, folderId)
    : agent.memory;

  const selectedModelEntry =
    models.find((entry) => entry.id === agent.model.modelId) ?? models[0];

  const generationParams = {
    temperature: agent.model.temperature,
    topP: agent.model.topP,
    maxTokens: agent.model.maxTokens,
  };
  const extraParamsDirty =
    topK !== "40" || seed !== "" || repetitionPenalty !== "0";

  function patchAgent(patch: Partial<AgentRecord>, setsDirty = true) {
    if (isReadOnlyInFolder) return;
    saveAgent({ ...agent, ...patch });
    if (setsDirty) {
      markDirty(true);
    }
  }

  const currentHue: AgentAvatarHue =
    agent.icon.kind === "photo" ? "accent" : agent.icon.hue;

  function handleIconModeChange(mode: IconPickerMode) {
    if (mode === "letter") {
      patchAgent(
        {
          icon: {
            kind: "letter",
            letter:
              agent.icon.kind === "letter"
                ? agent.icon.letter
                : agent.name.slice(0, 1).toUpperCase() || "А",
            hue: currentHue,
          },
        },
        false
      );
    } else if (mode === "glyph") {
      patchAgent(
        {
          icon: {
            kind: "glyph",
            glyph: agent.icon.kind === "glyph" ? agent.icon.glyph : "sparkles",
            hue: currentHue,
          },
        },
        false
      );
    } else if (mode === "emoji") {
      patchAgent(
        {
          icon: {
            kind: "emoji",
            emoji: agent.icon.kind === "emoji" ? agent.icon.emoji : "📚",
            hue: currentHue,
          },
        },
        false
      );
    }
  }

  function handleIconHueSelect(hue: AgentAvatarHue) {
    if (agent.icon.kind === "photo") return;
    patchAgent({ icon: { ...agent.icon, hue } }, false);
  }

  function handlePermissionChange(
    permissionId: PermissionId,
    mode: PermissionMode
  ) {
    const normalized = normalizePermissionMode(permissionId, mode);
    patchAgent({
      permissions: {
        ...agent.permissions,
        [permissionId]: normalized,
      },
    });
  }

  function toggleKnowledgeBase(kbId: string) {
    const exists = agent.kbIds.includes(kbId);
    patchAgent({
      kbIds: exists
        ? agent.kbIds.filter((id) => id !== kbId)
        : [...agent.kbIds, kbId],
    });
  }

  function toggleTag(tagName: string) {
    const normalized = normalizeTagName(tagName);
    if (!normalized) return;
    const exists = agent.tags.includes(normalized);
    patchAgent({
      tags: exists
        ? agent.tags.filter((item) => item !== normalized)
        : [...agent.tags, normalized],
    });
  }

  function handleAddTag() {
    const normalized = normalizeTagName(newTagInput);
    if (!normalized) return;
    if (!agent.tags.includes(normalized)) {
      patchAgent({ tags: [...agent.tags, normalized] });
    }
    setNewTagInput("");
  }

  function handleAddMemory() {
    if (!newMemoryInput.trim()) return;
    addMemoryEntry(agent, folderId ?? null, newMemoryInput);
    setNewMemoryInput("");
  }

  function handleRemoveMemoryEntry(entryId: string) {
    if (folderId && agent.scope.kind === "global") {
      const existing = agent.folderMemory[folderId] ?? [];
      saveAgent(
        {
          ...agent,
          folderMemory: {
            ...agent.folderMemory,
            [folderId]: existing.filter((entry) => entry.id !== entryId),
          },
        },
        "Запись забыта"
      );
      return;
    }
    saveAgent(
      {
        ...agent,
        memory: agent.memory.filter((entry) => entry.id !== entryId),
      },
      "Запись забыта"
    );
  }

  function handleRewriteInstruction() {
    if (isReadOnlyInFolder || isRewritingInstr) return;
    setIsRewritingInstr(true);
    const rewritten = agent.instruction.includes("Ты помогаешь")
      ? agent.instruction.replace("Ты помогаешь", "Ты — помощник")
      : agent.instruction;
    patchAgent({ instruction: rewritten });
    setIsRewritingInstr(false);
    showToast("Инструкция переписана · Ctrl + Z — вернуть");
  }

  function handleCycleManualModel() {
    if (models.length === 0) return;
    const currentIndex = models.findIndex(
      (entry) => entry.id === agent.model.modelId
    );
    const nextModel = models[(currentIndex + 1) % models.length];
    if (!nextModel) return;
    patchAgent({
      model: { ...agent.model, auto: false, modelId: nextModel.id },
    });
  }

  const attachedKbs = knowledgeBases.filter((kb) =>
    agent.kbIds.includes(kb.id)
  );
  const attachedKnowledgeSources = [
    ...attachedKbs.map((kb) => {
      const count = countSourcesInKnowledgeBase(allSources, kb.id);
      return {
        isBase: true,
        icon: "database" as const,
        label: kb.name,
        meta: `${count} док.`,
      };
    }),
    ...agent.tags.map((tag) => ({
      isBase: false,
      label: formatTagHash(tag),
    })),
  ];
  const totalAttachedDocs = attachedKbs.reduce(
    (sum, kb) => sum + countSourcesInKnowledgeBase(allSources, kb.id),
    0
  );
  const knowledgeReachMeta =
    isFolderMode || isLocal
      ? `папка + ${totalAttachedDocs} док.`
      : `${totalAttachedDocs} док.`;

  return (
    <>
      <div className="mx-auto box-border flex w-full max-w-[calc(var(--column-w)+var(--space-5))] flex-col gap-[var(--space-5)] px-[var(--space-10)] pt-[var(--space-10)] pb-[calc(var(--space-12)*2)]">
        {/* .agent-hero */}
        <div className="flex items-start gap-[var(--space-4)]">
          <PopoverPrimitive.Root
            open={iconPickerOpen}
            onOpenChange={setIconPickerOpen}
          >
            <PopoverPrimitive.Trigger
              disabled={isReadOnlyInFolder}
              aria-label="Сменить иконку"
              className="cursor-pointer rounded-xl border-0 bg-transparent p-0 outline-offset-[var(--focus-ring)] focus-visible:outline focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-accent disabled:cursor-default"
            >
              <AgentGlyph icon={agent.icon} size="xl" />
            </PopoverPrimitive.Trigger>
            <PopoverPrimitive.Portal>
              <PopoverPrimitive.Positioner
                side="bottom"
                align="start"
                sideOffset={8}
                className="z-50"
              >
                <PopoverPrimitive.Popup className="outline-none">
                  <IconPicker
                    mode={agent.icon.kind}
                    modes={[
                      { value: "letter", label: "Буква" },
                      { value: "glyph", label: "Знак" },
                      { value: "emoji", label: "Эмодзи" },
                    ]}
                    onModeChange={handleIconModeChange}
                    letter={
                      agent.icon.kind === "letter" ? agent.icon.letter : ""
                    }
                    onLetterChange={(value) =>
                      patchAgent(
                        {
                          icon: {
                            kind: "letter",
                            letter: value.slice(0, 2).toUpperCase(),
                            hue: currentHue,
                          },
                        },
                        false
                      )
                    }
                    selectedGlyph={
                      agent.icon.kind === "glyph" ? agent.icon.glyph : undefined
                    }
                    onGlyphSelect={(glyph) =>
                      patchAgent(
                        { icon: { kind: "glyph", glyph, hue: currentHue } },
                        false
                      )
                    }
                    selectedEmoji={
                      agent.icon.kind === "emoji" ? agent.icon.emoji : undefined
                    }
                    onEmojiSelect={(emoji) =>
                      patchAgent(
                        { icon: { kind: "emoji", emoji, hue: currentHue } },
                        false
                      )
                    }
                    selectedHue={currentHue}
                    onHueSelect={handleIconHueSelect}
                  />
                </PopoverPrimitive.Popup>
              </PopoverPrimitive.Positioner>
            </PopoverPrimitive.Portal>
          </PopoverPrimitive.Root>

          <div className="relative flex min-w-0 flex-1 flex-col gap-[var(--space-0-5)]">
            <div className="flex h-[var(--control-lg)] items-center gap-[var(--space-1)]">
              {editingIdentity && !isReadOnlyInFolder ? (
                <>
                  <input
                    type="text"
                    value={agent.name}
                    onChange={(event) =>
                      patchAgent({ name: event.target.value }, false)
                    }
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === "Escape") {
                        event.preventDefault();
                        setEditingIdentity(false);
                      }
                    }}
                    aria-label="Имя агента"
                    autoFocus
                    className="box-border [field-sizing:content] h-[var(--control-lg)] min-w-[var(--space-10)] flex-initial border-0 bg-transparent p-0 font-sans text-[length:var(--text-base)] leading-[var(--leading-ui)] font-semibold tracking-[-0.01em] text-ink caret-accent outline-none"
                  />
                  <IconButton
                    size="sm"
                    label="Готово"
                    tooltip="Готово · Enter"
                    tooltipSide="top"
                    onClick={() => setEditingIdentity(false)}
                  >
                    <Icon name="check" size="md" />
                  </IconButton>
                </>
              ) : (
                <>
                  <h1 className="m-0 truncate text-[length:var(--text-base)] leading-[var(--leading-ui)] font-semibold tracking-[-0.01em] text-ink">
                    {agent.name}
                  </h1>
                  {!isReadOnlyInFolder ? (
                    <IconButton
                      size="sm"
                      label="Изменить имя и роль"
                      tooltip="Изменить имя и роль"
                      tooltipSide="top"
                      onClick={() => setEditingIdentity(true)}
                    >
                      <Icon name="pencil" size="sm" />
                    </IconButton>
                  ) : null}
                </>
              )}
            </div>

            {editingIdentity && !isReadOnlyInFolder ? (
              <textarea
                value={agent.description}
                onChange={(event) =>
                  patchAgent({ description: event.target.value }, false)
                }
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === "Escape") {
                    event.preventDefault();
                    setEditingIdentity(false);
                  }
                }}
                aria-label="Роль"
                rows={1}
                placeholder="Коротко: что делает агент"
                className="m-0 [field-sizing:content] resize-none border-0 bg-transparent py-[var(--space-0-5)] font-sans text-[length:var(--text-base)] leading-[var(--leading-normal)] text-ink-body caret-accent outline-none"
              />
            ) : (
              <span className="py-[var(--space-0-5)] text-[length:var(--text-base)] leading-[var(--leading-normal)] text-ink-body">
                {agent.description}
              </span>
            )}

            <span className="text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-faint">
              {formatAgentOrigin(agent)}
            </span>
          </div>
        </div>

        {/* .agent-meta-bar */}
        <div className="flex flex-wrap items-center gap-[var(--space-4)]">
          <div
            role="radiogroup"
            aria-label="Цвет"
            className="flex items-center gap-[var(--space-2)]"
          >
            {AGENT_AVATAR_HUES.map((hue) => {
              const selected = hue === currentHue;
              return (
                <button
                  key={hue}
                  type="button"
                  role="radio"
                  disabled={isReadOnlyInFolder}
                  aria-checked={selected}
                  aria-label={AGENT_HUE_LABELS[hue]}
                  onClick={() => handleIconHueSelect(hue)}
                  className={cn(
                    "size-[var(--tile-18)] cursor-pointer rounded-pill border-0 p-0 disabled:cursor-default",
                    HUE_DOT_CLASS[hue],
                    selected
                      ? "shadow-[0_0_0_var(--focus-ring)_var(--surface),0_0_0_var(--space-1)_var(--ink)]"
                      : "shadow-[inset_0_0_0_1px_var(--line-control)]"
                  )}
                />
              );
            })}
          </div>

          <span
            aria-hidden="true"
            className="w-px flex-none self-stretch bg-line-strong"
          />

          <AgentCategoryPicker
            value={category}
            disabled={isReadOnlyInFolder}
            onChange={(nextCategory) => setCategory(nextCategory)}
          />
        </div>

        {/* Баннер общего агента в папке (только чтение) */}
        {isReadOnlyInFolder && folderId ? (
          <div className="overflow-hidden rounded-lg border border-line bg-surface">
            <div className="flex items-center gap-[var(--space-3)] px-[var(--space-4)] py-[var(--space-3)]">
              <span className="flex min-w-0 flex-1 flex-col gap-[var(--space-0-5)]">
                <span className="text-[length:var(--text-base)] leading-[var(--leading-normal)] text-ink">
                  Общий агент из «Моих агентов»
                </span>
                <span className="text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle">
                  {`Настройки доступны только для чтения в папке (используется в ${linkedFolders.length} папках). Память остаётся локальной для этой папки.`}
                </span>
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const localCopy = makeLocalAgentCopy(agent, folderId);
                  onSelectAgent?.(localCopy.id);
                }}
              >
                Сделать локальную копию
              </Button>
            </div>
          </div>
        ) : null}

        {/* Карточка доступного обновления из библиотеки (MyAgents.dc.html) */}
        {agent.pendingUpdate && !dismissedUpdate && !isFolderMode ? (
          <section className="flex flex-col gap-[var(--space-2-5)]">
            <div className="flex items-center gap-[var(--space-2)]">
              <span className="min-w-0 flex-1 text-[length:var(--text-base)] font-medium text-ink">
                Вышла новая версия
              </span>
            </div>
            <div className="relative flex items-center justify-between gap-[var(--space-4)] overflow-hidden rounded-md bg-bg py-[var(--space-3)] pr-[var(--space-4)] pl-[calc(var(--space-4)+var(--gutter-w))] before:absolute before:inset-y-0 before:left-0 before:w-[var(--gutter-w)] before:bg-accent before:content-['']">
              <p className="m-0 min-w-0 flex-1 text-[length:var(--text-sm)] leading-[var(--leading-normal)] text-ink-body">
                {agent.pendingUpdate.note}
              </p>
              <div className="flex flex-none items-center gap-[var(--space-2)]">
                <Button
                  variant="ghost"
                  onClick={() => setDismissedUpdate(true)}
                >
                  Не сейчас
                </Button>
                <Button
                  variant="primary"
                  onClick={() => openUpdateDialog(agent)}
                >
                  Обновить
                </Button>
              </div>
            </div>
          </section>
        ) : null}

        {/* Вкладки редактора */}
        <Tabs
          value={effectiveTab}
          onValueChange={(value) => {
            if (isAgentEditorTab(value)) {
              setActiveEditorTab(value);
            }
          }}
        >
          <TabsList variant="underline">
            <TabsTab value="instr">Инструкция и модель</TabsTab>
            <TabsTab value="know">Знания</TabsTab>
            {showMemoryTab ? <TabsTab value="mem">Память</TabsTab> : null}
            <TabsTab value="perm">Права</TabsTab>
            {showFoldersTab ? <TabsTab value="folders">Папки</TabsTab> : null}
          </TabsList>

          {/* 1. Инструкция и модель */}
          <TabsPanel
            value="instr"
            className="flex flex-col gap-[var(--space-6)] pt-[var(--space-5)]"
          >
            <section className="flex flex-col gap-[var(--space-2-5)]">
              <div className="flex items-center gap-[var(--space-2)]">
                <span className="min-w-0 flex-1 text-[length:var(--text-base)] font-medium text-ink">
                  Инструкция
                </span>
                <span className="text-[length:var(--text-xs)] text-faint tabular-nums">
                  {`${agent.instruction.length} симв.`}
                </span>
                <button
                  type="button"
                  disabled={isReadOnlyInFolder || isRewritingInstr}
                  onClick={handleRewriteInstruction}
                  title="Переписать яснее, не меняя смысла"
                  className="box-border inline-flex h-[var(--seg-h)] cursor-pointer items-center justify-center gap-[var(--space-1)] rounded-pill border border-transparent bg-transparent px-[var(--space-2-5)] font-sans text-[length:var(--text-xs)] leading-[var(--leading-snug)] font-medium text-accent-ink hover:not-disabled:bg-hover disabled:cursor-default disabled:text-faint"
                >
                  <Icon name="quick-actions" size="md" aria-hidden />
                  Улучшить
                </button>
              </div>

              <Textarea
                tall
                id="agent-instruction-input"
                aria-label="Инструкция агенту"
                disabled={isReadOnlyInFolder}
                value={agent.instruction}
                placeholder="Кто он, что делает, как отвечает, на что опирается"
                onChange={(event) =>
                  patchAgent({ instruction: event.target.value })
                }
              />
            </section>

            <section className="flex flex-col gap-[var(--space-2-5)]">
              <div className="flex items-center gap-[var(--space-2)]">
                <span className="min-w-0 flex-1 text-[length:var(--text-base)] font-medium text-ink">
                  Модель
                </span>
              </div>

              <ModelConfig
                auto={agent.model.auto}
                autoDesc="Модель подбирается под каждый запрос"
                onToggleAuto={
                  isReadOnlyInFolder
                    ? undefined
                    : (checked) =>
                        patchAgent({
                          model: { ...agent.model, auto: checked },
                        })
                }
                model={
                  selectedModelEntry
                    ? {
                        tile: (
                          <Tile size="md" tone="danger">
                            {selectedModelEntry.shortName.slice(0, 1)}
                          </Tile>
                        ),
                        name: selectedModelEntry.name,
                        sub: selectedModelEntry.quickSub,
                        onSelect: isReadOnlyInFolder
                          ? undefined
                          : handleCycleManualModel,
                      }
                    : undefined
                }
                depthOptions={REASONING_DEPTH_OPTIONS.map((option) => ({
                  value: option.value,
                  label: option.label,
                  disabled:
                    isReadOnlyInFolder ||
                    (agent.model.auto && option.value !== "flex"),
                }))}
                depthValue={agent.model.auto ? "flex" : agent.model.depth}
                onDepthChange={
                  isReadOnlyInFolder
                    ? undefined
                    : (value) => {
                        if (!isReasoningDepth(value)) return;
                        patchAgent({
                          model: {
                            ...agent.model,
                            depth: value,
                          },
                        });
                      }
                }
                historyOptions={LONG_HISTORY_OPTIONS.map((option) => ({
                  value: option.value,
                  label: option.label,
                  disabled: isReadOnlyInFolder,
                }))}
                historyValue={agent.model.history}
                onHistoryChange={
                  isReadOnlyInFolder
                    ? undefined
                    : (value) => {
                        if (!isLongHistoryMode(value)) return;
                        patchAgent({
                          model: {
                            ...agent.model,
                            history: value,
                          },
                        });
                      }
                }
                paramsOpen={paramsOpen}
                onToggleParams={() => setParamsOpen((open) => !open)}
                paramsDirty={
                  isGenerationParamsDirty(generationParams) || extraParamsDirty
                }
                onResetParams={
                  isReadOnlyInFolder
                    ? undefined
                    : () => {
                        setTopK("40");
                        setSeed("");
                        setRepetitionPenalty("0");
                        patchAgent({
                          model: {
                            ...agent.model,
                            ...DEFAULT_GENERATION_PARAMS,
                          },
                        });
                      }
                }
                params={[
                  {
                    label: "Температура",
                    value: String(agent.model.temperature),
                    min: 0,
                    max: 2,
                    step: 0.1,
                    onChange: (value) => {
                      const parsed = Number(value);
                      if (!Number.isNaN(parsed)) {
                        patchAgent({
                          model: { ...agent.model, temperature: parsed },
                        });
                      }
                    },
                  },
                  {
                    label: "Top-p",
                    value: String(agent.model.topP),
                    min: 0,
                    max: 1,
                    step: 0.05,
                    onChange: (value) => {
                      const parsed = Number(value);
                      if (!Number.isNaN(parsed)) {
                        patchAgent({
                          model: { ...agent.model, topP: parsed },
                        });
                      }
                    },
                  },
                  {
                    label: "Top-k",
                    value: topK,
                    min: 1,
                    max: 200,
                    step: 1,
                    onChange: (value) => {
                      if (isReadOnlyInFolder) return;
                      setTopK(value);
                      markDirty(true);
                    },
                  },
                  {
                    label: "Макс. токенов",
                    value: String(agent.model.maxTokens),
                    min: 256,
                    max: 32768,
                    step: 256,
                    onChange: (value) => {
                      const parsed = Number(value);
                      if (!Number.isNaN(parsed)) {
                        patchAgent({
                          model: { ...agent.model, maxTokens: parsed },
                        });
                      }
                    },
                  },
                  {
                    label: "Seed",
                    value: seed,
                    min: 0,
                    step: 1,
                    onChange: (value) => {
                      if (isReadOnlyInFolder) return;
                      setSeed(value);
                      markDirty(true);
                    },
                  },
                  {
                    label: "Штраф повторов",
                    value: repetitionPenalty,
                    min: 0,
                    max: 2,
                    step: 0.1,
                    onChange: (value) => {
                      if (isReadOnlyInFolder) return;
                      setRepetitionPenalty(value);
                      markDirty(true);
                    },
                  },
                ]}
              />
            </section>
          </TabsPanel>

          {/* 2. Знания */}
          <TabsPanel
            value="know"
            className="flex flex-col gap-[var(--space-3)] pt-[var(--space-5)]"
          >
            <PanelKnowledge
              title="Где агент ищет"
              meta={knowledgeReachMeta}
              folderDocs={isFolderMode || isLocal}
              sources={attachedKnowledgeSources}
            />

            {!isReadOnlyInFolder ? (
              <div>
                <PopoverPrimitive.Root
                  open={knowledgePickerOpen}
                  onOpenChange={setKnowledgePickerOpen}
                >
                  <PopoverPrimitive.Trigger className="inline-flex h-[var(--row-h)] cursor-pointer items-center gap-[var(--space-1-5)] rounded-md border-0 bg-transparent px-[var(--space-2)] font-sans text-[length:var(--text-sm)] text-muted hover:bg-hover hover:text-ink">
                    <Icon name="plus" size="md" aria-hidden />
                    <span>Добавить базу знаний, тег или документ</span>
                  </PopoverPrimitive.Trigger>
                  <PopoverPrimitive.Portal>
                    <PopoverPrimitive.Positioner
                      side="bottom"
                      align="start"
                      sideOffset={6}
                      className="z-50"
                    >
                      <PopoverPrimitive.Popup className="box-border flex w-[var(--popover-w)] flex-col gap-[var(--space-3)] rounded-lg border border-line-strong bg-surface p-[var(--space-3)] shadow-pop outline-none">
                        <div className="flex flex-col gap-[var(--space-1-5)]">
                          <span className="text-[length:var(--text-xs)] font-medium text-subtle">
                            Базы знаний
                          </span>
                          {knowledgeBases.map((kb) => {
                            const checked = agent.kbIds.includes(kb.id);
                            const count = countSourcesInKnowledgeBase(
                              allSources,
                              kb.id
                            );
                            return (
                              <label
                                key={kb.id}
                                className="flex cursor-pointer items-center gap-[var(--space-2)] rounded-sm px-[var(--space-1-5)] py-[var(--space-1)] text-ui-row text-ink hover:bg-hover"
                              >
                                <Checkbox
                                  checked={checked}
                                  onCheckedChange={() =>
                                    toggleKnowledgeBase(kb.id)
                                  }
                                />
                                <span className="min-w-0 flex-1 truncate">
                                  {kb.name}
                                </span>
                                <span className="text-[length:var(--text-xs)] text-faint tabular-nums">
                                  {`${count} док.`}
                                </span>
                              </label>
                            );
                          })}
                        </div>

                        <div className="flex flex-col gap-[var(--space-1-5)]">
                          <span className="text-[length:var(--text-xs)] font-medium text-subtle">
                            Теги
                          </span>
                          <div className="flex flex-wrap gap-[var(--space-1)]">
                            {allTags.map((tag) => {
                              const active = agent.tags.includes(tag.name);
                              return (
                                <button
                                  key={tag.id}
                                  type="button"
                                  aria-pressed={active}
                                  onClick={() => toggleTag(tag.name)}
                                  className="cursor-pointer rounded-pill border-0 bg-transparent p-0 outline-offset-[var(--focus-ring)] focus-visible:outline focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-accent"
                                >
                                  <Chip
                                    variant="tag"
                                    className={cn(!active && "opacity-60")}
                                  >
                                    {formatTagHash(tag.name)}
                                  </Chip>
                                </button>
                              );
                            })}
                          </div>
                          <div className="flex items-center gap-[var(--space-1-5)]">
                            <TextInput
                              aria-label="Новый тег"
                              value={newTagInput}
                              placeholder="Добавить #тег…"
                              onChange={(event) =>
                                setNewTagInput(event.target.value)
                              }
                              onKeyDown={(event) => {
                                if (event.key === "Enter") {
                                  event.preventDefault();
                                  handleAddTag();
                                }
                              }}
                            />
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={handleAddTag}
                            >
                              +
                            </Button>
                          </div>
                        </div>
                      </PopoverPrimitive.Popup>
                    </PopoverPrimitive.Positioner>
                  </PopoverPrimitive.Portal>
                </PopoverPrimitive.Root>
              </div>
            ) : null}
          </TabsPanel>

          {/* 3. Память */}
          <TabsPanel
            value="mem"
            className="flex flex-col gap-[var(--space-6)] pt-[var(--space-5)]"
          >
            <div className="overflow-hidden rounded-lg border border-line bg-surface">
              <div className="box-border flex min-h-[var(--space-14)] items-center gap-[var(--space-3)] px-[var(--space-4)] py-[var(--space-3)]">
                <span className="flex min-w-0 flex-1 flex-col gap-[var(--space-0-5)]">
                  <span className="text-[length:var(--text-base)] leading-[var(--leading-normal)] text-ink">
                    Помнить между чатами
                  </span>
                  <span className="text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle">
                    Решения, договорённости и ваши предпочтения в этой папке
                  </span>
                </span>
                <Switch
                  checked={memoryEnabled}
                  aria-label="Помнить между чатами"
                  onCheckedChange={setMemoryEnabled}
                />
              </div>
            </div>

            <section className="flex flex-col gap-[var(--space-2-5)]">
              <div className="flex items-baseline gap-[var(--space-2)]">
                <span className="min-w-0 flex-1 text-[length:var(--text-base)] font-medium text-ink">
                  Что агент помнит
                </span>
                <span className="text-[length:var(--text-xs)] text-faint tabular-nums">
                  {`${currentMemory.length}`}
                </span>
              </div>

              <div
                className={cn(
                  "overflow-hidden rounded-lg border border-line bg-surface",
                  !memoryEnabled && "opacity-55"
                )}
              >
                {currentMemory.map((entry) => (
                  <div
                    key={entry.id}
                    className="group flex items-start gap-[var(--space-3)] border-t border-fill py-[var(--space-2-5)] pr-[var(--space-2)] pl-[var(--space-3)] first:border-t-0"
                  >
                    <span className="flex min-w-0 flex-1 flex-col gap-[var(--space-0-5)]">
                      <span className="text-[length:var(--text-base)] leading-[var(--leading-normal)] text-ink">
                        {entry.text}
                      </span>
                      <span className="text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-faint">
                        {formatMemoryProvenance(entry)}
                      </span>
                    </span>
                    <IconButton
                      size="sm"
                      label="Забыть запись"
                      tooltip="Забыть"
                      tooltipSide="bottom"
                      onClick={() => handleRemoveMemoryEntry(entry.id)}
                      className="opacity-0 group-focus-within:opacity-100 group-hover:opacity-100"
                    >
                      <Icon name="close" size="md" />
                    </IconButton>
                  </div>
                ))}

                <div className="flex items-center gap-[var(--space-3)] border-t border-fill px-[var(--space-3)] first:border-t-0">
                  <Icon
                    name="plus"
                    size="md"
                    className="text-faint"
                    aria-hidden
                  />
                  <TextInput
                    inline
                    aria-label="Новая запись памяти"
                    value={newMemoryInput}
                    placeholder="Запомнить вручную…"
                    onChange={(event) => setNewMemoryInput(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        handleAddMemory();
                      }
                    }}
                  />
                </div>
              </div>

              {currentMemory.length > 0 ? (
                <div>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => clearMemory(agent, folderId)}
                  >
                    Очистить память
                  </Button>
                </div>
              ) : null}
            </section>
          </TabsPanel>

          {/* 4. Права */}
          <TabsPanel
            value="perm"
            className="flex flex-col gap-[var(--space-6)] pt-[var(--space-5)]"
          >
            <div className="overflow-hidden rounded-lg border border-line bg-surface">
              {CANONICAL_PERMISSIONS.map((permission) => (
                <div
                  key={permission.id}
                  className="flex items-center gap-[var(--space-3)] border-t border-fill py-[var(--space-1-5)] pr-[var(--space-2)] pl-[var(--space-3)] first:border-t-0"
                >
                  <Tile size="md" tone="rail" icon={permission.icon} />
                  <span className="min-w-0 flex-1 text-[length:var(--text-base)] leading-[var(--leading-normal)] text-ink">
                    {permission.label}
                  </span>
                  <SegmentedControl
                    label={permission.label}
                    value={agent.permissions[permission.id]}
                    options={permission.allowedModes.map((mode) => ({
                      value: mode,
                      label: PERMISSION_MODE_LABELS[mode],
                      disabled: isReadOnlyInFolder,
                    }))}
                    onValueChange={(value) =>
                      handlePermissionChange(permission.id, value)
                    }
                    className="w-[calc(var(--popover-w)-var(--space-6))] flex-none"
                  />
                </div>
              ))}
            </div>
          </TabsPanel>

          {/* 5. Папки (только для глобальных агентов) */}
          {showFoldersTab ? (
            <TabsPanel
              value="folders"
              className="flex flex-col gap-[var(--space-4)] pt-[var(--space-5)]"
            >
              <div className="overflow-hidden rounded-lg border border-line bg-surface">
                {linkedFolders.length === 0 ? (
                  <div className="px-[var(--space-3)] py-[var(--space-4)] text-[length:var(--text-base)] text-subtle">
                    Пока ни в одной папке. Агент доступен везде: позовите его
                    через @ или сделайте оркестратором.
                  </div>
                ) : (
                  linkedFolders.map((item) => (
                    <div
                      key={item.folderId}
                      className="flex items-center justify-between gap-[var(--space-3)] border-t border-fill px-[var(--space-4)] py-[var(--space-3)] first:border-t-0"
                    >
                      <span className="flex min-w-0 items-center gap-[var(--space-2-5)]">
                        <Tile size="md" tone="accent">
                          {item.folderName.slice(0, 1).toUpperCase()}
                        </Tile>
                        <span className="truncate text-ui-row font-medium text-ink">
                          {item.folderName}
                        </span>
                      </span>
                      <span className="shrink-0 text-[length:var(--text-xs)] text-muted tabular-nums">
                        {`Память: ${formatCount(item.memoryCount, [
                          "запись",
                          "записи",
                          "записей",
                        ])}`}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </TabsPanel>
          ) : null}
        </Tabs>
      </div>

      <AgentBottomIsland
        agent={agent}
        isFolderMode={isFolderMode}
        isReadOnlyInFolder={isReadOnlyInFolder}
        isDirty={isDirty}
        onHistory={() => showToast("Откроется история версий агента")}
        onSave={handleSaveExplicit}
        onOpenPublish={
          agent.scope.kind === "global" && !isReadOnlyInFolder
            ? () => openPublishDialog(agent)
            : undefined
        }
        onNewChat={() => showToast(`Новый чат с «${agent.name}»`)}
        onDuplicate={() => {
          const copy = duplicateAgent(agent);
          onSelectAgent?.(copy.id);
        }}
        onMoveToMyAgents={
          isLocal
            ? () => {
                const moved = moveAgentToMyAgents(agent);
                onSelectAgent?.(moved.id);
              }
            : undefined
        }
        onCopyToMyAgents={
          isLocal
            ? () => {
                const copied = copyAgentToMyAgents(agent);
                onSelectAgent?.(copied.id);
              }
            : undefined
        }
        onEditGlobal={
          isReadOnlyInFolder
            ? () =>
                showToast(
                  `Открыт глобальный агент «${agent.name}» · изменения затронут ${linkedFolders.length} папки`
                )
            : undefined
        }
        onMakeLocalCopy={
          isReadOnlyInFolder && folderId
            ? () => {
                const localCopy = makeLocalAgentCopy(agent, folderId);
                onSelectAgent?.(localCopy.id);
              }
            : undefined
        }
        onDelete={() => {
          deleteAgent(agent);
          onDeleted?.();
        }}
      />
    </>
  );
}
