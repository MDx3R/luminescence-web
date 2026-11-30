"use client";

import type { ReactNode } from "react";

import { Icon, type IconName } from "@/components/icon";
import { IconButton } from "@/components/ui/icon-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

type ChatSettingsPanelProps = {
  title?: string;
  orchestratorName: string;
  orchestratorIcon?: IconName;
  roleLabel?: string;
  autoModel: boolean;
  onAutoModelChange?: (checked: boolean) => void;
  reasoningDepth: "auto" | "low" | "medium" | "high";
  onReasoningDepthChange?: (value: "auto" | "low" | "medium" | "high") => void;
  contextStrategy: "summarize" | "window";
  onContextStrategyChange?: (value: "summarize" | "window") => void;
  onClose?: () => void;
  onSwitchOrchestrator?: () => void;
  children?: ReactNode;
  className?: string;
};

/** Общая рамка и шапка правой боковой панели. */
export function PanelShell({
  title = "Настройки чата",
  onClose,
  className,
  children,
}: {
  title?: string;
  onClose?: () => void;
  className?: string;
  children: ReactNode;
}) {
  return (
    <aside
      aria-label={title}
      className={cn(
        "flex h-full min-h-[560px] w-[var(--panel-w)] flex-col border-l border-line bg-surface",
        className
      )}
    >
      <div className="flex h-12 shrink-0 items-center gap-[var(--space-2)] pr-[var(--space-2)] pl-[var(--space-4)]">
        <span className="flex-1 text-ui-title text-ink">{title}</span>
        <IconButton
          label="Скрыть панель"
          onClick={onClose}
          className="[&_svg]:size-[var(--icon-md)]"
        >
          <Icon name="close" size="md" />
        </IconButton>
      </div>
      {children}
    </aside>
  );
}

/** Боковая панель настроек чата и модели. */
export function ChatSettingsPanel({
  title = "Настройки чата",
  orchestratorName,
  orchestratorIcon = "graduation-cap",
  roleLabel = "Оркестратор этого чата",
  autoModel,
  onAutoModelChange,
  reasoningDepth,
  onReasoningDepthChange,
  contextStrategy,
  onContextStrategyChange,
  onClose,
  onSwitchOrchestrator,
  children,
  className,
}: ChatSettingsPanelProps) {
  return (
    <PanelShell title={title} onClose={onClose} className={className}>

      <div className="flex items-center gap-[var(--space-2-5)] px-[var(--space-4)] pt-[var(--space-1)] pb-3.5">
        <span
          aria-hidden="true"
          className="inline-flex size-[var(--row-h)] shrink-0 items-center justify-center rounded-[9px] bg-check-via text-accent"
        >
          <Icon name={orchestratorIcon} size="lg" className="size-5" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-px">
          <button
            type="button"
            aria-haspopup="listbox"
            aria-label="Сменить оркестратора"
            onClick={onSwitchOrchestrator}
            className="-ml-[var(--space-1-5)] inline-flex max-w-full cursor-pointer items-center gap-[var(--space-1)] self-start rounded-sm border-0 bg-transparent px-[var(--space-1-5)] py-[2px] text-[14px] leading-[1.5] font-semibold text-ink hover:bg-hover"
          >
            <span className="truncate">{orchestratorName}</span>
            <Icon
              name="chevron-down"
              size="sm"
              className="shrink-0 text-subtle"
            />
          </button>
          <span className="truncate text-[12px] leading-[1.35] text-subtle">
            {roleLabel}
          </span>
        </span>
      </div>

      <div className="px-[var(--space-4)] pt-[var(--space-1)] text-ui-meta text-subtle">
        Модель в этом чате
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-[18px] p-[var(--space-4)]">
        <div className="flex items-center gap-[var(--space-3)] rounded-lg border border-auto-border bg-auto-surface p-[var(--space-3)]">
          <Icon
            name="quick-actions"
            size="lg"
            className="size-6 shrink-0 text-accent"
          />
          <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
            <span className="text-ui-row font-medium text-accent-ink">
              Auto
            </span>
            <span className="text-[12px] leading-[1.35] text-subtle">
              Модель подбирается под каждый запрос
            </span>
          </span>
          <Switch
            checked={autoModel}
            onCheckedChange={onAutoModelChange}
            aria-label="Auto"
            className="relative h-[18px] w-[30px] p-0!"
            thumbClassName="absolute top-0.5 left-0.5 size-3.5 [box-shadow:0_1px_2px_rgba(31,30,29,0.2)] transition-none group-data-checked:translate-x-0! group-data-checked:[transform:translateX(12px)]!"
          />
        </div>

        <div className="flex flex-col gap-[var(--space-1-5)]">
          <span className="text-[12px] leading-[1.35] text-muted">
            Глубина рассуждений
          </span>
          <SegmentedControl
            label="Глубина рассуждений"
            value={reasoningDepth}
            onValueChange={(value) => onReasoningDepthChange?.(value)}
            itemClassName="px-0 font-normal data-pressed:font-medium leading-[1.5] disabled:opacity-45"
            options={[
              { value: "auto", label: "Гибкая" },
              { value: "low", label: "Низкая", disabled: autoModel },
              { value: "medium", label: "Средняя", disabled: autoModel },
              { value: "high", label: "Высокая", disabled: autoModel },
            ]}
          />
        </div>

        <div className="flex flex-col gap-[var(--space-1-5)]">
          <span className="text-[12px] leading-[1.35] text-muted">
            Длинная история
          </span>
          <SegmentedControl
            label="Длинная история"
            value={contextStrategy}
            onValueChange={(value) => onContextStrategyChange?.(value)}
            options={[
              { value: "summarize", label: "Сжимать" },
              { value: "window", label: "Окно" },
            ]}
          />
        </div>

        <div className="flex flex-col gap-[var(--space-2-5)] border-t border-hover pt-3.5">
          <button
            type="button"
            aria-expanded="false"
            className="-ml-[var(--space-1-5)] inline-flex h-7 cursor-pointer items-center gap-[var(--space-1-5)] self-start rounded-sm border-0 bg-transparent px-[var(--space-1-5)] text-ui-row text-muted hover:bg-hover hover:text-ink"
          >
            <Icon name="chevron-right" size="sm" />
            <span>Параметры генерации</span>
          </button>
          {children}
        </div>
      </div>
    </PanelShell>
  );
}
