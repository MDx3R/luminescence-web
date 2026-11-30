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
      <div className="px-4 pt-1 pb-3.5">
        <div className="flex items-center gap-2.5">
          <EntityAvatar
            size="xl"
            className="size-9 rounded-[10px] text-[15px]"
            initial={preset.initial}
            color={preset.avatar.color}
            tint={preset.avatar.tint}
          />
          <div className="flex min-w-0 flex-1 flex-col gap-px">
            <Menu>
              <MenuTrigger className="-ml-1.5 inline-flex max-w-full cursor-pointer items-center gap-1 self-start rounded-md border-0 bg-transparent px-1.5 py-0.5 text-[14px] leading-[normal] font-semibold text-ink hover:bg-fill">
                <span className="truncate">{orchestratorName(preset)}</span>
                <Icon
                  name="chevron-down"
                  size="sm"
                  className="text-subtle"
                  aria-hidden
                />
              </MenuTrigger>
              <MenuContent aria-label="Агенты" className="p-1">
                <PresetOptions />
              </MenuContent>
            </Menu>
            <span className="truncate text-ui-meta font-normal text-subtle">
              {preset.role}
            </span>
          </div>
        </div>
        {changes.length > 0 && (
          <div className="mt-3 flex items-center gap-2 rounded-lg bg-wait-tint p-2 text-ui-meta text-wait-ink">
            <span
              aria-hidden
              className="size-1.5 shrink-0 rounded-full bg-wait"
            />
            <span className="min-w-0 flex-1">
              Изменено: {changes.join(", ")}
            </span>
            <button
              type="button"
              onClick={() => applyPreset(preset)}
              className="shrink-0 cursor-pointer rounded-md border-0 bg-surface px-2 py-1 text-ui-meta text-wait-ink"
            >
              Вернуть
            </button>
          </div>
        )}
      </div>
      <div
        role="tablist"
        aria-label="Разделы настроек"
        className="flex gap-4 border-b border-line px-4"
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
        "relative h-[var(--row-h)] cursor-pointer border-0 bg-transparent p-0 text-ui-row text-subtle hover:text-ink",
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
    <div className="flex flex-col gap-[18px]">
      <div
        className={cn(
          "flex items-start gap-3 rounded-xl border p-[13px]",
          auto ? "border-auto-border bg-auto-surface" : "border-line bg-surface"
        )}
      >
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          {auto ? (
            <span className="inline-flex h-7 items-center gap-2 text-ui-row font-medium text-accent-ink">
              <Icon name="quick-actions" size="lg" className="size-6" />
              Auto
            </span>
          ) : (
            <span className="text-ui-row font-medium">{option.name}</span>
          )}
          <span className="text-ui-meta font-normal text-subtle">
            {auto ? "Модель подбирается под каждый запрос" : option.description}
          </span>
        </span>
        <span className="inline-flex h-7 items-center">
          <Switch
            checked={auto}
            onCheckedChange={(checked) =>
              updateAssistant({ model: checked ? "auto" : "sonnet-5.5" })
            }
            aria-label="Auto: выбирать модель автоматически"
          />
        </span>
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
                "cursor-pointer rounded-lg border-0 bg-transparent px-2 py-2 text-left text-ui-row hover:bg-hover",
                item.id === assistant.model && "bg-fill"
              )}
            >
              {item.name}
            </button>
          ))}
        </div>
      )}
      <fieldset className="flex flex-col border-0 p-0">
        <legend className="mb-1.5 text-ui-meta font-normal text-muted">
          Глубина рассуждений
        </legend>
        <div
          role="radiogroup"
          aria-label="Глубина рассуждений"
          className="flex gap-0.5 rounded-lg bg-fill p-0.5"
        >
          <button
            type="button"
            role="radio"
            aria-checked={auto}
            disabled={auto}
            onClick={() => updateAssistant({ model: "auto" })}
            className={cn(
              "h-[var(--seg-h)] flex-1 cursor-pointer rounded-md border-0 bg-transparent text-ui-meta text-muted hover:text-ink disabled:cursor-default",
              auto && "bg-surface font-medium text-ink shadow-hairline"
            )}
          >
            Гибкая
          </button>
          {(Object.entries(REASONING_LABEL) as [ReasoningDepth, string][]).map(
            ([value, label]) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={!auto && assistant.reasoning === value}
                disabled={auto}
                onClick={() => {
                  if (isReasoningDepth(value)) {
                    updateAssistant({ reasoning: value });
                  }
                }}
                className={cn(
                  "h-[var(--seg-h)] flex-1 cursor-pointer rounded-md border-0 bg-transparent text-ui-meta text-muted capitalize hover:text-ink disabled:cursor-default",
                  !auto &&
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
      <fieldset className="flex flex-col border-0 p-0">
        <legend className="mb-1.5 text-ui-meta font-normal text-muted">
          Длинная история
        </legend>
        <div
          role="radiogroup"
          aria-label="Длинная история"
          className="flex gap-0.5 rounded-lg bg-fill p-0.5"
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
                  "h-[var(--seg-h)] flex-1 cursor-pointer rounded-md border-0 bg-transparent text-ui-meta text-muted hover:text-ink",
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
      <div className="border-t border-fill pt-3.5">
        <button
          type="button"
          aria-expanded={generationOpen}
          onClick={toggleGeneration}
          className="-ml-1.5 inline-flex h-7 cursor-pointer items-center gap-1.5 self-start rounded-sm border-0 bg-transparent px-1.5 text-ui-row text-muted hover:text-ink"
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
      <dt className="text-ui-meta text-muted">{label}</dt>
      <dd className="text-ui">{value}</dd>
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
        <span className="text-ui-meta text-muted">Где искать</span>
        <div
          ref={anchor}
          className="flex items-center gap-2.5 rounded-xl border border-line bg-surface py-2.5 pr-2.5 pl-3"
        >
          <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-cite-tint text-cite">
            <Icon name="sources" size="md" />
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-ui-row font-medium">
              {summary.library ? "Все источники" : summary.label}
            </span>
            <span className="text-ui-meta text-subtle">{where}</span>
          </span>
          <SourcePicker anchor={anchor} side="bottom" trigger="edit" />
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="flex items-baseline justify-between">
          <span className="text-ui-meta text-muted">Файлы чата</span>
          {attached.length > 0 && (
            <span className="text-ui-meta text-faint">{attached.length}</span>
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
