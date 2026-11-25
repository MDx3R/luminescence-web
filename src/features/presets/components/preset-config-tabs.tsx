"use client";

import { type ReactNode, useId } from "react";

import { Icon } from "@/components/icon";
import { Field } from "@/components/ui/field";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu";
import { NativeSelect } from "@/components/ui/native-select";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import {
  getModelOption,
  isModelChoice,
  MODEL_OPTIONS,
} from "@/features/models/catalog";
import {
  usePresetConfigUpdate,
  usePresetUpdate,
} from "@/features/presets/hooks";
import {
  type AssistantConfig,
  CONTEXT_LABEL,
  type ContextStrategy,
  parseOptionalCount,
  type Preset,
  REASONING_LABEL,
  type ReasoningDepth,
} from "@/features/presets/model";
import {
  ASSISTANT_TOOLS,
  BUILTIN_TOOLS,
  isAssistantTool,
} from "@/features/presets/tools";
import { formatParameter } from "@/lib/format";

const REASONING_OPTIONS = (["low", "medium", "high"] as const).map((value) => ({
  value,
  label: REASONING_LABEL[value],
})) satisfies { value: ReasoningDepth; label: string }[];

const CONTEXT_OPTIONS = (["summarize", "sliding-window"] as const).map(
  (value) => ({ value, label: CONTEXT_LABEL[value] })
) satisfies { value: ContextStrategy; label: string }[];

const TOOL_IDS = Object.keys(ASSISTANT_TOOLS).filter(isAssistantTool);

/** Целые параметры: пустое поле — без ограничения. */
const COUNT_FIELDS = [
  { key: "maxTokens", label: "Макс. токенов", placeholder: "авто" },
  { key: "topK", label: "Top-k", placeholder: "—" },
  { key: "seed", label: "Seed", placeholder: "пусто" },
] as const satisfies readonly {
  key: keyof AssistantConfig;
  label: string;
  placeholder: string;
}[];

/** Системный промпт, модель по умолчанию и параметры генерации. */
export function PromptAndModelTab({ preset }: { preset: Preset }) {
  const update = usePresetUpdate(preset.id);
  const updateConfig = usePresetConfigUpdate(preset.id);
  const { config } = preset;
  const fieldId = useId();

  return (
    <>
      <Field
        label="Системный промпт"
        htmlFor={preset.promptHidden ? undefined : `${fieldId}-prompt`}
      >
        {preset.promptHidden ? (
          <p className="border-input bg-background text-label text-muted-foreground flex items-start gap-2 rounded-md border border-dashed px-3 py-2.5 leading-normal">
            <Icon
              name="lock"
              size="md"
              className="mt-0.5 shrink-0"
              aria-hidden
            />
            Автор скрыл промпт: копия работает так же, но промпт не виден и не
            правится
          </p>
        ) : (
          <Textarea
            id={`${fieldId}-prompt`}
            rows={6}
            value={config.systemPrompt}
            placeholder="Опишите задачу ассистента, тон ответов и правила работы с источниками"
            onChange={(event) =>
              updateConfig({ systemPrompt: event.target.value })
            }
            className="bg-background text-meta min-h-[120px] resize-y px-3 py-2.5 font-mono leading-[1.7]"
          />
        )}
      </Field>

      <Section>
        <Field label="Модель по умолчанию" htmlFor={`${fieldId}-model`}>
          <NativeSelect
            id={`${fieldId}-model`}
            value={preset.model}
            onChange={(event) => {
              const { value } = event.target;
              if (isModelChoice(value)) update({ model: value });
            }}
          >
            {MODEL_OPTIONS.map((option) => (
              <option key={option.id} value={option.id}>
                {option.name}
              </option>
            ))}
          </NativeSelect>
          <span className="text-meta text-subtle-foreground">
            {getModelOption(preset.model).description}
          </span>
        </Field>
      </Section>

      <Section>
        <h3 className="text-caption text-subtle-foreground font-mono font-normal">
          расширенные
        </h3>
        <SliderField
          label="Температура"
          value={config.temperature}
          max={2}
          step={0.1}
          onChange={(temperature) => updateConfig({ temperature })}
        />
        <SliderField
          label="Top-p"
          value={config.topP}
          max={1}
          step={0.05}
          onChange={(topP) => updateConfig({ topP })}
        />
        <div className="grid grid-cols-3 gap-2.5">
          {COUNT_FIELDS.map((field) => (
            <Field
              key={field.key}
              label={field.label}
              htmlFor={`${fieldId}-${field.key}`}
              size="compact"
            >
              <Input
                id={`${fieldId}-${field.key}`}
                inputMode="numeric"
                value={config[field.key] ?? ""}
                placeholder={field.placeholder}
                onChange={(event) => {
                  const value = parseOptionalCount(event.target.value);
                  if (value !== undefined) updateConfig({ [field.key]: value });
                }}
                className="text-meta px-2 py-1.5 font-mono"
              />
            </Field>
          ))}
        </div>
        <Field label="Глубина рассуждений">
          <SegmentedControl
            label="Глубина рассуждений"
            options={REASONING_OPTIONS}
            value={config.reasoning}
            onValueChange={(reasoning) => updateConfig({ reasoning })}
          />
        </Field>
        <Field label="Стратегия контекста">
          <SegmentedControl
            label="Стратегия контекста"
            options={CONTEXT_OPTIONS}
            value={config.context}
            onValueChange={(context) => updateConfig({ context })}
          />
        </Field>
      </Section>
    </>
  );
}

