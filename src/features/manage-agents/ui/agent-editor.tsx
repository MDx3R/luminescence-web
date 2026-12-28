"use client";

import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import {
  AGENT_AVATAR_HUES,
  AGENT_HUE_LABELS,
  AgentGlyph,
  IconPicker,
  isAgentReadOnlyInFolder,
  type AgentAvatarHue,
  type AgentRecord,
  type IconPickerMode,
} from "@/entities/agent";
import {
  allocatePendingChatId,
  chatKeys,
  createChatRemote,
  peekNextPendingChatId,
  replaceChatIdInList,
  toChatSummary,
  upsertChatSummary,
  usePendingChatStore,
  type ChatSummary,
  type ChatThread,
} from "@/entities/chat";
import {
  addChatToFolder,
  createFolderChatRemote,
  folderKeys,
  folderTreeQueryOptions,
  replaceChatIdInTree,
  type FolderTree,
} from "@/entities/folder";
import {
  DEFAULT_GENERATION_PARAMS,
  LONG_HISTORY_OPTIONS,
  MODEL_CATALOG_FILTERS,
  ModelConfig,
  ModelPicker,
  REASONING_DEPTH_OPTIONS,
  filterModelCatalog,
  isGenerationParamsDirty,
  modelCatalogQueryOptions,
  type ModelCatalogFilter,
} from "@/entities/model";
import { sourcesQueryOptions } from "@/entities/source";
import { useAgentMutations } from "@/features/manage-agents/api/mutations";
import {
  getLinkedFoldersSummary,
  useManageAgentsStore,
  type AgentEditorTab,
} from "@/features/manage-agents/model/store";
import { isApiEnabled, isUuid } from "@/shared/api/config";
import { routes } from "@/shared/config/routes";
import { getNow } from "@/shared/lib/clock";
import { useSaveShortcut } from "@/shared/lib/use-save-shortcut";
import { cn } from "@/shared/lib/utils";
import { useToastStore } from "@/shared/model/toast";
import { Button } from "@/shared/ui/button";
import { Checkbox } from "@/shared/ui/checkbox";
import { Icon } from "@/shared/ui/icon";
import { IconButton } from "@/shared/ui/icon-button";
import { Picker, PickerRow } from "@/shared/ui/picker";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/shared/ui/tabs";
import { Textarea } from "@/shared/ui/textarea";
import { Tile } from "@/shared/ui/tile";

