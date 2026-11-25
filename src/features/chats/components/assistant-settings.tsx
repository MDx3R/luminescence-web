"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import { useRef } from "react";

import { Icon } from "@/components/icon";
import { EntityAvatar } from "@/components/ui/entity-avatar";
import { Menu, MenuContent, MenuTrigger } from "@/components/ui/menu";
import { Switch } from "@/components/ui/switch";
import { assistantChanges, orchestratorName } from "@/features/chats/assistant";
import { PresetOptions } from "@/features/chats/components/preset-options";
import { SourcePicker } from "@/features/chats/components/source-picker";
import { useChatStore } from "@/features/chats/store/chat-store-context";
import {
  getModelOption,
  isModelChoice,
  MODEL_OPTIONS,
} from "@/features/models/catalog";
import { presetQueries } from "@/features/presets/api";
import {
  type ContextStrategy,
  isContextStrategy,
  isReasoningDepth,
  presetOrDefault,
  REASONING_LABEL,
  type ReasoningDepth,
} from "@/features/presets/model";
import { sourceQueries } from "@/features/sources/api";
import { useSelectionSummary } from "@/features/sources/components/source-picker";
import { formatParameter } from "@/lib/format";
import { formatCount } from "@/lib/plural";
import { cn } from "@/lib/utils";
import { SOURCE_FORMS } from "@/lib/word-forms";

const CONTEXT_SHORT: Record<ContextStrategy, string> = {
  summarize: "Сжимать",
  "sliding-window": "Окно",
};

const CONTEXT_TIP: Record<ContextStrategy, string> = {
  summarize: "Старые сообщения пересказываются кратко",
  "sliding-window": "Видны только последние сообщения",
};

/**
 * Колонка «Настройки чата»: оркестратор и вкладки «Модель» и «Знания».
 * Инструкцию агента здесь не правят — она живёт на странице агента.
 * Карточка Auto на холсте несёт цвета без токена, поэтому остаётся
 * обычной карточкой surface.
 */
export function AssistantSettings() {
  const { data: presets } = useSuspenseQuery(presetQueries.list());
  const assistant = useChatStore((state) => state.assistant);
  const tab = useChatStore((state) => state.panelTab);
  const setTab = useChatStore((state) => state.setPanelTab);
  const applyPreset = useChatStore((state) => state.applyPreset);
  const preset = presetOrDefault(presets, assistant.presetId);
  const changes = assistantChanges(assistant, preset);

  return (
    <div className="flex min-h-0 flex-1 flex-col text-ink">
      <div className="px-4 pt-1 pb-4">
        <div className="flex items-center gap-2">
          <EntityAvatar
            size="xl"
            initial={preset.initial}
            color={preset.avatar.color}
            tint={preset.avatar.tint}
          />
          <div className="flex min-w-0 flex-1 flex-col">
            <Menu>
              <MenuTrigger className="hover:bg-separator inline-flex max-w-full cursor-pointer items-center gap-1 self-start rounded-md border-0 bg-transparent px-1.5 py-0.5 text-ui-row font-semibold text-ink">
                <span className="truncate">{orchestratorName(preset)}</span>
                <Icon
                  name="chevron-down"
                  size="sm"
                  className="text-subtle-foreground"
                  aria-hidden
                />
              </MenuTrigger>
              <MenuContent aria-label="Агенты" className="p-1">
                <PresetOptions />
              </MenuContent>
            </Menu>
            <span className="text-subtle-foreground truncate px-1.5 text-ui-meta">
              {preset.role}
            </span>
          </div>
        </div>
        {changes.length > 0 && (
          <div className="bg-warning-soft text-warning-foreground mt-3 flex items-center gap-2 rounded-lg p-2 text-ui-meta">
            <span
              aria-hidden
              className="bg-warning size-1.5 shrink-0 rounded-full"
            />
            <span className="min-w-0 flex-1">
              Изменено: {changes.join(", ")}
            </span>
            <button
              type="button"
              onClick={() => applyPreset(preset)}
              className="text-warning-foreground shrink-0 cursor-pointer rounded-md border-0 bg-surface px-2 py-1 text-ui-meta"
            >
              Вернуть
            </button>
          </div>
        )}
      </div>
      <div
        role="tablist"
        aria-label="Разделы настроек"
        className="border-border flex gap-4 border-b px-4"
      >
        <SettingsTab
          selected={tab === "model"}
          onSelect={() => setTab("model")}
        >
          Модель
        </SettingsTab>
        <SettingsTab selected={tab === "know"} onSelect={() => setTab("know")}>
          Знания
        </SettingsTab>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        {tab === "know" ? <KnowledgeTab /> : <ModelTab />}
      </div>
    </div>
  );
}

