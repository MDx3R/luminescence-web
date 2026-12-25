"use client";

import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/shared/lib/utils";
import { Icon, type IconName } from "@/shared/ui/icon";
import { IconButton } from "@/shared/ui/icon-button";
import { SegmentedControl } from "@/shared/ui/segmented-control";
import { Switch } from "@/shared/ui/switch";
import { Tabs, TabsList, TabsTab } from "@/shared/ui/tabs";
import { Tile } from "@/shared/ui/tile";

const panelVariants = cva("relative box-border flex flex-col", {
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
          "min-w-0 flex-1 truncate text-left",
          placeholder && "font-normal text-subtle"
        )}
      >
        {title ?? children}
      </span>
      <Icon name="chevron-down" size="12" className="shrink-0" />
    </button>
  );
}

type PanelAvatarsButtonProps = ComponentProps<"button">;

/** Кнопка со стопкой аватаров участников в шапке чат-панели. */
function PanelAvatarsButton({
  className,
  children,
  ...props
}: PanelAvatarsButtonProps) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex flex-none cursor-pointer items-center rounded-sm border-0 bg-transparent p-[var(--space-1)] hover:bg-hover",
        className
      )}
      {...props}
    >
      <span className="inline-flex flex-none items-center [&>*+*]:-ml-[var(--space-1)] [&>*+*]:shadow-[0_0_0_var(--focus-ring)_var(--bg)]">
        {children}
      </span>
    </button>
  );
}

/** Компактное сообщение пользователя во встроенном чате панели. */
function PanelMessageUser({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "m-0 box-border w-fit max-w-[calc(var(--chat-panel-w)*0.85)] self-end rounded-xl bg-fill px-[var(--space-4)] py-[var(--space-3)] text-ui text-ink",
        className
      )}
      {...props}
    />
  );
}

type PanelMessageAssistantProps = {
  tile?: ReactNode;
  name: string;
  meta?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
};

/** Компактное сообщение ассистента во встроенном чате панели. */
function PanelMessageAssistant({
  tile,
  name,
  meta,
  actions,
  children,
  className,
}: PanelMessageAssistantProps) {
  return (
    <div
      className={cn(
        "flex w-[var(--chat-panel-w)] max-w-full min-w-0 flex-col gap-[var(--space-2-5)]",
        className
      )}
    >
      <div className="flex items-center gap-[var(--space-2)] text-ui-row text-subtle">
        {tile}
        <strong className="font-semibold text-ink">{name}</strong>
        {meta ? <span className="text-faint">{meta}</span> : null}
      </div>
      <div className="flex min-w-0 flex-col gap-[var(--space-3)] text-ui">
        {children}
      </div>
      {actions ? (
        <div className="-ml-[var(--space-1-5)] flex items-center gap-[var(--space-0-5)]">
          {actions}
        </div>
      ) : null}
    </div>
  );
}

/** Встроенный бейдж ссылки на источник в тексте ответа. */
function PanelCiteBadge({ className, ...props }: ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={cn(
        "mx-[var(--space-0-5)] inline-flex h-[var(--status)] cursor-pointer items-center justify-center gap-[var(--space-0-5)] rounded-sm border-0 bg-cite-tint px-[var(--space-1-5)] align-[calc(var(--space-0-5)/2)] font-mono text-[length:var(--text-2xs)] leading-none font-medium text-cite before:content-['['] after:content-[']']",
        className
      )}
      {...props}
    />
  );
}

type PanelLeadChipProps = ComponentProps<"button"> & {
  tile?: ReactNode;
  label: string;
};

/** Компактный чип выбора ведущего агента в строке композера панели. */
function PanelLeadChip({
  tile,
  label,
  className,
  ...props
}: PanelLeadChipProps) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex h-[var(--control-sm)] max-w-[calc(var(--space-12)*3)] min-w-0 flex-initial cursor-pointer items-center gap-[var(--space-1-5)] overflow-hidden rounded-sm border-0 bg-transparent px-[var(--space-2)] font-sans text-[length:var(--text-xs)] leading-[var(--leading-snug)] font-normal whitespace-nowrap text-ink hover:bg-hover",
        className
      )}
      {...props}
    >
      {tile}
      <span className="truncate">{label}</span>
      <Icon name="chevron-down" size="12" className="flex-none" />
    </button>
  );
}

