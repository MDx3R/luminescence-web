"use client";

import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, ReactNode } from "react";

import { IconButton } from "@/components/ui/icon-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Switch } from "@/components/ui/switch";
import { Tile } from "@/components/ui/tile";
import { cn } from "@/shared/lib/utils";
import { Icon, type IconName } from "@/shared/ui/icon";
import { Tabs, TabsList, TabsTab } from "@/shared/ui/tabs";

const panelVariants = cva("box-border flex flex-col", {
  variants: {
    variant: {
      settings: "w-[var(--panel-w)] border-l border-line bg-surface",
      chat: "w-[var(--chat-panel-w)] overflow-hidden rounded-lg border border-line bg-bg",
    },
  },
  defaultVariants: { variant: "settings" },
});

type PanelProps = ComponentProps<"aside"> & VariantProps<typeof panelVariants>;

/** Боковая панель: настройки чата или встроенный чат по папке. */
function Panel({ variant, className, ref, ...props }: PanelProps) {
  return (
    <aside
      ref={ref}
      className={cn(panelVariants({ variant }), className)}
      {...props}
    />
  );
}

/** Единая шапка панели высотой 48px (`--header-h`). */
function PanelHead({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "box-border flex h-[var(--header-h)] flex-none items-center gap-[var(--space-2)] border-b border-line pr-[var(--space-2-5)] pl-[var(--space-4)]",
        className
      )}
      {...props}
    />
  );
}

/** Заголовок в шапке панели (14px semibold). */
function PanelTitle({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "min-w-0 flex-1 truncate text-ui-title text-ink",
        className
      )}
      {...props}
    />
  );
}

/** Прокручиваемое тело панели настроек. */
function PanelBody({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex min-h-0 flex-1 flex-col gap-[var(--space-4)] overflow-y-auto p-[var(--space-4)]",
        className
      )}
      {...props}
    />
  );
}

/** Лента сообщений встроенного чата панели. */
function PanelMessages({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex min-h-0 flex-1 flex-col gap-[var(--space-5)] overflow-y-auto px-[var(--space-4)] pt-[var(--space-4)] pb-[var(--space-2)]",
        className
      )}
      {...props}
    />
  );
}

/** Заголовок секции внутри тела панели. */
function PanelSectionTitle({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("text-ui-title text-ink", className)} {...props} />;
}

type PanelChatSwitchProps = Omit<ComponentProps<"button">, "title"> & {
  icon?: IconName;
  title?: string;
  placeholder?: boolean;
};

/** Переключатель активного чата в шапке чат-панели. */
function PanelChatSwitch({
  icon,
  title,
  placeholder = false,
  children,
  className,
  ...props
}: PanelChatSwitchProps) {
  return (
    <button
      type="button"
      className={cn(
        "-ml-[var(--space-1-5)] inline-flex h-[var(--control-sm)] min-w-0 flex-1 cursor-pointer items-center gap-[var(--space-1-5)] rounded-sm border-0 bg-transparent px-[var(--space-1-5)] text-left font-sans text-ui-title text-ink hover:bg-hover",
        className
      )}
      {...props}
    >
      {icon ? <Icon name={icon} size="md" className="shrink-0" /> : null}
      <span
        className={cn(
          "min-w-0 truncate",
          placeholder && "font-normal text-subtle"
        )}
      >
        {title ?? children}
      </span>
      <Icon name="chevron-down" size="sm" className="shrink-0" />
    </button>
  );
}

type PanelOrchestratorProps = {
  tile?: ReactNode;
  name: string;
  role?: string;
  expanded?: boolean;
  onClick?: () => void;
  className?: string;
};

/** Блок оркестратора в верхней части панели настроек чата. */
function PanelOrchestrator({
  tile,
  name,
  role = "Оркестратор",
  expanded = false,
  onClick,
  className,
}: PanelOrchestratorProps) {
  return (
    <div
      className={cn(
        "relative flex flex-none flex-col gap-[var(--space-3)] px-[var(--space-4)] py-[var(--space-3)]",
        className
      )}
    >
      <div className="flex items-center gap-[var(--space-3)]">
        {tile}
        <div className="flex min-w-0 flex-1 flex-col gap-[var(--space-0-5)]">
          <button
            type="button"
            aria-haspopup="listbox"
            aria-expanded={expanded}
            onClick={onClick}
            className="-ml-[var(--space-1-5)] inline-flex max-w-full cursor-pointer items-center gap-[var(--space-1)] self-start rounded-sm border-0 bg-transparent px-[var(--space-1-5)] py-[var(--space-0-5)] font-sans text-ui-title text-ink hover:bg-hover"
          >
            <span className="truncate">{name}</span>
            <Icon
              name="chevron-down"
              size="sm"
              className="flex-none text-subtle"
            />
          </button>
          <span className="truncate text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle">
            {role}
          </span>
        </div>
      </div>
    </div>
  );
}

