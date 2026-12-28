"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import {
  CANONICAL_PERMISSIONS,
  chatKeys,
  PERMISSION_LABELS,
  resetChatPermissions,
  setChatModelOverride,
  updateChatRemote,
  type ChatPermissionId,
  type ChatThread,
} from "@/entities/chat";
import {
  folderSettingsQueryOptions,
  updateFolderChatRemote,
} from "@/entities/folder";
import {
  AUTO_MODEL_ID,
  DEFAULT_GENERATION_PARAMS,
  DEFAULT_MODEL_ID,
  isGenerationParamsDirty,
  LONG_HISTORY_OPTIONS,
  ModelConfig,
  modelCatalogQueryOptions,
  ModelPicker,
  REASONING_DEPTH_OPTIONS,
  type GenerationParams,
  type LongHistoryMode,
  type ReasoningDepth,
} from "@/entities/model";
import { sourcesQueryOptions, type Source } from "@/entities/source";
import { isApiEnabled, isUuid } from "@/shared/api/config";
import { cn } from "@/shared/lib/utils";
import { useToastStore } from "@/shared/model/toast";
import { Button } from "@/shared/ui/button";
import { Icon } from "@/shared/ui/icon";
import { IconButton } from "@/shared/ui/icon-button";
import { ListRow } from "@/shared/ui/list-row";
import {
  Panel,
  PanelBody,
  PanelHead,
  PanelKnowledge,
  PanelOrchestrator,
  PanelSectionTitle,
  PanelTitle,
} from "@/shared/ui/panel";
import { Tabs, TabsList, TabsTab } from "@/shared/ui/tabs";
import { Tile, type TileTone } from "@/shared/ui/tile";

type SettingsTab = "model" | "knowledge";

const AGENT_CAP_DEFAULTS: Record<ChatPermissionId, string> = {
  sources: "Всегда",
  web: "Спрашивать",
  edit: "Всегда",
  create: "Спрашивать",
  delete: "Спрашивать",
  code: "Запретить",
};

interface AttachedChatFile {
  name: string;
  ext: string;
  tone: TileTone;
  meta: string;
}

const DEFAULT_ATTACHED_FILES: readonly AttachedChatFile[] = [
  {
    name: "Методичка кафедры.pdf",
    ext: "PDF",
    tone: "pdf",
    meta: "42 стр. · добавлен в 13:52",
  },
  {
    name: "Мой список литературы.docx",
    ext: "DOC",
    tone: "doc",
    meta: "3 стр. · добавлен в 14:01",
  },
];

export interface ChatSettingsOrchestratorInfo {
  name: string;
  role: string;
  initial: string;
  tone: TileTone;
}

export interface ChatSettingsPanelProps {
  chat: ChatThread;
  orchestrator: ChatSettingsOrchestratorInfo;
  /** Режим панели: полные настройки (ChatDS) или упрощённая панель разрешений (Confirm). */
  variant?: "default" | "permissions";
  /** Признак, что поповер выбора оркестратора сейчас открыт (контролируется родителем). */
  orchestratorPickerOpen?: boolean;
  onToggleOrchestratorPicker?: () => void;
  onOpenSources?: () => void;
  onClose?: () => void;
  className?: string;
}