function SettingsTab({
  selected,
  onSelect,
  children,
}: {
  selected: boolean;
  onSelect: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={selected}
      onClick={onSelect}
      className={cn(
        "h-row-h text-subtle-foreground relative cursor-pointer border-0 bg-transparent p-0 text-ui-row hover:text-ink",
        selected && "font-medium text-ink"
      )}
    >
      {children}
      {selected && (
        <span
          aria-hidden
          className="absolute inset-x-0 -bottom-px h-0.5 rounded-sm bg-accent"
        />
      )}
    </button>
  );
}

function ModelTab() {
  const { data: presets } = useSuspenseQuery(presetQueries.list());
  const assistant = useChatStore((state) => state.assistant);
  const updateAssistant = useChatStore((state) => state.updateAssistant);
  const generationOpen = useChatStore((state) => state.generationOpen);
  const toggleGeneration = useChatStore((state) => state.toggleGeneration);
  const preset = presetOrDefault(presets, assistant.presetId);
  const auto = assistant.model === "auto";
  const option = getModelOption(assistant.model);
  const config = preset.config;

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-xl border-border flex items-start gap-3 border bg-surface p-3">
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          {auto ? (
            <span className="text-link text-ui-row font-medium">Auto</span>
          ) : (
            <span className="text-ui-row font-medium">{option.name}</span>
          )}
          <span className="text-subtle-foreground text-ui-meta">
            {auto ? "Модель подбирается под каждый запрос" : option.description}
          </span>
        </span>
        <Switch
          checked={auto}
          onCheckedChange={(checked) =>
            updateAssistant({ model: checked ? "auto" : "sonnet-5.5" })
          }
          aria-label="Auto: выбирать модель автоматически"
        />
      </div>
      {!auto && (
        <div role="listbox" aria-label="Модель" className="flex flex-col">
          {MODEL_OPTIONS.filter((item) => item.id !== "auto").map((item) => (
            <button
              key={item.id}
              type="button"
              role="option"
              aria-selected={item.id === assistant.model}
              onClick={() => {
                if (isModelChoice(item.id)) updateAssistant({ model: item.id });
              }}
              className={cn(
                "hover:bg-chrome cursor-pointer rounded-lg border-0 bg-transparent px-2 py-2 text-left text-ui-row",
                item.id === assistant.model && "bg-separator"
              )}
            >
              {item.name}
            </button>
          ))}
        </div>
      )}
      <fieldset className="flex flex-col gap-1.5 border-0 p-0">
        <legend className="text-muted-foreground text-ui-meta">
          Глубина рассуждений
        </legend>
        <div
          role="radiogroup"
          aria-label="Глубина рассуждений"
          className="bg-separator flex gap-0.5 rounded-lg p-0.5"
        >
          {(Object.entries(REASONING_LABEL) as [ReasoningDepth, string][]).map(
            ([value, label]) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={assistant.reasoning === value}
                disabled={auto}
                onClick={() => {
                  if (isReasoningDepth(value)) {
                    updateAssistant({ reasoning: value });
                  }
                }}
                className={cn(
                  "h-seg-h text-muted-foreground flex-1 cursor-pointer rounded-md border-0 bg-transparent text-ui-meta capitalize hover:text-ink disabled:cursor-default",
                  assistant.reasoning === value &&
                    "bg-surface font-medium text-ink shadow-hairline"
                )}
              >
                {label}
              </button>
            )
          )}
        </div>
      </fieldset>
      <fieldset className="flex flex-col gap-1.5 border-0 p-0">
        <legend className="text-muted-foreground text-ui-meta">
          Длинная история
        </legend>
        <div
          role="radiogroup"
          aria-label="Длинная история"
          className="bg-separator flex gap-0.5 rounded-lg p-0.5"
        >
          {(Object.entries(CONTEXT_SHORT) as [ContextStrategy, string][]).map(
            ([value, label]) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={assistant.context === value}
                title={CONTEXT_TIP[value]}
                onClick={() => {
                  if (isContextStrategy(value)) {
                    updateAssistant({ context: value });
                  }
                }}
                className={cn(
                  "h-seg-h text-muted-foreground flex-1 cursor-pointer rounded-md border-0 bg-transparent text-ui-meta hover:text-ink",
                  assistant.context === value &&
                    "bg-surface font-medium text-ink shadow-hairline"
                )}
              >
                {label}
              </button>
            )
          )}
        </div>
      </fieldset>
      <div className="border-separator border-t pt-4">
        <button
          type="button"
          aria-expanded={generationOpen}
          onClick={toggleGeneration}
          className="text-muted-foreground inline-flex cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0 text-ui-row hover:text-ink"
        >
          <Icon
            name="chevron-right"
            size="sm"
            aria-hidden
            className={cn(generationOpen && "rotate-90")}
          />
          Параметры генерации
        </button>
        {generationOpen && (
          <dl className="mt-3 grid grid-cols-2 gap-3">
            <Param
              label="Температура"
              value={formatParameter(config.temperature)}
            />
            <Param label="Top-p" value={formatParameter(config.topP)} />
            <Param label="Top-k" value={config.topK ?? "—"} />
            <Param label="Макс. токенов" value={config.maxTokens ?? "авто"} />
            <Param label="Seed" value={config.seed ?? "—"} />
          </dl>
        )}
      </div>
    </div>
  );
}

