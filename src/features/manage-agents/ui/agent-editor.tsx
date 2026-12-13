"use client";

import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import {
  AgentGlyph,
  AgentScopeBadge,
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
  formatTagHash,
  knowledgeBasesQueryOptions,
  normalizeTagName,
  sourceTagsQueryOptions,
} from "@/entities/source";
import { useAgentMutations } from "@/features/manage-agents/api/mutations";
import {
  getLinkedFoldersSummary,
  useManageAgentsStore,
  type AgentEditorTab,
} from "@/features/manage-agents/model/store";
import { formatCount } from "@/shared/lib/plural";
import { useSaveShortcut } from "@/shared/lib/use-save-shortcut";
import { Button } from "@/shared/ui/button";
import { Checkbox } from "@/shared/ui/checkbox";
import { Chip } from "@/shared/ui/chip";
import { Field } from "@/shared/ui/field";
import { Icon } from "@/shared/ui/icon";
import { SegmentedControl } from "@/shared/ui/segmented-control";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/shared/ui/tabs";
import { TextInput } from "@/shared/ui/text-input";
import { Textarea } from "@/shared/ui/textarea";
import { Tile } from "@/shared/ui/tile";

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
  onDeleted?: () => void;
  onSelectAgent?: (agentId: string) => void;
}

/**
 * Полноценный редактор агента: иконка, имя, описание, инструкция,
 * `ModelConfig`, 6 канонических разрешений, привязка баз знаний и плоских `#тегов`
 * (без «Областей»), память и вкладка «Папки» с локальной памятью.
 */