import { AgentBottomIsland } from "./agent-bottom-island";
import {
  AgentCategoryPicker,
  HUE_DOT_CLASS,
  formatAgentOrigin,
  resolveDefaultAgentCategory,
} from "./agent-category-picker";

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
  const router = useRouter();
  const queryClient = useQueryClient();
  const activeEditorTab = useManageAgentsStore(
    (state) => state.activeEditorTab
  );
  const setActiveEditorTab = useManageAgentsStore(
    (state) => state.setActiveEditorTab
  );
  const showToast = useToastStore((state) => state.showToast);

  const [iconPickerOpen, setIconPickerOpen] = useState(false);
  const [editingIdentity, setEditingIdentity] = useState(false);
  const [category, setCategory] = useState(() =>
    resolveDefaultAgentCategory(agent)
  );
  const [paramsOpen, setParamsOpen] = useState(false);
  const [topK, setTopK] = useState(() =>
    agent.model.topK !== undefined ? String(agent.model.topK) : "40"
  );
  const [seed, setSeed] = useState(() =>
    agent.model.seed !== undefined && agent.model.seed !== null
      ? String(agent.model.seed)
      : ""
  );
  const [repetitionPenalty, setRepetitionPenalty] = useState(() =>
    agent.model.repetitionPenalty !== undefined
      ? String(agent.model.repetitionPenalty)
      : "0"
  );
  const [modelPickerOpen, setModelPickerOpen] = useState(false);
  const modelAnchorRef = useRef<HTMLDivElement>(null);
  const [modelQuery, setModelQuery] = useState("");
  const [modelFilter, setModelFilter] = useState<ModelCatalogFilter>("all");
  const [sourceQuery, setSourceQuery] = useState("");
  const [selectedSourceIds, setSelectedSourceIds] = useState<string[] | null>(
    null
  );
  const [isDirty, setIsDirty] = useState(false);
  const [isRewritingInstr, setIsRewritingInstr] = useState(false);

  const { data: models = [] } = useQuery(modelCatalogQueryOptions());
  const { data: allSources = [] } = useQuery(sourcesQueryOptions());
  const { data: folderTree } = useQuery(folderTreeQueryOptions());

  const {
    saveAgent,
    duplicateAgent,
    deleteAgent,
    toggleAgentSource,
    improveAgentInstruction,
    moveAgentToMyAgents,
    copyAgentToMyAgents,
    makeLocalAgentCopy,
  } = useAgentMutations();

  const isFolderMode = Boolean(folderId);
  const isReadOnlyInFolder = Boolean(
    folderId && isAgentReadOnlyInFolder(agent, folderId)
  );
  const isLocal = agent.scope.kind === "local";
  const effectiveTab: AgentEditorTab =
    activeEditorTab === "know" ? "know" : "instr";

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

  function handleRewriteInstruction() {
    if (isReadOnlyInFolder || isRewritingInstr) return;
    setIsRewritingInstr(true);
    void improveAgentInstruction(agent)
      .then((rewritten) => {
        patchAgent({ instruction: rewritten });
        showToast("Инструкция переписана · Ctrl + Z — вернуть");
      })
      .catch(() => {
        showToast("Не удалось улучшить инструкцию на сервере");
      })
      .finally(() => {
        setIsRewritingInstr(false);
      });
  }

  const effectiveSourceIds =
    selectedSourceIds ??
    (agent.sourceIds !== undefined
      ? [...agent.sourceIds]
      : allSources
          .filter((src) => src.kbIds.some((kb) => agent.kbIds.includes(kb)))
          .map((src) => src.id));

  function toggleSource(sourceId: string) {
    if (isReadOnlyInFolder) return;
    const isCurrentlyAttached = effectiveSourceIds.includes(sourceId);
    const next = isCurrentlyAttached
      ? effectiveSourceIds.filter((id) => id !== sourceId)
      : [...effectiveSourceIds, sourceId];
    setSelectedSourceIds(next);
    toggleAgentSource(agent, sourceId, !isCurrentlyAttached);
    markDirty(true);
  }

  const filteredCatalogModels = filterModelCatalog(
    models,
    modelQuery,
    modelFilter
  );
  const catalogProviderOrder = [
    "Anthropic",
    "OpenAI",
    "Google",
    "DeepSeek",
  ] as const;
  const catalogGroups = catalogProviderOrder
    .map((provider) => ({
      title: provider,
      items: filteredCatalogModels
        .filter((entry) => entry.providerLabel === provider)
        .map((entry) => ({
          id: entry.id,
          tile: (
            <Tile size="md" tone="danger">
              {entry.shortName.slice(0, 1)}
            </Tile>
          ),
          name: entry.name,
          sub: entry.catalogSub,
          tag: entry.tag,
          selected: entry.id === agent.model.modelId,
          onSelect: () => {
            patchAgent({
              model: { ...agent.model, auto: false, modelId: entry.id },
            });
            setModelPickerOpen(false);
          },
        })),
    }))
    .filter((group) => group.items.length > 0);

  const normalizedSourceQuery = sourceQuery.trim().toLowerCase();
  const visibleSources = normalizedSourceQuery
    ? allSources.filter((src) =>
        src.name.toLowerCase().includes(normalizedSourceQuery)
      )
    : allSources;

  useEffect(() => {
    router.prefetch(routes.chat(peekNextPendingChatId()));
  }, [router]);

  function handleStartNewChat() {
    const createdAt = getNow();
    const targetFolderId = folderId ?? null;
    const title = `Чат с «${agent.name}»`;
    const tempId = allocatePendingChatId();

    const newThread: ChatThread = {
      id: tempId,
      title,
      folderId: targetFolderId,
      agentId: agent.id,
      modelOverride: agent.model.auto ? null : agent.model.modelId,
      status: "idle",
      updatedAt: createdAt,
      temporaryPermissions: [],
      messages: [],
    };
    const summary = toChatSummary(newThread);
    queryClient.setQueryData<ChatThread>(chatKeys.detail(tempId), newThread);
    queryClient.setQueryData<ChatSummary[]>(chatKeys.lists(), (list) =>
      upsertChatSummary(list ?? [], summary)
    );
    if (targetFolderId) {
      queryClient.setQueryData<ChatSummary[]>(
        chatKeys.byFolder(targetFolderId),
        (list) => upsertChatSummary(list ?? [], summary)
      );
    }
    queryClient.setQueryData<FolderTree>(folderKeys.tree(), (tree) =>
      tree
        ? addChatToFolder(tree, targetFolderId, {
            kind: "chat",
            id: tempId,
            name: newThread.title,
            lastActivityAt: createdAt,
          })
        : tree
    );
    showToast(`Новый чат с «${agent.name}»`);
    router.push(routes.chat(tempId));

    if (isApiEnabled()) {
      const remoteAgentId = isUuid(agent.id) ? agent.id : null;
      const req =
        targetFolderId && isUuid(targetFolderId)
          ? createFolderChatRemote(targetFolderId, {
              title,
              agent_id: remoteAgentId,
            })
          : createChatRemote({ title, agent_id: remoteAgentId });
      void req
        .then(({ chat_id: serverChatId }) => {
          const current = queryClient.getQueryData<ChatThread>(
            chatKeys.detail(tempId)
          );
          if (current) {
            queryClient.setQueryData<ChatThread>(
              chatKeys.detail(serverChatId),
              {
                ...current,
                id: serverChatId,
              }
            );
          }
          queryClient.setQueryData<ChatSummary[]>(chatKeys.lists(), (list) =>
            list ? replaceChatIdInList(list, tempId, serverChatId) : list
          );
          if (targetFolderId) {
            queryClient.setQueryData<ChatSummary[]>(
              chatKeys.byFolder(targetFolderId),
              (list) =>
                list ? replaceChatIdInList(list, tempId, serverChatId) : list
            );
          }
          queryClient.setQueryData<FolderTree>(folderKeys.tree(), (tree) =>
            tree ? replaceChatIdInTree(tree, tempId, serverChatId) : tree
          );
          usePendingChatStore.getState().resolveChatId(tempId, serverChatId);
          if (
            typeof window !== "undefined" &&
            window.location.pathname === routes.chat(tempId)
          ) {
            window.history.replaceState(null, "", routes.chat(serverChatId));
          }
        })
        .catch(() => {
          showToast("Не удалось создать чат на сервере");
        });
    }
  }

  return (
    <>
      <div className="mx-auto box-border flex w-full max-w-[calc(var(--column-w)+var(--space-5))] flex-col gap-[var(--space-5)] px-[var(--space-10)] pt-[var(--space-10)] pb-[calc(var(--space-12)*2)] max-md:px-[var(--space-4)] max-md:pt-[var(--space-5)] [&_.bg-auto-surface_.text-subtle]:text-muted [&_.text-faint]:text-subtle">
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
                <PopoverPrimitive.Popup className="ds-pop-in outline-none">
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
              <span className="text-[length:var(--text-base)] leading-[var(--leading-normal)] text-ink-body">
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
            <div className="flex items-center gap-[var(--space-3)] px-[var(--space-4)] py-[var(--space-3)] max-md:flex-col max-md:items-start">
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

              <PopoverPrimitive.Root
                open={modelPickerOpen}
                onOpenChange={setModelPickerOpen}
              >
                <div ref={modelAnchorRef}>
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
                            expanded: modelPickerOpen,
                            onSelect: isReadOnlyInFolder
                              ? undefined
                              : () => setModelPickerOpen((prev) => !prev),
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
                      isGenerationParamsDirty(generationParams) ||
                      extraParamsDirty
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
                          const parsed = Number(value);
                          if (!Number.isNaN(parsed)) {
                            patchAgent({
                              model: { ...agent.model, topK: parsed },
                            });
                          } else {
                            markDirty(true);
                          }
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
                          const trimmed = value.trim();
                          if (!trimmed) {
                            patchAgent({
                              model: { ...agent.model, seed: null },
                            });
                          } else {
                            const parsed = Number(trimmed);
                            if (!Number.isNaN(parsed)) {
                              patchAgent({
                                model: { ...agent.model, seed: parsed },
                              });
                            } else {
                              markDirty(true);
                            }
                          }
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
                          const parsed = Number(value);
                          if (!Number.isNaN(parsed)) {
                            patchAgent({
                              model: {
                                ...agent.model,
                                repetitionPenalty: parsed,
                              },
                            });
                          } else {
                            markDirty(true);
                          }
                        },
                      },
                    ]}
                  />
                </div>
                <PopoverPrimitive.Portal>
                  <PopoverPrimitive.Positioner
                    anchor={modelAnchorRef}
                    side="top"
                    align="start"
                    sideOffset={8}
                    className="z-50"
                  >
                    <PopoverPrimitive.Popup className="ds-pop-up outline-none">
                      <ModelPicker
                        mode="catalog"
                        ariaLabel="Каталог моделей"
                        query={modelQuery}
                        onQueryChange={setModelQuery}
                        filters={MODEL_CATALOG_FILTERS.map((filter) => ({
                          id: filter.id,
                          label: filter.label,
                          active: modelFilter === filter.id,
                          onSelect: () => setModelFilter(filter.id),
                        }))}
                        groups={catalogGroups}
                      />
                    </PopoverPrimitive.Popup>
                  </PopoverPrimitive.Positioner>
                </PopoverPrimitive.Portal>
              </PopoverPrimitive.Root>
            </section>
          </TabsPanel>

          {/* 2. Знания — плоский список источников с чекбоксами */}
          <TabsPanel
            value="know"
            className="flex flex-col gap-[var(--space-3)] pt-[var(--space-5)]"
          >
            <Picker
              role="group"
              aria-label="Источники агента"
              scrollable
              search={{
                value: sourceQuery,
                onChange: setSourceQuery,
                placeholder: "Найти источник…",
                ariaLabel: "Найти источник",
              }}
              empty={visibleSources.length === 0}
              emptyText="Источников не нашлось"
              className="w-full shadow-none"
            >
              {visibleSources.map((src) => {
                const checked = effectiveSourceIds.includes(src.id);
                return (
                  <PickerRow
                    key={src.id}
                    selection="multi"
                    checked={checked}
                    leading={
                      <Checkbox
                        checked={checked}
                        aria-hidden="true"
                        tabIndex={-1}
                      />
                    }
                    title={src.name}
                    meta={src.ext ?? "TXT"}
                    onClick={() => toggleSource(src.id)}
                  />
                );
              })}
            </Picker>
          </TabsPanel>
        </Tabs>
      </div>

      <AgentBottomIsland
        agent={agent}
        isFolderMode={isFolderMode}
        isReadOnlyInFolder={isReadOnlyInFolder}
        isDirty={isDirty}
        onHistory={() => showToast("Откроется история версий агента")}
        onSave={handleSaveExplicit}
        onNewChat={handleStartNewChat}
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
