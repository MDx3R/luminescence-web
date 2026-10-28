"use client";

import { Eye, Lock, Plus, X } from "lucide-react";
import { type ReactNode, useId } from "react";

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
      <div className="flex flex-col gap-[5px]">
        <div className="flex items-center justify-between">
          <label
            htmlFor={`${fieldId}-prompt`}
            className="text-label text-muted-foreground"
          >
            Системный промпт
          </label>
          <IconButton
            size="action"
            label="Предпросмотр итогового промпта"
            tooltipAlign="end"
          >
            <Eye />
          </IconButton>
        </div>
        {preset.promptHidden ? (
          <p className="flex items-start gap-2 rounded-md border border-dashed border-input bg-background px-3 py-2.5 text-label leading-normal text-muted-foreground">
            <Lock
              aria-hidden
              className="mt-0.5 size-3.5 shrink-0 stroke-[1.8]"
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
            className="min-h-[120px] resize-y bg-background px-3 py-2.5 font-mono text-meta leading-[1.7]"
          />
        )}
      </div>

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
        <h3 className="font-mono text-caption font-normal text-subtle-foreground">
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
                className="px-2 py-1.5 font-mono text-meta"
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
  const { tools } = preset.config;
  const available = TOOL_IDS.filter((tool) => !tools.includes(tool));

  return (
    <>
      <section
        aria-label="Базовые инструменты пресета"
        className="flex flex-col"
      >
        <div className="flex items-center justify-between pb-1">
          <h3 className="text-label font-normal text-muted-foreground">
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
              <Plus />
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
                  <span className="font-mono text-meta">{tool}</span>
                  <span className="text-caption text-subtle-foreground">
                    {ASSISTANT_TOOLS[tool]}
                  </span>
                </MenuItem>
              ))}
            </MenuContent>
          </Menu>
        </div>
        {tools.length === 0 ? (
          <p className="py-2 text-label text-subtle-foreground">
            Только встроенные: подключите инструменты кнопкой «+»
          </p>
        ) : (
          <ul className="flex flex-col">
            {tools.map((tool) => (
              <li
                key={tool}
                className="flex items-center gap-2.5 border-b border-separator py-2"
              >
                <span
                  aria-hidden
                  className="size-[7px] shrink-0 rounded-full bg-success"
                />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-mono text-meta">{tool}</span>
                  <span className="truncate text-meta text-subtle-foreground">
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
                  <X />
                </IconButton>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section
        aria-label="Встроенные инструменты"
        className="flex flex-col gap-1.5"
      >
        <h3 className="text-label font-normal text-muted-foreground">
          Встроенные, всегда доступны
        </h3>
        <ul className="font-mono text-meta leading-[1.8] text-subtle-foreground">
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
    <section className="flex flex-col gap-4 border-t border-separator pt-3.5">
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
      <label
        htmlFor={id}
        className="flex justify-between text-label text-muted-foreground"
      >
        {label}
        <span className="font-mono text-foreground">
          {formatParameter(value)}
        </span>
      </label>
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