export function AgentEditor({
  agent,
  folderId,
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

  const [iconPickerOpen, setIconPickerOpen] = useState(false);
  const [paramsOpen, setParamsOpen] = useState(false);
  const [newTagInput, setNewTagInput] = useState("");
  const [newMemoryInput, setNewMemoryInput] = useState("");

  const { data: models = [] } = useQuery(modelCatalogQueryOptions());
  const { data: knowledgeBases = [] } = useQuery(knowledgeBasesQueryOptions());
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

  const isReadOnlyInFolder = Boolean(
    folderId && isAgentReadOnlyInFolder(agent, folderId)
  );
  const isLocal = agent.scope.kind === "local";

  useSaveShortcut(() => {
    if (!isReadOnlyInFolder) {
      saveAgent(agent, "Агент сохранён");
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

  function patchAgent(patch: Partial<AgentRecord>) {
    if (isReadOnlyInFolder) return;
    saveAgent({ ...agent, ...patch });
  }

  const currentHue: AgentAvatarHue =
    agent.icon.kind === "photo" ? "accent" : agent.icon.hue;

  function handleIconModeChange(mode: IconPickerMode) {
    if (mode === "letter") {
      patchAgent({
        icon: {
          kind: "letter",
          letter:
            agent.icon.kind === "letter"
              ? agent.icon.letter
              : agent.name.slice(0, 1).toUpperCase() || "А",
          hue: currentHue,
        },
      });
    } else if (mode === "glyph") {
      patchAgent({
        icon: {
          kind: "glyph",
          glyph: agent.icon.kind === "glyph" ? agent.icon.glyph : "sparkles",
          hue: currentHue,
        },
      });
    } else if (mode === "emoji") {
      patchAgent({
        icon: {
          kind: "emoji",
          emoji: agent.icon.kind === "emoji" ? agent.icon.emoji : "📚",
          hue: currentHue,
        },
      });
    }
  }

  function handleIconHueSelect(hue: AgentAvatarHue) {
    if (agent.icon.kind === "photo") return;
    patchAgent({ icon: { ...agent.icon, hue } });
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

  return (
    <div className="flex w-full max-w-[var(--column-w)] flex-col gap-[var(--space-5)]">
      <div className="flex items-start gap-[var(--space-3)]">
        <PopoverPrimitive.Root
          open={iconPickerOpen}
          onOpenChange={setIconPickerOpen}
        >
          <PopoverPrimitive.Trigger
            disabled={isReadOnlyInFolder}
            aria-label="Изменить иконку агента"
            className="cursor-pointer rounded-card border-0 bg-transparent p-0 disabled:cursor-default"
          >
            <AgentGlyph icon={agent.icon} size="lg" />
          </PopoverPrimitive.Trigger>
          <PopoverPrimitive.Portal>
            <PopoverPrimitive.Positioner sideOffset={8} className="z-50">
              <PopoverPrimitive.Popup className="outline-none">
                <IconPicker
                  mode={agent.icon.kind}
                  modes={[
                    { value: "letter", label: "Буква" },
                    { value: "glyph", label: "Знак" },
                    { value: "emoji", label: "Эмодзи" },
                  ]}
                  onModeChange={handleIconModeChange}
                  letter={agent.icon.kind === "letter" ? agent.icon.letter : ""}
                  onLetterChange={(value) =>
                    patchAgent({
                      icon: {
                        kind: "letter",
                        letter: value.slice(0, 2).toUpperCase(),
                        hue: currentHue,
                      },
                    })
                  }
                  selectedGlyph={
                    agent.icon.kind === "glyph" ? agent.icon.glyph : undefined
                  }
                  onGlyphSelect={(glyph) =>
                    patchAgent({
                      icon: { kind: "glyph", glyph, hue: currentHue },
                    })
                  }
                  selectedEmoji={
                    agent.icon.kind === "emoji" ? agent.icon.emoji : undefined
                  }
                  onEmojiSelect={(emoji) =>
                    patchAgent({
                      icon: { kind: "emoji", emoji, hue: currentHue },
                    })
                  }
                  selectedHue={currentHue}
                  onHueSelect={handleIconHueSelect}
                />
              </PopoverPrimitive.Popup>
            </PopoverPrimitive.Positioner>
          </PopoverPrimitive.Portal>
        </PopoverPrimitive.Root>

        <div className="flex min-w-0 flex-1 flex-col gap-[var(--space-2)]">
          <div className="flex items-center gap-[var(--space-2)]">
            <TextInput
              aria-label="Название агента"
              value={agent.name}
              disabled={isReadOnlyInFolder}
              onChange={(event) => patchAgent({ name: event.target.value })}
              className="flex-1 font-semibold"
            />
            <AgentScopeBadge
              label={isLocal ? "Локальный" : "Общий"}
              className="shrink-0"
            />
          </div>
          <TextInput
            aria-label="Короткое описание агента"
            value={agent.description}
            disabled={isReadOnlyInFolder}
            placeholder="Коротко опишите, что делает агент…"
            onChange={(event) =>
              patchAgent({ description: event.target.value })
            }
          />
        </div>
      </div>

      {agent.pendingUpdate ? (
        <div className="flex items-center justify-between gap-[var(--space-3)] rounded-lg border border-info/30 bg-info-tint px-[var(--space-3)] py-[var(--space-2-5)]">
          <div className="min-w-0 flex-1">
            <div className="text-[length:var(--text-sm)] font-medium text-ink">
              {`Доступно обновление v${agent.pendingUpdate.version}`}
            </div>
            <div className="truncate text-[length:var(--text-xs)] text-muted">
              {agent.pendingUpdate.note}
            </div>
          </div>
          <Button
            variant="primary"
            size="sm"
            onClick={() => openUpdateDialog(agent)}
          >
            Обновить
          </Button>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-[var(--space-2)]">
        {!isReadOnlyInFolder ? (
          <Button
            variant="primary"
            size="sm"
            onClick={() => saveAgent(agent, "Агент сохранён")}
          >
            Сохранить
          </Button>
        ) : null}

        {agent.scope.kind === "global" && !isReadOnlyInFolder ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() => openPublishDialog(agent)}
          >
            {agent.publication ? "Публикация" : "Опубликовать"}
          </Button>
        ) : null}

        {isLocal ? (
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const moved = moveAgentToMyAgents(agent);
                onSelectAgent?.(moved.id);
              }}
            >
              Перенести в Мои агенты
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                const copied = copyAgentToMyAgents(agent);
                onSelectAgent?.(copied.id);
              }}
            >
              Сохранить копию в Мои агенты
            </Button>
          </>
        ) : null}

        {isReadOnlyInFolder && folderId ? (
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
        ) : null}

        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            const copy = duplicateAgent(agent);
            onSelectAgent?.(copy.id);
          }}
        >
          Дублировать
        </Button>

        {!isReadOnlyInFolder ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              deleteAgent(agent);
              onDeleted?.();
            }}
          >
            Удалить
          </Button>
        ) : null}
      </div>

      <Tabs
        value={activeEditorTab}
        onValueChange={(value) => {
          if (isAgentEditorTab(value)) {
            setActiveEditorTab(value);
          }
        }}
      >
        <TabsList variant="underline">
          <TabsTab value="instr">Инструкция и модель</TabsTab>
          <TabsTab value="know">Знания</TabsTab>
          <TabsTab value="mem">Память</TabsTab>
          <TabsTab value="perm">Права</TabsTab>
          <TabsTab value="folders">{`Папки (${linkedFolders.length})`}</TabsTab>
        </TabsList>

        <TabsPanel
          value="instr"
          className="flex flex-col gap-[var(--space-4)] pt-[var(--space-4)]"
        >
          <Field label="Инструкция" htmlFor="agent-instruction-input">
            <Textarea
              id="agent-instruction-input"
              rows={6}
              disabled={isReadOnlyInFolder}
              value={agent.instruction}
              placeholder="Опишите роль, формат ответов и ограничения агента…"
              onChange={(event) =>
                patchAgent({ instruction: event.target.value })
              }
            />
          </Field>

          <ModelConfig
            auto={agent.model.auto}
            autoDesc="Подбирает модель под задачу автоматически"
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
                      <Tile size="md" tone="accent">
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
            paramsDirty={isGenerationParamsDirty(generationParams)}
            onResetParams={
              isReadOnlyInFolder
                ? undefined
                : () =>
                    patchAgent({
                      model: {
                        ...agent.model,
                        ...DEFAULT_GENERATION_PARAMS,
                      },
                    })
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
                label: "Top P",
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
            ]}
          />
        </TabsPanel>

        <TabsPanel
          value="know"
          className="flex flex-col gap-[var(--space-4)] pt-[var(--space-4)]"
        >
          <section className="flex flex-col gap-[var(--space-2)]">
            <h3 className="m-0 text-[length:var(--text-sm)] font-semibold text-ink">
              Базы знаний
            </h3>
            {knowledgeBases.length === 0 ? (
              <p className="m-0 text-[length:var(--text-sm)] text-subtle">
                Баз знаний пока нет
              </p>
            ) : (
              <div className="flex flex-col gap-[var(--space-1-5)]">
                {knowledgeBases.map((kb) => {
                  const checked = agent.kbIds.includes(kb.id);
                  return (
                    <label
                      key={kb.id}
                      className="flex cursor-pointer items-center gap-[var(--space-2-5)] rounded-md border border-line bg-surface px-[var(--space-3)] py-[var(--space-2)] text-[length:var(--text-sm)] text-ink"
                    >
                      <Checkbox
                        checked={checked}
                        disabled={isReadOnlyInFolder}
                        onCheckedChange={() => toggleKnowledgeBase(kb.id)}
                      />
                      <span className="min-w-0 flex-1 truncate">{kb.name}</span>
                    </label>
                  );
                })}
              </div>
            )}
          </section>

          <section className="flex flex-col gap-[var(--space-2)]">
            <h3 className="m-0 text-[length:var(--text-sm)] font-semibold text-ink">
              Теги
            </h3>
            <div className="flex flex-wrap gap-[var(--space-1-5)]">
              {agent.tags.map((tag) => (
                <Chip
                  key={tag}
                  variant="tag"
                  onClose={
                    isReadOnlyInFolder ? undefined : () => toggleTag(tag)
                  }
                  closeLabel={`Убрать тег ${formatTagHash(tag)}`}
                >
                  {formatTagHash(tag)}
                </Chip>
              ))}
              {allTags
                .filter((tag) => !agent.tags.includes(tag.name))
                .map((tag) => (
                  <button
                    key={tag.id}
                    type="button"
                    disabled={isReadOnlyInFolder}
                    onClick={() => toggleTag(tag.name)}
                    className="inline-flex h-[var(--tile-24)] cursor-pointer items-center rounded-pill border border-line bg-surface px-[var(--space-2)] text-[length:var(--text-xs)] text-muted hover:bg-hover hover:text-ink disabled:cursor-default disabled:opacity-50"
                  >
                    {`+ ${formatTagHash(tag.name)}`}
                  </button>
                ))}
            </div>

            {!isReadOnlyInFolder ? (
              <div className="flex items-center gap-[var(--space-2)]">
                <TextInput
                  aria-label="Новый тег"
                  value={newTagInput}
                  placeholder="Добавить #тег…"
                  onChange={(event) => setNewTagInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      handleAddTag();
                    }
                  }}
                />
                <Button variant="outline" size="sm" onClick={handleAddTag}>
                  + Тег
                </Button>
              </div>
            ) : null}
          </section>
        </TabsPanel>

        <TabsPanel
          value="mem"
          className="flex flex-col gap-[var(--space-3)] pt-[var(--space-4)]"
        >
          <div className="flex items-center justify-between gap-[var(--space-2)]">
            <span className="text-[length:var(--text-sm)] text-muted">
              {folderId
                ? "Локальная память агента в этой папке"
                : "Собственная память агента"}
            </span>
            {currentMemory.length > 0 ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => clearMemory(agent, folderId)}
              >
                Очистить память
              </Button>
            ) : null}
          </div>

          {currentMemory.length === 0 ? (
            <p className="m-0 rounded-lg border border-line bg-bg p-[var(--space-3)] text-[length:var(--text-sm)] text-subtle">
              Записей памяти пока нет
            </p>
          ) : (
            <ul className="m-0 flex list-none flex-col gap-[var(--space-2)] p-0">
              {currentMemory.map((entry) => (
                <li
                  key={entry.id}
                  className="rounded-lg border border-line bg-surface p-[var(--space-3)] text-[length:var(--text-sm)] text-ink"
                >
                  {entry.text}
                </li>
              ))}
            </ul>
          )}

          <div className="flex items-center gap-[var(--space-2)]">
            <TextInput
              aria-label="Новая запись в память"
              value={newMemoryInput}
              placeholder="Добавить факт в память агента…"
              onChange={(event) => setNewMemoryInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  handleAddMemory();
                }
              }}
            />
            <Button variant="outline" size="sm" onClick={handleAddMemory}>
              Добавить
            </Button>
          </div>
        </TabsPanel>

        <TabsPanel
          value="perm"
          className="flex flex-col gap-[var(--space-2-5)] pt-[var(--space-4)]"
        >
          {CANONICAL_PERMISSIONS.map((permission) => (
            <div
              key={permission.id}
              className="flex items-center justify-between gap-[var(--space-3)] rounded-lg border border-line bg-surface px-[var(--space-3)] py-[var(--space-2-5)]"
            >
              <div className="flex min-w-0 items-center gap-[var(--space-2)]">
                <Icon
                  name={permission.icon}
                  size="md"
                  className={
                    permission.dangerous ? "text-danger" : "text-muted"
                  }
                  aria-hidden
                />
                <span className="truncate text-[length:var(--text-sm)] text-ink">
                  {permission.label}
                </span>
              </div>
              <SegmentedControl
                label={permission.label}
                value={agent.permissions[permission.id]}
                options={permission.allowedModes.map((mode) => ({
                  value: mode,
                  label: PERMISSION_MODE_LABELS[mode],
                  disabled: isReadOnlyInFolder,
                }))}
                onValueChange={(mode) =>
                  handlePermissionChange(permission.id, mode)
                }
              />
            </div>
          ))}
        </TabsPanel>

        <TabsPanel
          value="folders"
          className="flex flex-col gap-[var(--space-2-5)] pt-[var(--space-4)]"
        >
          {linkedFolders.length === 0 ? (
            <p className="m-0 rounded-lg border border-line bg-bg p-[var(--space-3)] text-[length:var(--text-sm)] text-subtle">
              Агент пока не подключён ни к одной папке
            </p>
          ) : (
            <ul className="m-0 flex list-none flex-col gap-[var(--space-2)] p-0">
              {linkedFolders.map((item) => (
                <li
                  key={item.folderId}
                  className="flex items-center justify-between gap-[var(--space-3)] rounded-lg border border-line bg-surface px-[var(--space-3)] py-[var(--space-2-5)]"
                >
                  <div className="flex min-w-0 items-center gap-[var(--space-2)]">
                    <Tile size="sm" tone="folder">
                      {item.folderName.slice(0, 1).toUpperCase()}
                    </Tile>
                    <span className="truncate text-[length:var(--text-sm)] font-medium text-ink">
                      {item.folderName}
                    </span>
                  </div>
                  <span className="text-[length:var(--text-xs)] text-subtle tabular-nums">
                    {`Память: ${formatCount(item.memoryCount, ["запись", "записи", "записей"])}`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </TabsPanel>
      </Tabs>
    </div>
  );
}