type PanelComposerProps = {
  rows?: number;
  placeholder?: string;
  inputAriaLabel?: string;
  leftActions?: ReactNode;
  rightActions?: ReactNode;
  onSend?: () => void;
  sendDisabled?: boolean;
  sendLabel?: string;
  className?: string;
};

/** Компактный композер встроенного чата панели. */
function PanelComposer({
  rows = 2,
  placeholder,
  inputAriaLabel,
  leftActions,
  rightActions,
  onSend,
  sendDisabled = false,
  sendLabel = "Отправить",
  className,
}: PanelComposerProps) {
  return (
    <div
      className={cn(
        "mx-[var(--space-3)] mt-[var(--space-2-5)] mb-[var(--space-3)] box-border w-auto max-w-full rounded-xl border border-line-control bg-surface shadow-hairline",
        className
      )}
    >
      <div className="block min-w-0 px-[var(--space-4)] pt-[var(--space-3)] pb-[var(--space-1)]">
        <textarea
          rows={rows}
          placeholder={placeholder}
          aria-label={inputAriaLabel ?? placeholder}
          className="w-full resize-none border-0 bg-transparent p-0 font-sans text-body-sm text-ink outline-none placeholder:text-faint"
        />
      </div>
      <div className="box-content flex min-h-[calc(var(--control-sm)+var(--space-3))] flex-nowrap items-center gap-[var(--space-1)] px-[var(--space-2)] pt-[var(--space-1)] pb-[var(--space-2)]">
        {leftActions}
        <div className="ml-auto inline-flex min-w-0 items-center gap-[var(--space-1)]">
          {rightActions}
          {onSend ? (
            <button
              type="button"
              disabled={sendDisabled}
              aria-label={sendLabel}
              onClick={onSend}
              className="mx-[var(--space-1)] inline-flex size-[var(--control-sm)] flex-none cursor-pointer items-center justify-center rounded-pill border-0 bg-ink p-0 text-on-ink hover:not-disabled:bg-ink-body disabled:cursor-default disabled:bg-line-check"
            >
              <Icon name="send" size="sm" />
            </button>
          ) : null}
        </div>
      </div>
    </div>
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
  ext?: string;
  tone?:
    | "accent"
    | "cite"
    | "tag"
    | "pdf"
    | "doc"
    | "csv"
    | "xls"
    | "info"
    | "wait"
    | "folder";
  label: string;
  meta?: string;
  icon?: IconName;
  onRemove?: () => void;
};

type PanelKnowledgeProps = {
  title?: string;
  meta?: string;
  folderDocs?: boolean;
  allLibToggle?: {
    checked: boolean;
    onChange: (checked: boolean) => void;
    label?: string;
    sub?: string;
  };
  sources?: readonly PanelKnowledgeSource[];
  emptyText?: string;
  onAdd?: () => void;
  addLabel?: string;
  className?: string;
};

/** Карточка подключённых баз знаний и источников в панели настроек или на странице агента. */
function PanelKnowledge({
  title,
  meta,
  folderDocs = false,
  allLibToggle,
  sources = [],
  emptyText,
  onAdd,
  addLabel = "Добавить источник",
  className,
}: PanelKnowledgeProps) {
  const hasMainCard =
    Boolean(allLibToggle) ||
    folderDocs ||
    sources.length > 0 ||
    Boolean(emptyText) ||
    Boolean(onAdd);

  return (
    <section className={cn("flex flex-col gap-[var(--space-2-5)]", className)}>
      {title || meta ? (
        <div className="flex items-center gap-[var(--space-2)]">
          {title ? (
            <span className="min-w-0 flex-1 text-[length:var(--text-sm)] leading-[var(--leading-snug)] font-semibold text-ink">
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
          {allLibToggle ? (
            <div className="box-border flex min-h-[var(--row-h)] items-center gap-[var(--space-2-5)] px-[var(--space-3)] py-[var(--space-2-5)]">
              <Switch
                checked={allLibToggle.checked}
                onCheckedChange={allLibToggle.onChange}
                label={
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="text-ui-row text-ink">
                      {allLibToggle.label ?? "Вся библиотека"}
                    </span>
                    {allLibToggle.sub ? (
                      <span className="text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle">
                        {allLibToggle.sub}
                      </span>
                    ) : null}
                  </span>
                }
              />
            </div>
          ) : null}

          {folderDocs ? (
            <div className="box-border flex min-h-[var(--row-h)] items-center gap-[var(--space-2-5)] border-t border-line px-[var(--space-3)] py-[var(--space-2-5)] first:border-t-0">
              <Tile size="md" tone="accent" icon="folder" />
              <span className="min-w-0 flex-1 truncate text-ui-row text-ink">
                Документы папки
              </span>
              <span
                title="Документы своей папки знает всегда"
                className="inline-flex size-[var(--tile-24)] flex-none items-center justify-center text-[length:var(--text-xs)] text-muted"
              >
                <Icon name="lock" size="sm" />
              </span>
            </div>
          ) : null}

          {sources.map((source) => (
            <div
              key={source.label}
              className="group/krow box-border flex min-h-[var(--row-h)] items-center gap-[var(--space-2-5)] border-t border-line px-[var(--space-3)] py-[var(--space-2-5)] first:border-t-0"
            >
              {source.ext ? (
                <Tile size="md" ext tone={source.tone ?? "pdf"}>
                  {source.ext}
                </Tile>
              ) : (
                <Tile
                  size="md"
                  tone={source.tone ?? (source.isBase ? "cite" : "folder")}
                  icon={
                    source.icon ?? (source.isBase ? "database" : "document")
                  }
                />
              )}
              <span className="min-w-0 flex-1 truncate text-ui-row text-ink">
                {source.label}
              </span>
              {source.meta ? (
                <span
                  className={cn(
                    "flex-none text-[length:var(--text-xs)] text-faint tabular-nums",
                    source.onRemove &&
                      "group-focus-within/krow:hidden group-hover/krow:hidden"
                  )}
                >
                  {source.meta}
                </span>
              ) : null}
              {source.onRemove ? (
                <IconButton
                  size="sm"
                  label={`Убрать ${source.label}`}
                  tooltip="Убрать"
                  onClick={source.onRemove}
                  className="hidden size-[var(--tile-24)] flex-none group-focus-within/krow:inline-flex group-hover/krow:inline-flex hover:bg-transparent active:bg-transparent"
                >
                  <Icon name="close" size="sm" aria-hidden />
                </IconButton>
              ) : null}
            </div>
          ))}

          {!folderDocs && sources.length === 0 && emptyText ? (
            <div className="border-t border-line px-[var(--space-3)] py-[var(--space-3)] text-[length:var(--text-xs)] leading-[var(--leading-normal)] text-subtle first:border-t-0">
              {emptyText}
            </div>
          ) : null}

          {onAdd ? (
            <button
              type="button"
              onClick={onAdd}
              className="box-border flex min-h-[var(--row-h)] w-full cursor-pointer items-center gap-[var(--space-2-5)] border-0 border-t border-line bg-transparent px-[var(--space-3)] py-[var(--space-2-5)] text-left font-sans text-[length:var(--text-sm)] leading-[var(--leading-snug)] font-medium text-muted first:border-t-0 hover:bg-hover hover:text-ink"
            >
              <Icon name="plus" size="md" aria-hidden />
              <span>{addLabel}</span>
            </button>
          ) : null}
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
        <IconButton size="sm" label="Скрыть панель" onClick={onClose}>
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
        tile={<Tile size="lg" tone="accent" icon={orchestratorIcon} />}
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
            <Tile size="md" tone="accent" icon="quick-actions" />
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
  PanelAvatarsButton,
  PanelBody,
  PanelChatSwitch,
  PanelCiteBadge,
  PanelComposer,
  PanelHead,
  PanelKnowledge,
  PanelLeadChip,
  PanelMessageAssistant,
  PanelMessages,
  PanelMessageUser,
  PanelOrchestrator,
  PanelSectionTitle,
  PanelShell,
  PanelTitle,
  panelVariants,
  type ChatSettingsPanelProps,
  type PanelAvatarsButtonProps,
  type PanelChatSwitchProps,
  type PanelComposerProps,
  type PanelKnowledgeProps,
  type PanelKnowledgeSource,
  type PanelLeadChipProps,
  type PanelMessageAssistantProps,
  type PanelOrchestratorProps,
  type PanelProps,
};
