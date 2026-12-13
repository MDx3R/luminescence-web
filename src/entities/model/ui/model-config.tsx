"use client";

import type { ReactNode } from "react";

import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { Field } from "@/shared/ui/field";
import { Icon } from "@/shared/ui/icon";
import { SegmentedControl } from "@/shared/ui/segmented-control";
import { Switch } from "@/shared/ui/switch";
import { TextInput } from "@/shared/ui/text-input";
import { Tile } from "@/shared/ui/tile";

export type ModelConfigOption = {
  value: string;
  label: string;
  disabled?: boolean;
};

export type ModelConfigSelectedModel = {
  tile?: ReactNode;
  name: string;
  sub?: string;
  expanded?: boolean;
  onSelect?: () => void;
};

export type ModelConfigParam = {
  label: string;
  value: string;
  min?: number;
  max?: number;
  step?: number;
  onChange?: (value: string) => void;
};

export type ModelConfigProps = {
  /** Узкий одноколоночный режим (правая боковая панель чата). */
  panel?: boolean;
  auto?: boolean;
  autoDesc?: string;
  onToggleAuto?: (checked: boolean) => void;
  model?: ModelConfigSelectedModel;
  depthOptions?: readonly ModelConfigOption[];
  depthValue?: string;
  onDepthChange?: (value: string) => void;
  historyOptions?: readonly ModelConfigOption[];
  historyValue?: string;
  onHistoryChange?: (value: string) => void;
  paramsOpen?: boolean;
  onToggleParams?: () => void;
  params?: readonly ModelConfigParam[];
  paramsDirty?: boolean;
  onResetParams?: () => void;
  className?: string;
};

/** Секция настройки модели: Auto / выбор вручную, глубина рассуждений, длинная история и параметры генерации. */
export function ModelConfig({
  panel = false,
  auto = false,
  autoDesc,
  onToggleAuto,
  model,
  depthOptions,
  depthValue,
  onDepthChange,
  historyOptions,
  historyValue,
  onHistoryChange,
  paramsOpen = false,
  onToggleParams,
  params,
  paramsDirty = false,
  onResetParams,
  className,
}: ModelConfigProps) {
  return (
    <div
      className={cn(
        "flex w-full max-w-[var(--column-w)] flex-col",
        panel ? "gap-[var(--space-4)]" : "gap-[var(--space-3)]",
        className
      )}
    >
      {auto || !model ? (
        <div className="flex items-center gap-[var(--space-3)] rounded-lg border border-auto-border bg-auto-surface p-[var(--space-3)]">
          <Tile size="md" tone="accent" icon="quick-actions" />
          <span className="flex min-w-0 flex-1 flex-col gap-[var(--space-0-5)]">
            <span className="text-[length:var(--text-sm)] leading-[var(--leading-ui)] font-medium text-accent-ink">
              Auto
            </span>
            {autoDesc ? (
              <span className="truncate text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle">
                {autoDesc}
              </span>
            ) : null}
          </span>
          <Switch
            checked={auto}
            aria-label="Auto выбор модели"
            onCheckedChange={onToggleAuto}
          />
        </div>
      ) : (
        <div className="box-border flex w-full items-center gap-[var(--space-3)] rounded-lg border border-line bg-surface p-[var(--space-3)]">
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={model.expanded}
            onClick={model.onSelect}
            className="flex min-w-0 flex-1 cursor-pointer items-center gap-[var(--space-3)] border-0 bg-transparent p-0 text-left font-[inherit] text-inherit"
          >
            {model.tile}
            <span className="flex min-w-0 flex-1 flex-col gap-[var(--space-0-5)]">
              <span className="inline-flex items-center gap-[var(--space-1-5)] text-[length:var(--text-sm)] leading-[var(--leading-ui)] font-medium text-ink">
                {model.name}
                <Icon name="chevron-down" size="sm" aria-hidden />
              </span>
              {model.sub ? (
                <span className="truncate text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle">
                  {model.sub}
                </span>
              ) : null}
            </span>
          </button>
          <Switch
            checked={false}
            aria-label="Auto выбор модели"
            onCheckedChange={onToggleAuto}
          />
        </div>
      )}

      {depthOptions || historyOptions ? (
        <div
          className={cn(
            "grid gap-[var(--space-4)]",
            panel ? "grid-cols-1" : "grid-cols-2"
          )}
        >
          {depthOptions ? (
            <div className="flex flex-col gap-[var(--space-1-5)]">
              <span className="text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-muted">
                Глубина рассуждений
              </span>
              <SegmentedControl
                label="Глубина рассуждений"
                options={depthOptions}
                value={depthValue}
                onValueChange={(value) => onDepthChange?.(value)}
              />
            </div>
          ) : null}
          {historyOptions ? (
            <div className="flex flex-col gap-[var(--space-1-5)]">
              <span className="text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-muted">
                Длинная история
              </span>
              <SegmentedControl
                label="Длинная история"
                options={historyOptions}
                value={historyValue}
                onValueChange={(value) => onHistoryChange?.(value)}
              />
            </div>
          ) : null}
        </div>
      ) : null}

      {params ? (
        <>
          <button
            type="button"
            aria-expanded={paramsOpen}
            onClick={onToggleParams}
            className="inline-flex h-[calc(var(--tile-24)+var(--space-1))] cursor-pointer items-center gap-[var(--space-1-5)] self-start rounded-sm border-0 bg-transparent px-[var(--space-1-5)] font-[inherit] text-[length:var(--text-sm)] leading-[var(--leading-ui)] text-muted hover:bg-hover hover:text-ink"
          >
            <Icon
              name="chevron-right"
              size="sm"
              className={cn(paramsOpen && "rotate-90")}
              aria-hidden
            />
            Параметры генерации
          </button>
          {paramsOpen ? (
            <div
              className={cn(
                "grid gap-[var(--space-3)]",
                panel ? "grid-cols-1" : "grid-cols-3"
              )}
            >
              {params.map((param) => (
                <Field key={param.label} label={param.label}>
                  <TextInput
                    type="number"
                    value={param.value}
                    min={param.min}
                    max={param.max}
                    step={param.step}
                    onChange={(event) => param.onChange?.(event.target.value)}
                    className="tabular-nums"
                  />
                </Field>
              ))}
              {paramsDirty && onResetParams ? (
                <div className="col-span-full flex justify-end">
                  <Button variant="ghost" size="sm" onClick={onResetParams}>
                    Сбросить по умолчанию
                  </Button>
                </div>
              ) : null}
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
