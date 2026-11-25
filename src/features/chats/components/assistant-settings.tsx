"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import { type ReactNode, useId } from "react";

import { Icon } from "@/components/icon";
import { Checkbox } from "@/components/ui/checkbox";
import { EntityAvatar } from "@/components/ui/entity-avatar";
import { Field } from "@/components/ui/field";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { Menu, MenuContent, MenuTrigger } from "@/components/ui/menu";
import { NativeSelect } from "@/components/ui/native-select";
import { assistantChanges, orchestratorName } from "@/features/chats/assistant";
import { PresetOptions } from "@/features/chats/components/preset-options";
import { useChatStore } from "@/features/chats/store/chat-store-context";
import { getModelOption } from "@/features/models/catalog";
import { presetQueries } from "@/features/presets/api";
import {
  type AssistantConfig,
  CONTEXT_LABEL,
  isContextStrategy,
  isReasoningDepth,
  presetOrDefault,
  REASONING_LABEL,
} from "@/features/presets/model";
import { ALWAYS_ON_TOOL, ASSISTANT_TOOLS } from "@/features/presets/tools";
import { sourceQueries } from "@/features/sources/api";
import { formatParameter } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * Ассистент чата: начинается с пресета и правится как угодно. Поведения,
 * интеграций, бюджета и таймаута у ассистента чата нет.
 */