/** Правая панель настроек чата: модель и знания (ChatDS) либо временные разрешения (Confirm). */
export function ChatSettingsPanel({
  chat,
  orchestrator,
  variant = "default",
  orchestratorPickerOpen = false,
  onToggleOrchestratorPicker,
  onOpenSources,
  onClose,
  className,
}: ChatSettingsPanelProps) {
  const queryClient = useQueryClient();
  const showToast = useToastStore((state) => state.showToast);
  const [activeTab, setActiveTab] = useState<SettingsTab>("model");
  const [modelPickerOpen, setModelPickerOpen] = useState(false);
  const [depth, setDepth] = useState<ReasoningDepth>("flex");
  const [longHistory, setLongHistory] = useState<LongHistoryMode>("compress");
  const [paramsOpen, setParamsOpen] = useState(false);
  const [params, setParams] = useState<GenerationParams>(
    DEFAULT_GENERATION_PARAMS
  );
  const [removedAttached, setRemovedAttached] = useState<
    Record<string, boolean>
  >({});

  const { data: catalog = [] } = useQuery(modelCatalogQueryOptions());
  const { data: sources = [] } = useQuery(sourcesQueryOptions());
  const { data: folderSettings } = useQuery({
    ...folderSettingsQueryOptions(chat.folderId ?? ""),
    enabled: Boolean(chat.folderId),
  });

  const isAuto =
    chat.modelOverride === null || chat.modelOverride === AUTO_MODEL_ID;
  const activeModelId = isAuto ? DEFAULT_MODEL_ID : chat.modelOverride;
  const selectedEntry =
    catalog.find((entry) => entry.id === activeModelId) ?? catalog[0];

  const updateModelOverride = (modelId: string | null) => {
    queryClient.setQueryData<ChatThread>(chatKeys.detail(chat.id), (current) =>
      current ? setChatModelOverride(current, modelId) : current
    );
    if (isApiEnabled() && isUuid(chat.id)) {
      const payload = modelId
        ? { model_override: modelId }
        : { clear_model_override: true };
      const req =
        chat.folderId && isUuid(chat.folderId)
          ? updateFolderChatRemote(chat.folderId, chat.id, payload)
          : updateChatRemote(chat.id, payload);
      void req.catch(() => {
        showToast("Не удалось обновить модель чата на сервере");
      });
    }
  };

  const handleToggleAuto = (checked: boolean) => {
    setModelPickerOpen(false);
    if (checked) {
      updateModelOverride(null);
      setDepth("flex");
    } else {
      updateModelOverride(selectedEntry?.id ?? DEFAULT_MODEL_ID);
    }
  };

  const handleSelectModel = (modelId: string) => {
    setModelPickerOpen(false);
    if (modelId === AUTO_MODEL_ID) {
      updateModelOverride(null);
      setDepth("flex");
    } else {
      updateModelOverride(modelId);
    }
  };

  const handleResetPermissions = () => {
    queryClient.setQueryData<ChatThread>(chatKeys.detail(chat.id), (current) =>
      current ? resetChatPermissions(current) : current
    );
  };

  const sourceById = new Map(sources.map((item) => [item.id, item]));
  const apiEnabled = isApiEnabled();
  const chatAttachedSources: Source[] = (chat.sourceIds ?? [])
    .map((id) => sourceById.get(id))
    .filter((item): item is Source => item !== undefined);

  const scopedSources: Source[] =
    chat.folderId && folderSettings && folderSettings.sourceIds.length > 0
      ? folderSettings.sourceIds
          .map((id) => sourceById.get(id))
          .filter((item): item is Source => item !== undefined)
      : apiEnabled
        ? chatAttachedSources
        : sources.slice(0, 6);

  const toTileMeta = (src: Source) => {
    const ext = (src.ext ?? "TXT").toUpperCase();
    const tone: "pdf" | "doc" | "csv" | "info" | "folder" =
      ext === "PDF"
        ? "pdf"
        : ext === "DOC" || ext === "DOCX"
          ? "doc"
          : ext === "CSV" || ext === "XLS" || ext === "XLSX"
            ? "csv"
            : ext === "WEB" || src.kind === "link"
              ? "info"
              : "folder";
    return { ext, tone };
  };

  const knowledgeRows = scopedSources.map((src) => {
    const { ext, tone } = toTileMeta(src);
    return {
      ext,
      tone,
      label: src.name,
      meta: src.meta,
    };
  });

  const handleRemoveChatSource = (sourceId: string, sourceName: string) => {
    const nextSourceIds = (chat.sourceIds ?? []).filter(
      (id) => id !== sourceId
    );
    queryClient.setQueryData<ChatThread>(chatKeys.detail(chat.id), (current) =>
      current
        ? {
            ...current,
            sourceIds: nextSourceIds,
          }
        : current
    );
    if (isApiEnabled() && isUuid(chat.id)) {
      const payload = { source_ids: nextSourceIds.filter(isUuid) };
      const req =
        chat.folderId && isUuid(chat.folderId)
          ? updateFolderChatRemote(chat.folderId, chat.id, payload)
          : updateChatRemote(chat.id, payload);
      void req
        .then(() => {
          showToast(`Источник «${sourceName}» убран из чата`);
        })
        .catch((error: unknown) => {
          showToast(
            error instanceof Error
              ? error.message
              : "Не удалось убрать источник из чата"
          );
        });
    }
  };

  const grantedIds = new Set(
    chat.temporaryPermissions.map((grant) => grant.permissionId)
  );

  const depthOptions = REASONING_DEPTH_OPTIONS.map((option) => ({
    value: option.value,
    label: option.label,
    disabled: isAuto && option.value !== "flex",
  }));

  const historyOptions = LONG_HISTORY_OPTIONS.map((option) => ({
    value: option.value,
    label: option.label,
  }));

  const visibleAttached = DEFAULT_ATTACHED_FILES.filter(
    (file) => !removedAttached[file.name]
  );

  if (variant === "permissions") {
    return (
      <Panel
        variant="settings"
        aria-label="Настройки чата"
        className={cn(
          "h-full shrink-0 max-md:fixed max-md:inset-x-0 max-md:top-0 max-md:bottom-[var(--rail-w)] max-md:z-30 max-md:h-auto max-md:w-full max-md:border-l-0",
          className
        )}
      >
        <PanelHead>
          <PanelTitle>Настройки чата</PanelTitle>
          <IconButton size="sm" label="Скрыть панель" onClick={onClose}>
            <Icon name="close" size="md" aria-hidden />
          </IconButton>
        </PanelHead>

        <PanelBody>
          <section
            aria-label="Временные разрешения чата"
            className="flex flex-col gap-[var(--space-2-5)]"
          >
            <div className="flex items-center gap-[var(--space-2)]">
              <span className="min-w-0 flex-1 text-[length:var(--text-base)] leading-[var(--leading-ui)] font-medium text-ink">
                Временные разрешения чата
              </span>
              {chat.temporaryPermissions.length > 0 ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleResetPermissions}
                >
                  Сбросить
                </Button>
              ) : null}
            </div>

            {chat.temporaryPermissions.length > 0 ? (
              <div className="flex flex-col">
                {chat.temporaryPermissions.map((grant) => (
                  <ListRow
                    key={grant.permissionId}
                    leading={<Icon name="check" size="md" aria-hidden />}
                    title={PERMISSION_LABELS[grant.permissionId]}
                    meta="В этом чате"
                  />
                ))}
              </div>
            ) : (
              <div className="text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-faint">
                Нет активных временных разрешений
              </div>
            )}
          </section>

          <section
            aria-label="Права агента"
            className="flex flex-col gap-[var(--space-2-5)]"
          >
            <div className="flex items-center gap-[var(--space-2)]">
              <span className="min-w-0 flex-1 text-[length:var(--text-base)] leading-[var(--leading-ui)] font-medium text-ink">
                Права агента
              </span>
            </div>
            <div className="flex flex-col">
              {CANONICAL_PERMISSIONS.map((perm) => (
                <ListRow
                  key={perm.id}
                  title={perm.label}
                  meta={
                    grantedIds.has(perm.id)
                      ? "В этом чате"
                      : AGENT_CAP_DEFAULTS[perm.id]
                  }
                />
              ))}
            </div>
          </section>
        </PanelBody>
      </Panel>
    );
  }

  return (
    <Panel
      variant="settings"
      aria-label="Настройки чата"
      className={cn(
        "ds-panel-in h-full shrink-0 max-md:fixed max-md:inset-x-0 max-md:top-0 max-md:bottom-[var(--rail-w)] max-md:z-30 max-md:h-auto max-md:w-full max-md:animate-none max-md:border-l-0",
        className
      )}
    >
      <PanelHead>
        <PanelTitle>Настройки чата</PanelTitle>
        <IconButton size="sm" label="Скрыть панель" onClick={onClose}>
          <Icon name="close" size="md" aria-hidden />
        </IconButton>
      </PanelHead>

      <PanelOrchestrator
        tile={
          <Tile size="lg" tone={orchestrator.tone}>
            {orchestrator.initial}
          </Tile>
        }
        name={orchestrator.name}
        role={orchestrator.role}
        expanded={orchestratorPickerOpen}
        onClick={onToggleOrchestratorPicker}
      />

      <Tabs
        value={activeTab}
        onValueChange={(value) => {
          if (value === "model" || value === "knowledge") {
            setActiveTab(value);
          }
        }}
      >
        <TabsList aria-label="Разделы настроек" className="px-[var(--space-4)]">
          <TabsTab value="model">Модель</TabsTab>
          <TabsTab value="knowledge">Знания</TabsTab>
        </TabsList>
      </Tabs>

      <PanelBody>
        {activeTab === "model" ? (
          <>
            <div className="flex items-center justify-between gap-[var(--space-2)]">
              <PanelSectionTitle>Модель в этом чате</PanelSectionTitle>
              {!isAuto ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => updateModelOverride(null)}
                >
                  По агенту
                </Button>
              ) : null}
            </div>

            <div className="relative">
              <ModelConfig
                panel
                auto={isAuto}
                autoDesc="Модель подбирается под каждый запрос"
                onToggleAuto={handleToggleAuto}
                model={
                  selectedEntry
                    ? {
                        tile: (
                          <Tile size="md" tone={selectedEntry.providerTone}>
                            {selectedEntry.providerLetter}
                          </Tile>
                        ),
                        name: selectedEntry.name,
                        sub: selectedEntry.quickSub,
                        expanded: modelPickerOpen,
                        onSelect: () => setModelPickerOpen((open) => !open),
                      }
                    : undefined
                }
                depthOptions={depthOptions}
                depthValue={isAuto ? "flex" : depth}
                onDepthChange={(value) => {
                  if (
                    value === "flex" ||
                    value === "low" ||
                    value === "mid" ||
                    value === "high"
                  ) {
                    setDepth(value);
                  }
                }}
                historyOptions={historyOptions}
                historyValue={longHistory}
                onHistoryChange={(value) => {
                  if (value === "compress" || value === "window") {
                    setLongHistory(value);
                  }
                }}
                paramsOpen={paramsOpen}
                onToggleParams={() => setParamsOpen((open) => !open)}
                paramsDirty={isGenerationParamsDirty(params)}
                onResetParams={() => setParams(DEFAULT_GENERATION_PARAMS)}
                params={[
                  {
                    label: "Температура",
                    value: String(params.temperature),
                    min: 0,
                    max: 2,
                    step: 0.1,
                    onChange: (raw) => {
                      const next = Number(raw);
                      if (!Number.isNaN(next)) {
                        setParams((prev) => ({ ...prev, temperature: next }));
                      }
                    },
                  },
                  {
                    label: "Top-p",
                    value: String(params.topP),
                    min: 0,
                    max: 1,
                    step: 0.05,
                    onChange: (raw) => {
                      const next = Number(raw);
                      if (!Number.isNaN(next)) {
                        setParams((prev) => ({ ...prev, topP: next }));
                      }
                    },
                  },
                  {
                    label: "Макс. токенов",
                    value: String(params.maxTokens),
                    min: 256,
                    max: 32768,
                    step: 256,
                    onChange: (raw) => {
                      const next = Number(raw);
                      if (!Number.isNaN(next)) {
                        setParams((prev) => ({ ...prev, maxTokens: next }));
                      }
                    },
                  },
                ]}
              />

              {modelPickerOpen ? (
                <div className="ds-pop-in absolute top-[calc(var(--row-h)*2+var(--space-2))] right-0 left-0 z-30">
                  <ModelPicker
                    ariaLabel="Выбор модели чата"
                    autoOption={{
                      name: "Auto",
                      sub: "Подбирается под каждый запрос",
                      selected: isAuto,
                      onSelect: () => handleSelectModel(AUTO_MODEL_ID),
                    }}
                    groups={[
                      {
                        title: "Доступные модели",
                        items: catalog.map((entry) => ({
                          id: entry.id,
                          tile: (
                            <Tile size="md" tone={entry.providerTone}>
                              {entry.providerLetter}
                            </Tile>
                          ),
                          name: entry.name,
                          sub: entry.quickSub,
                          tag: entry.tag,
                          selected: !isAuto && entry.id === selectedEntry?.id,
                          onSelect: () => handleSelectModel(entry.id),
                        })),
                      },
                    ]}
                    className="w-full"
                  />
                </div>
              ) : null}
            </div>
          </>
        ) : (
          <>
            <PanelKnowledge
              title="Где чат ищет"
              meta={chat.folderId ? "Источники папки" : "Вся библиотека"}
              folderDocs={Boolean(chat.folderId)}
              sources={knowledgeRows}
            />
            {onOpenSources ? (
              <Button variant="outline" size="sm" onClick={onOpenSources}>
                Выбрать источники
              </Button>
            ) : null}
            {apiEnabled ? (
              chatAttachedSources.length > 0 ? (
                <section
                  aria-label="Прикреплено в чат"
                  className="flex flex-col gap-[var(--space-2-5)]"
                >
                  <div className="text-[length:var(--text-base)] leading-[var(--leading-ui)] font-medium text-ink">
                    Прикреплено в чат
                  </div>
                  <div className="overflow-hidden rounded-lg border border-line bg-surface">
                    {chatAttachedSources.map((src) => {
                      const { ext, tone } = toTileMeta(src);
                      return (
                        <div
                          key={src.id}
                          className="box-border flex min-h-[var(--row-h)] items-center gap-[var(--space-2-5)] border-t border-fill px-[var(--space-3)] py-[var(--space-2)] first:border-t-0"
                        >
                          <Tile size="md" tone={tone}>
                            {ext}
                          </Tile>
                          <span className="flex min-w-0 flex-1 flex-col gap-[var(--space-0-5)]">
                            <span className="truncate text-ui-row text-ink">
                              {src.name}
                            </span>
                            <span className="truncate text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-faint">
                              {src.meta}
                            </span>
                          </span>
                          <IconButton
                            size="sm"
                            label={`Убрать ${src.name}`}
                            tooltip={false}
                            onClick={() =>
                              handleRemoveChatSource(src.id, src.name)
                            }
                          >
                            <Icon name="close" size="sm" aria-hidden />
                          </IconButton>
                        </div>
                      );
                    })}
                  </div>
                </section>
              ) : null
            ) : visibleAttached.length > 0 ? (
              <section
                aria-label="Прикреплено в чат"
                className="flex flex-col gap-[var(--space-2-5)]"
              >
                <div className="text-[length:var(--text-base)] leading-[var(--leading-ui)] font-medium text-ink">
                  Прикреплено в чат
                </div>
                <div className="overflow-hidden rounded-lg border border-line bg-surface">
                  {visibleAttached.map((file) => (
                    <div
                      key={file.name}
                      className="box-border flex min-h-[var(--row-h)] items-center gap-[var(--space-2-5)] border-t border-fill px-[var(--space-3)] py-[var(--space-2)] first:border-t-0"
                    >
                      <Tile size="md" tone={file.tone}>
                        {file.ext}
                      </Tile>
                      <span className="flex min-w-0 flex-1 flex-col gap-[var(--space-0-5)]">
                        <span className="truncate text-ui-row text-ink">
                          {file.name}
                        </span>
                        <span className="truncate text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-faint">
                          {file.meta}
                        </span>
                      </span>
                      <IconButton
                        size="sm"
                        label={`Убрать ${file.name}`}
                        tooltip={false}
                        onClick={() =>
                          setRemovedAttached((prev) => ({
                            ...prev,
                            [file.name]: true,
                          }))
                        }
                      >
                        <Icon name="close" size="sm" aria-hidden />
                      </IconButton>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}
          </>
        )}
      </PanelBody>
    </Panel>
  );
}