function Param({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-muted-foreground text-ui-meta">{label}</dt>
      <dd className="text-base">{value}</dd>
    </div>
  );
}

function KnowledgeTab() {
  const anchor = useRef<HTMLDivElement>(null);
  const selection = useChatStore((state) => state.sources);
  const attachedIds = useChatStore((state) => state.attachedSourceIds);
  const { data: sources } = useSuspenseQuery(sourceQueries.list());
  const summary = useSelectionSummary(selection);
  const attached = sources.filter((source) => attachedIds.includes(source.id));
  const where = summary.library
    ? formatCount(sources.length, SOURCE_FORMS)
    : summary.tooltip;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <span className="text-muted-foreground text-ui-meta">Где искать</span>
        <div
          ref={anchor}
          className="rounded-xl border-border flex items-center gap-2.5 border bg-surface py-2.5 pr-2.5 pl-3"
        >
          <span className="bg-label-blue-soft text-label-blue inline-flex size-8 shrink-0 items-center justify-center rounded-lg">
            <Icon name="sources" size="md" />
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-ui-row font-medium">
              {summary.library ? "Все источники" : summary.label}
            </span>
            <span className="text-subtle-foreground text-ui-meta">{where}</span>
          </span>
          <SourcePicker anchor={anchor} side="bottom" trigger="edit" />
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="flex items-baseline justify-between">
          <span className="text-muted-foreground text-ui-meta">Файлы чата</span>
          {attached.length > 0 && (
            <span className="text-edge text-ui-meta">{attached.length}</span>
          )}
        </span>
        {attached.length > 0 && (
          <ul className="flex flex-col gap-1.5">
            {attached.map((source) => (
              <li key={source.id} className="min-w-0">
                <span className="block truncate text-ui-row font-medium">
                  {source.name}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