/** Инструменты, с которыми начинается ассистент, и встроенные. */
export function ToolsTab({ preset }: { preset: Preset }) {
  const updateConfig = usePresetConfigUpdate(preset.id);
  const fieldId = useId();
  const { tools } = preset.config;
  const available = TOOL_IDS.filter((tool) => !tools.includes(tool));

  return (
    <>
      <section aria-labelledby={`${fieldId}-tools`} className="flex flex-col">
        <div className="flex items-center justify-between pb-1">
          <h3
            id={`${fieldId}-tools`}
            className="text-label text-muted-foreground font-normal"
          >
            Базовые инструменты пресета
          </h3>
          <Menu>
            <IconButton
              size="action"
              label="Подключить инструмент"
              tooltipAlign="end"
              disabled={available.length === 0}
              render={<MenuTrigger />}
            >
              <Icon name="plus" size="md" />
            </IconButton>
            <MenuContent
              aria-label="Инструменты"
              align="end"
              sideOffset={4}
              className="w-60 p-1"
            >
              {available.map((tool) => (
                <MenuItem
                  key={tool}
                  onClick={() => updateConfig({ tools: [...tools, tool] })}
                  className="flex-col items-start gap-0"
                >
                  <span className="text-meta font-mono">{tool}</span>
                  <span className="text-caption text-subtle-foreground">
                    {ASSISTANT_TOOLS[tool]}
                  </span>
                </MenuItem>
              ))}
            </MenuContent>
          </Menu>
        </div>
        {tools.length === 0 ? (
          <p className="text-label text-subtle-foreground py-2">
            Только встроенные: подключите инструменты кнопкой «+»
          </p>
        ) : (
          <ul className="flex flex-col">
            {tools.map((tool) => (
              <li
                key={tool}
                className="border-separator flex items-center gap-2.5 border-b py-2"
              >
                <span
                  aria-hidden
                  className="size-[7px] shrink-0 rounded-full bg-success"
                />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-meta truncate font-mono">{tool}</span>
                  <span className="text-meta text-subtle-foreground truncate">
                    {ASSISTANT_TOOLS[tool]}
                  </span>
                </span>
                <IconButton
                  size="action"
                  label={`Убрать ${tool} из пресета`}
                  tooltipAlign="end"
                  onClick={() =>
                    updateConfig({
                      tools: tools.filter((candidate) => candidate !== tool),
                    })
                  }
                >
                  <Icon name="close" size="md" />
                </IconButton>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section
        aria-labelledby={`${fieldId}-builtin`}
        className="flex flex-col gap-1.5"
      >
        <h3
          id={`${fieldId}-builtin`}
          className="text-label text-muted-foreground font-normal"
        >
          Встроенные, всегда доступны
        </h3>
        <ul className="text-meta text-subtle-foreground font-mono leading-[1.8]">
          {BUILTIN_TOOLS.map((tool) => (
            <li key={tool}>{tool}</li>
          ))}
        </ul>
      </section>
    </>
  );
}

/** Блок вкладки, отделённый линией сверху. */
function Section({ children }: { children: ReactNode }) {
  return (
    <section className="border-separator flex flex-col gap-4 border-t pt-3.5">
      {children}
    </section>
  );
}

function SliderField({
  label,
  value,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      {/* Значение вне подписи: ползунок и так озвучивает его сам. */}
      <div className="text-label text-muted-foreground flex justify-between">
        <label htmlFor={id}>{label}</label>
        <span aria-hidden className="text-foreground font-mono">
          {formatParameter(value)}
        </span>
      </div>
      <Slider
        id={id}
        min={0}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  );
}