type PanelKnowledgeSource = {
  isBase?: boolean;
  label: string;
  meta?: string;
  icon?: IconName;
};

type PanelKnowledgeProps = {
  title?: string;
  meta?: string;
  folderDocs?: boolean;
  sources?: readonly PanelKnowledgeSource[];
  className?: string;
};

/** Карточка подключённых баз знаний в панели настроек. */
function PanelKnowledge({
  title,
  meta,
  folderDocs = false,
  sources = [],
  className,
}: PanelKnowledgeProps) {
  const hasMainCard = folderDocs || sources.length > 0;

  return (
    <section className={cn("flex flex-col gap-[var(--space-2-5)]", className)}>
      {title || meta ? (
        <div className="flex items-center gap-[var(--space-2)]">
          {title ? (
            <span className="min-w-0 flex-1 text-[length:var(--text-base)] leading-[var(--leading-ui)] font-medium text-ink">
              {title}
            </span>
          ) : null}
          {meta ? (
            <span className="flex-none text-[length:var(--text-xs)] text-faint tabular-nums">
              {meta}
            </span>
          ) : null}
        </div>
      ) : null}

      {hasMainCard ? (
        <div className="overflow-hidden rounded-lg border border-line bg-surface">
          {folderDocs ? (
            <div className="box-border flex min-h-[var(--row-h)] items-center gap-[var(--space-2-5)] px-[var(--space-3)] py-[var(--space-2-5)]">
              <Tile
                size={24}
                color="var(--accent-ink)"
                tint="var(--accent-tint)"
                className="rounded-sm"
              >
                <Icon name="folder" size="md" />
              </Tile>
              <span className="min-w-0 flex-1 truncate text-ui text-ink">
                Документы папки
              </span>
              <span className="inline-flex flex-none items-center text-[length:var(--text-xs)] text-ink">
                <Icon name="lock" size="sm" />
              </span>
            </div>
          ) : null}

          {sources.map((source) => (
            <div
              key={source.label}
              className="box-border flex min-h-[var(--row-h)] items-center gap-[var(--space-2-5)] border-t border-fill px-[var(--space-3)] py-[var(--space-2-5)] first:border-t-0"
            >
              <Tile
                size={24}
                color={source.isBase ? "var(--cite)" : "var(--tag)"}
                tint={source.isBase ? "var(--cite-tint)" : "var(--tag-tint)"}
                className="rounded-sm"
              >
                <Icon
                  name={source.icon ?? (source.isBase ? "database" : "tag")}
                  size="md"
                />
              </Tile>
              <span
                className={cn(
                  "min-w-0 flex-1 truncate text-ui",
                  source.isBase ? "text-cite" : "text-tag"
                )}
              >
                {source.label}
              </span>
              {source.meta ? (
                <span className="flex-none text-[length:var(--text-xs)] text-faint tabular-nums">
                  {source.meta}
                </span>
              ) : null}
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}

/** Общая рамка и шапка правой боковой панели (совместимость с legacy-вызовами). */
function PanelShell({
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
    <Panel aria-label={title} className={className}>
      <PanelHead>
        <PanelTitle>{title}</PanelTitle>
        <IconButton
          size="sm"
          label="Скрыть панель"
          onClick={onClose}
          className="size-[var(--seg-h)]"
        >
          <Icon name="close" size="md" />
        </IconButton>
      </PanelHead>
      {children}
    </Panel>
  );
}

type ChatSettingsPanelProps = {
  title?: string;
  orchestratorName: string;
  orchestratorIcon?: IconName;
  roleLabel?: string;
  activeTab?: "model" | "knowledge";
  onTabChange?: (tab: "model" | "knowledge") => void;
  autoModel: boolean;
  onAutoModelChange?: (checked: boolean) => void;
  reasoningDepth: "auto" | "low" | "medium" | "high";
  onReasoningDepthChange?: (value: "auto" | "low" | "medium" | "high") => void;
  contextStrategy: "summarize" | "window";
  onContextStrategyChange?: (value: "summarize" | "window") => void;
  knowledgeTitle?: string;
  folderDocs?: boolean;
  knowledgeSources?: readonly PanelKnowledgeSource[];
  onClose?: () => void;
  onSwitchOrchestrator?: () => void;
  children?: ReactNode;
  className?: string;
};

/** Боковая панель настроек чата и модели. */
function ChatSettingsPanel({
  title = "Настройки чата",
  orchestratorName,
  orchestratorIcon = "graduation-cap",
  roleLabel = "Оркестратор этого чата",
  activeTab = "model",
  onTabChange,
  autoModel,
  onAutoModelChange,
  reasoningDepth,
  onReasoningDepthChange,
  contextStrategy,
  onContextStrategyChange,
  knowledgeTitle,
  folderDocs = false,
  knowledgeSources,
  onClose,
  onSwitchOrchestrator,
  children,
  className,
}: ChatSettingsPanelProps) {
  return (
    <PanelShell title={title} onClose={onClose} className={className}>
      <PanelOrchestrator
        tile={
          <Tile size={36} color="var(--accent-ink)" tint="var(--accent-tint)">
            <Icon name={orchestratorIcon} size="lg" />
          </Tile>
        }
        name={orchestratorName}
        role={roleLabel}
        onClick={onSwitchOrchestrator}
      />

      <Tabs
        value={activeTab}
        onValueChange={(next) => {
          if (next === "model" || next === "knowledge") {
            onTabChange?.(next);
          }
        }}
      >
        <TabsList aria-label="Раздел настроек" className="px-[var(--space-4)]">
          <TabsTab value="model">Модель</TabsTab>
          <TabsTab value="knowledge">Знания</TabsTab>
        </TabsList>
      </Tabs>

      <PanelBody>
        <PanelSectionTitle>Модель в этом чате</PanelSectionTitle>

        <div className="flex w-full max-w-[var(--column-w)] flex-col gap-[var(--space-4)]">
          <div className="flex items-center gap-[var(--space-3)] rounded-lg border border-auto-border bg-auto-surface p-[var(--space-3)]">
            <Tile
              size={24}
              color="var(--accent-ink)"
              tint="var(--accent-tint)"
              className="rounded-sm"
            >
              <Icon name="quick-actions" size="md" />
            </Tile>
            <span className="flex min-w-0 flex-1 flex-col gap-[var(--space-0-5)]">
              <span className="truncate text-ui-row font-medium text-accent-ink">
                Auto
              </span>
              <span className="truncate text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle">
                Модель подбирается под каждый запрос
              </span>
            </span>
            <Switch
              checked={autoModel}
              onCheckedChange={onAutoModelChange}
              aria-label="Auto выбор модели"
            />
          </div>

          <div className="grid grid-cols-1 gap-[var(--space-4)]">
            <div className="flex flex-col gap-[var(--space-1-5)]">
              <span className="text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-muted">
                Глубина рассуждений
              </span>
              <SegmentedControl
                label="Глубина рассуждений"
                value={reasoningDepth}
                onValueChange={(value) => onReasoningDepthChange?.(value)}
                options={[
                  { value: "auto", label: "Гибкая" },
                  { value: "low", label: "Низкая", disabled: autoModel },
                  { value: "medium", label: "Средняя", disabled: autoModel },
                  { value: "high", label: "Высокая", disabled: autoModel },
                ]}
              />
            </div>

            <div className="flex flex-col gap-[var(--space-1-5)]">
              <span className="text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-muted">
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
          </div>

          <button
            type="button"
            aria-expanded="false"
            className="inline-flex h-[calc(var(--tile-24)+var(--space-1))] cursor-pointer items-center gap-[var(--space-1-5)] self-start rounded-sm border-0 bg-transparent px-[var(--space-1-5)] font-sans text-ui-row text-muted hover:bg-hover hover:text-ink"
          >
            <Icon name="chevron-right" size="sm" />
            Параметры генерации
          </button>
          {children}
        </div>

        {knowledgeTitle || folderDocs || knowledgeSources?.length ? (
          <PanelKnowledge
            title={knowledgeTitle}
            folderDocs={folderDocs}
            sources={knowledgeSources}
          />
        ) : null}
      </PanelBody>
    </PanelShell>
  );
}

export {
  ChatSettingsPanel,
  Panel,
  PanelBody,
  PanelChatSwitch,
  PanelHead,
  PanelKnowledge,
  PanelMessages,
  PanelOrchestrator,
  PanelSectionTitle,
  PanelShell,
  PanelTitle,
  panelVariants,
  type ChatSettingsPanelProps,
  type PanelChatSwitchProps,
  type PanelKnowledgeProps,
  type PanelKnowledgeSource,
  type PanelOrchestratorProps,
  type PanelProps,
};