export function AssistantSettings() {
  const { data: presets } = useSuspenseQuery(presetQueries.list());
  const { data: sources } = useSuspenseQuery(sourceQueries.list());
  const assistant = useChatStore((state) => state.assistant);
  const attachedIds = useChatStore((state) => state.attachedSourceIds);
  const applyPreset = useChatStore((state) => state.applyPreset);
  const updateAssistant = useChatStore((state) => state.updateAssistant);
  const toggleTool = useChatStore((state) => state.toggleTool);
  const fieldId = useId();

  // Пресет могли удалить, пока чат открыт: тогда сравниваем с пресетом по умолчанию.
  const preset = presetOrDefault(presets, assistant.presetId);
  const changes = assistantChanges(assistant, preset);
  const attached = sources.filter((source) => attachedIds.includes(source.id));

  return (
    <div className="flex flex-col gap-4 px-4 pt-3.5 pb-5 text-ui">
      <div className="flex flex-col gap-[5px]">
        <span className="text-label text-muted-foreground">Оркестратор</span>
        <div className="flex items-center gap-0.5">
          <Menu>
            <MenuTrigger className="border-input text-body flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-md border bg-surface px-[9px] py-1.5 text-left hover:bg-hover data-popup-open:border-accent">
              <EntityAvatar
                size="xs"
                initial={preset.initial}
                color={preset.avatar.color}
                tint={preset.avatar.tint}
              />
              <span className="min-w-0 flex-1 truncate">
                {orchestratorName(preset)}
              </span>
              <Icon
                name="chevron-down"
                size="md"
                className="text-subtle-foreground"
                aria-hidden
              />
            </MenuTrigger>
            <MenuContent
              aria-label="Оркестратор"
              sideOffset={4}
              className="w-(--anchor-width) p-1"
            >
              <PresetOptions />
            </MenuContent>
          </Menu>
          {changes.length > 0 && (
            <IconButton
              label="Вернуть настройки пресета"
              onClick={() => applyPreset(preset)}
            >
              <Icon name="undo-2" size="md" />
            </IconButton>
          )}
          <IconButton label="Сохранить как пресет" tooltipAlign="end">
            <Icon name="bookmark" size="md" />
          </IconButton>
        </div>
        <span
          className={cn(
            "text-meta",
            changes.length > 0
              ? "text-warning-foreground"
              : "text-subtle-foreground"
          )}
        >
          {changes.length > 0
            ? `Изменено относительно пресета: ${changes.join(", ")}`
            : "Совпадает с пресетом"}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <Field label="Имя" htmlFor={`${fieldId}-name`} className="gap-1">
          <Input
            id={`${fieldId}-name`}
            value={assistant.name}
            onChange={(event) => updateAssistant({ name: event.target.value })}
            className="px-2 py-1.5 text-ui"
          />
        </Field>
        <Field label="Роль" htmlFor={`${fieldId}-role`} className="gap-1">
          <Input
            id={`${fieldId}-role`}
            value={assistant.role}
            onChange={(event) => updateAssistant({ role: event.target.value })}
            className="px-2 py-1.5 text-ui"
          />
        </Field>
      </div>

      <Field label="Системный промпт">
        <p className="border-border-strong bg-background text-meta rounded-md border px-2.5 py-2 font-mono leading-[1.6]">
          {preset.config.systemPrompt}
        </p>
      </Field>

      <Section>
        <div className="text-label text-muted-foreground flex items-baseline justify-between">
          Модель по умолчанию
          <span className="text-foreground text-ui font-medium">
            {getModelOption(assistant.model).name}
          </span>
        </div>
        <ModelParameters config={preset.config} />
        <div className="grid grid-cols-2 gap-2">
          <Field
            label="Рассуждения"
            htmlFor={`${fieldId}-reasoning`}
            size="compact"
          >
            <NativeSelect
              id={`${fieldId}-reasoning`}
              value={assistant.reasoning}
              onChange={(event) => {
                const { value } = event.target;
                if (isReasoningDepth(value)) {
                  updateAssistant({ reasoning: value });
                }
              }}
              className="text-label py-[5px]"
            >
              {Object.entries(REASONING_LABEL).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </NativeSelect>
          </Field>
          <Field label="Контекст" htmlFor={`${fieldId}-context`} size="compact">
            <NativeSelect
              id={`${fieldId}-context`}
              value={assistant.context}
              onChange={(event) => {
                const { value } = event.target;
                if (isContextStrategy(value)) {
                  updateAssistant({ context: value });
                }
              }}
              className="text-label py-[5px]"
            >
              {Object.entries(CONTEXT_LABEL).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </NativeSelect>
          </Field>
        </div>
      </Section>

      <Section gap="tight">
        <div className="text-label text-muted-foreground flex items-center justify-between">
          Инструменты
          <IconButton
            size="sm"
            label="Подключить инструмент"
            tooltipAlign="end"
          >
            <Icon name="plus" size="md" />
          </IconButton>
        </div>
        <ul className="flex flex-col">
          {preset.config.tools.map((tool) => {
            const enabled = !assistant.disabledTools.includes(tool);
            return (
              <ToolRow
                key={tool}
                name={tool}
                description={ASSISTANT_TOOLS[tool]}
                checked={enabled}
                onToggle={() => toggleTool(tool)}
              />
            );
          })}
          <ToolRow
            name={ALWAYS_ON_TOOL.id}
            description={ALWAYS_ON_TOOL.description}
            checked
            disabled
          />
        </ul>
      </Section>

      {attached.length > 0 && (
        <Section gap="snug">
          <span className="text-label text-muted-foreground">
            Прикреплено к чату
          </span>
          <ul className="flex flex-col gap-1.5">
            {attached.map((source) => (
              <li
                key={source.id}
                className="border-separator flex items-center gap-[7px] rounded-md border px-2 py-1.5"
              >
                <Icon name="document" size="md" className="text-source" />
                <span className="flex-1 truncate">{source.name}</span>
                <span className="text-caption text-subtle-foreground">
                  {source.tags[0]}
                </span>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </div>
  );
}

const SECTION_GAP = {
  normal: "gap-2.5",
  snug: "gap-1.5",
  tight: "gap-1",
} as const;

/** Блок панели, отделённый линией сверху. */
function Section({
  gap = "normal",
  children,
}: {
  gap?: "normal" | "snug" | "tight";
  children: ReactNode;
}) {
  return (
    <section
      className={cn(
        "border-separator flex flex-col border-t pt-3",
        SECTION_GAP[gap]
      )}
    >
      {children}
    </section>
  );
}

/**
 * Параметры модели из пресета. В чате пока только показываются: правка
 * параметров появится вместе с вкладкой «Промпт и модель».
 */
function ModelParameters({ config }: { config: AssistantConfig }) {
  const fieldId = useId();
  const parameters = [
    ["Температура", formatParameter(config.temperature)],
    ["Top-p", formatParameter(config.topP)],
    ["Top-k", config.topK ?? "—"],
    ["Макс. токенов", config.maxTokens ?? "авто"],
    ["Seed", config.seed ?? "—"],
  ] as const;

  return (
    <div className="grid grid-cols-3 gap-2">
      {parameters.map(([label, value], index) => (
        <div key={label} className="flex flex-col gap-[3px]">
          <label
            htmlFor={`${fieldId}-${index}`}
            className="text-meta text-muted-foreground"
          >
            {label}
          </label>
          <Input
            id={`${fieldId}-${index}`}
            readOnly
            value={value}
            className="text-meta px-[7px] py-[5px] font-mono"
          />
        </div>
      ))}
    </div>
  );
}

function ToolRow({
  name,
  description,
  checked,
  disabled = false,
  onToggle,
}: {
  name: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onToggle?: () => void;
}) {
  return (
    <li>
      <label
        className={cn(
          "flex items-center gap-2 px-0.5 py-1",
          disabled ? "cursor-default" : "cursor-pointer"
        )}
      >
        <Checkbox
          checked={checked}
          disabled={disabled}
          onCheckedChange={onToggle}
        />
        <span
          className={cn(
            "text-meta flex-1 font-mono",
            !checked && "text-subtle-foreground"
          )}
        >
          {name}
        </span>
        <span className="text-caption text-subtle-foreground">
          {description}
        </span>
      </label>
    </li>
  );
}
