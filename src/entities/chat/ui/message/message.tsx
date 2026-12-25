"use client";

import type { CSSProperties, ReactElement, ReactNode } from "react";

import type { TraceStepTone } from "@/entities/chat/model/types";
import { Citation } from "@/entities/chat/ui/citation/citation";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { Chip } from "@/shared/ui/chip";
import { Icon, type IconName } from "@/shared/ui/icon";
import { IconButton } from "@/shared/ui/icon-button";
import { RingSpinner } from "@/shared/ui/ring-spinner";
import type { TileTone } from "@/shared/ui/tile";

export { Chip, Citation };

const KDOT_TONE_CLASS: Record<TraceStepTone, string> = {
  route: "bg-fill text-muted",
  think: "bg-accent-tint text-accent-ink",
  book: "bg-cite-tint text-cite",
  web: "bg-info-tint text-info",
  answer: "bg-success-tint text-success",
};

const STEP_TONE_ICON: Record<TraceStepTone, IconName> = {
  route: "route",
  think: "lightbulb",
  book: "book",
  web: "globe",
  answer: "align-left",
};

/** Круглый индикатор типа шага рассуждений в заголовке и списке шагов. */
export function MessageStepDot({
  tone,
  icon,
  className,
}: {
  tone: TraceStepTone;
  icon?: IconName;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex size-[var(--seg-h)] flex-none items-center justify-center rounded-pill",
        KDOT_TONE_CLASS[tone],
        className
      )}
    >
      <Icon name={icon ?? STEP_TONE_ICON[tone]} size="12" />
    </span>
  );
}

/** Мигающая каретка стриминга текста ответа. */
export function MessageCaret() {
  return (
    <span
      aria-hidden="true"
      className="ml-[var(--space-0-5)] inline-block h-[1em] w-[var(--space-1-5)] bg-ink align-[calc(var(--space-0-5)*-1)]"
    />
  );
}

/** Блок кода / библиографического примера внутри ответа ассистента. */
export function MessageCode({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <pre
      className={cn(
        "m-0 box-border w-full rounded-card border border-line bg-surface px-[var(--space-4)] py-[var(--space-3)] font-mono text-[length:var(--text-mono)] leading-[var(--leading-relaxed)] font-normal break-words whitespace-pre-wrap text-ink",
        className
      )}
    >
      {children}
    </pre>
  );
}

export interface MessageHandoffRow {
  tile: ReactNode;
  name: string;
  task?: string;
  status: "done" | "busy";
  statusLabel?: string;
}

/** Карточка делегирования оркестратора другим агентам. */
export function MessageHandoff({
  rows,
  className,
}: {
  rows: readonly MessageHandoffRow[];
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col rounded-lg border border-line bg-surface p-[var(--space-1)]",
        className
      )}
    >
      {rows.map((row) => (
        <div
          key={`${row.name}-${row.task ?? ""}`}
          className="box-border flex min-h-0 w-full cursor-default items-center gap-[var(--space-2-5)] rounded-sm px-[var(--space-2-5)] py-[var(--space-1-5)] text-[length:var(--text-sm)] leading-[var(--leading-ui)] text-subtle"
        >
          {row.tile}
          <span className="flex min-w-0 flex-1 flex-col leading-[var(--leading-ui)]">
            <span className="text-[length:var(--text-sm)] font-medium text-ink">
              {row.name}
            </span>
            {row.task ? (
              <span className="truncate text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle">
                {row.task}
              </span>
            ) : null}
          </span>
          <span
            className={cn(
              "inline-flex flex-none items-center gap-[var(--space-1)] text-[length:var(--text-xs)] leading-[var(--leading-snug)]",
              row.status === "done" ? "text-success" : "text-muted"
            )}
          >
            {row.status === "done" ? (
              <Icon name="check" size="12" />
            ) : (
              <RingSpinner />
            )}
            {row.statusLabel ??
              (row.status === "done" ? "ответил" : "работает")}
          </span>
        </div>
      ))}
    </div>
  );
}

export interface MessageGenerationInfoKpi {
  label: string;
  value: string;
  sub: string;
}

export interface MessageGenerationInfoRow {
  label: string;
  value: string;
  width: string;
  color: string;
}

export interface MessageGenerationInfoSide {
  label: string;
  total: string;
  ariaLabel: string;
  rows: readonly MessageGenerationInfoRow[];
}

export interface MessageGenerationInfoProps {
  title?: string;
  headline: string;
  kpis: readonly MessageGenerationInfoKpi[];
  sides: readonly MessageGenerationInfoSide[];
  onClose?: () => void;
  className?: string;
}

/** Раскрытая панель «Сведения о генерации» (KPI + разбивка токенов входа/выхода). */
export function MessageGenerationInfo({
  title = "Сведения о генерации",
  headline,
  kpis,
  sides,
  onClose,
  className,
}: MessageGenerationInfoProps) {
  return (
    <div
      role="region"
      aria-label={title}
      className={cn(
        "box-border flex flex-col gap-[var(--space-2)] rounded-lg border border-line bg-surface p-[var(--space-3)]",
        className
      )}
    >
      <div className="flex items-baseline justify-between gap-[var(--space-2)] text-[length:var(--text-xs)] font-semibold text-ink">
        <span className="text-[length:var(--text-sm)] leading-[var(--leading-ui)] font-semibold">
          {title}
        </span>
        <span className="min-w-0 flex-1 truncate font-normal text-subtle">
          {headline}
        </span>
        {onClose ? (
          <IconButton
            size="sm"
            label="Закрыть сведения"
            tooltip={false}
            onClick={onClose}
            className="self-center"
          >
            <Icon name="close" size="sm" />
          </IconButton>
        ) : null}
      </div>

      <div className="grid grid-cols-4 gap-[var(--space-4)] py-[var(--space-1)]">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="flex min-w-0 flex-col gap-[var(--space-0-5)]"
          >
            <span className="text-[length:var(--text-xs)] text-subtle">
              {kpi.label}
            </span>
            <span className="text-[length:var(--text-base)] font-semibold tabular-nums">
              {kpi.value}
            </span>
            <span className="truncate text-[length:var(--text-xs)] text-faint">
              {kpi.sub}
            </span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-[var(--space-6)] border-t border-fill pt-[var(--space-3)]">
        {sides.map((side) => (
          <div
            key={side.label}
            className="flex flex-col gap-[var(--space-2-5)]"
          >
            <div className="flex items-baseline gap-[var(--space-1-5)] text-[length:var(--text-sm)]">
              <span className="font-semibold">{side.label}</span>
              <span className="text-subtle tabular-nums">{side.total}</span>
            </div>
            <div
              role="img"
              aria-label={side.ariaLabel}
              className="flex h-[var(--space-1-5)] gap-[var(--space-0-5)]"
            >
              {side.rows.map((row) => (
                <span
                  key={row.label}
                  className="min-w-[var(--space-0-5)] rounded-xs"
                  style={
                    {
                      width: row.width,
                      background: row.color,
                    } satisfies CSSProperties
                  }
                />
              ))}
            </div>
            <div className="flex flex-col gap-[var(--space-1)]">
              {side.rows.map((row) => (
                <div
                  key={row.label}
                  className="flex items-center gap-[var(--space-1-5)] text-[length:var(--text-xs)]"
                >
                  <span
                    aria-hidden="true"
                    className="size-[var(--space-2)] flex-none rounded-xs"
                    style={{ background: row.color } satisfies CSSProperties}
                  />
                  <span className="min-w-0 flex-1 truncate">{row.label}</span>
                  <span className="text-subtle tabular-nums">{row.value}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export interface MessageHeadConfig {
  tile?: ReactNode;
  name?: string;
  meta?: string;
}

export interface MessageTraceStepConfig {
  tone?: TraceStepTone;
  icon?: IconName | ReactElement;
  label: string;
  sub?: string;
  dur?: string;
  detail?: string;
  onToggle?: () => void;
}

export interface MessageTraceConfig {
  label: string;
  meta?: string;
  working?: boolean;
  open?: boolean;
  interactive?: boolean;
  dots?: ReactNode;
  steps?: readonly MessageTraceStepConfig[];
  onToggle?: () => void;
}

export interface MessageAnswerConfig {
  q: string;
  a: string;
  skip?: boolean;
  hover?: boolean;
  onEdit?: () => void;
}

export interface MessageDecisionLineConfig {
  text: string;
  rejected?: boolean;
  onUndo?: () => void;
}

export interface MessageSourceChipConfig {
  tile?: ReactNode;
  name: string;
  where?: string;
  onClick?: () => void;
}

export interface MessageFollowUpConfig {
  status?: "work" | "done";
  label: string;
  saved?: boolean;
  onSave?: () => void;
  onClick?: () => void;
}

export interface MessageErrorConfig {
  text: string;
  retryLabel?: string;
  onRetry?: () => void;
}

const DELEGATE_TONE_STYLE: Partial<Record<TileTone, string>> = {
  accent: "var(--accent)",
  teal: "var(--teal)",
  csv: "var(--csv)",
  amber: "var(--amber)",
  danger: "var(--danger)",
  rose: "var(--rose)",
  tag: "var(--tag)",
  slate: "var(--slate)",
  info: "var(--info)",
};

export interface MessageProps {
  role?: "user" | "assistant";
  compact?: boolean;
  delegated?: boolean;
  delegateTone?: TileTone;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  "aria-label"?: string;
  head?: MessageHeadConfig | ReactNode;
  quote?: ReactNode;
  trace?: MessageTraceConfig | ReactNode;
  handoff?: ReactNode;
  edits?: ReactNode;
  sources?: readonly MessageSourceChipConfig[];
  actions?: ReactNode;
  generationInfo?: ReactNode;
  decisionLines?: readonly MessageDecisionLineConfig[];
  followUps?: readonly MessageFollowUpConfig[];
  followUpsAriaLabel?: string;
  answers?: readonly MessageAnswerConfig[];
  error?: MessageErrorConfig;
  className?: string;
  children?: ReactNode;
}

function isHeadConfig(value: unknown): value is MessageHeadConfig {
  return (
    typeof value === "object" &&
    value !== null &&
    !("$$typeof" in value) &&
    ("tile" in value || "name" in value || "meta" in value)
  );
}

function isTraceConfig(value: unknown): value is MessageTraceConfig {
  return (
    typeof value === "object" &&
    value !== null &&
    !("$$typeof" in value) &&
    "label" in value
  );
}

/** Сообщение пользователя или ассистента в ленте чата и в боковой панели документа. */
export function Message({
  role = "assistant",
  compact = false,
  delegated = false,
  delegateTone,
  collapsed = false,
  onToggleCollapse,
  "aria-label": ariaLabel,
  head,
  quote,
  trace,
  handoff,
  edits,
  sources,
  actions,
  generationInfo,
  decisionLines,
  followUps,
  followUpsAriaLabel,
  answers,
  error,
  className,
  children,
}: MessageProps) {
  const headEl = head ? (
    isHeadConfig(head) ? (
      onToggleCollapse ? (
        <button
          type="button"
          aria-expanded={!collapsed}
          onClick={onToggleCollapse}
          className="-ml-[var(--space-1-5)] flex cursor-pointer items-center gap-[var(--space-2)] self-start rounded-sm border-0 bg-transparent px-[var(--space-1-5)] py-[var(--space-0-5)] font-[inherit] text-subtle hover:bg-hover focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring)] focus-visible:outline-accent"
        >
          {head.tile ?? null}
          {head.name ? (
            <strong className="font-semibold text-ink">{head.name}</strong>
          ) : null}
          {head.meta ? <span className="text-faint">{head.meta}</span> : null}
          <span
            aria-hidden="true"
            className={cn(
              "inline-flex items-center text-subtle transition-transform duration-[var(--duration-fast)] ease-[var(--ease-standard)]",
              !collapsed && "rotate-90"
            )}
          >
            <Icon name="chevron-right" size="12" />
          </span>
        </button>
      ) : (
        <div className="flex items-center gap-[var(--space-2)] text-[length:var(--text-sm)] leading-[var(--leading-ui)] text-subtle">
          {head.tile ?? null}
          {head.name ? (
            <strong className="font-semibold text-ink">{head.name}</strong>
          ) : null}
          {head.meta ? <span className="text-faint">{head.meta}</span> : null}
        </div>
      )
    ) : (
      head
    )
  ) : null;

  const quoteEl = quote ? (
    role === "user" ? (
      <div className="relative m-0 overflow-hidden rounded-sm bg-fill py-[var(--space-2)] pr-[var(--space-3)] pl-[calc(var(--space-3)+var(--gutter-w))] text-[length:var(--text-sm)] leading-[var(--leading-normal)] text-ink-body before:absolute before:top-0 before:bottom-0 before:left-0 before:w-[var(--gutter-w)] before:bg-line-control before:content-['']">
        {quote}
      </div>
    ) : (
      <blockquote className="relative m-0 overflow-hidden rounded-sm bg-fill py-[var(--space-2)] pr-[var(--space-3)] pl-[calc(var(--space-3)+var(--gutter-w))] text-[length:var(--text-sm)] leading-[var(--leading-normal)] text-ink-body before:absolute before:top-0 before:bottom-0 before:left-0 before:w-[var(--gutter-w)] before:bg-line-control before:content-['']">
        {quote}
      </blockquote>
    )
  ) : null;

  const traceEl = trace ? (
    isTraceConfig(trace) ? (
      <div className="rounded-lg border border-line bg-surface shadow-hairline">
        {trace.interactive === false ? (
          <span className="flex min-h-[var(--palette-row-h)] w-full flex-wrap items-center gap-[var(--space-2)] rounded-lg px-[var(--space-3)] text-left text-[length:var(--text-sm)] leading-[var(--leading-ui)] text-ink">
            <RingSpinner />
            <span className="font-medium">{trace.label}</span>
          </span>
        ) : (
          <button
            type="button"
            aria-expanded={Boolean(trace.open)}
            onClick={trace.onToggle}
            className="flex min-h-[var(--palette-row-h)] w-full cursor-pointer flex-wrap items-center gap-[var(--space-2)] rounded-lg border-0 bg-transparent px-[var(--space-3)] text-left font-[inherit] text-[length:var(--text-sm)] leading-[var(--leading-ui)] text-ink"
          >
            {trace.working ? <RingSpinner /> : null}
            <span
              aria-hidden="true"
              className={cn(
                "inline-flex text-subtle transition-transform duration-[var(--duration-fast)] ease-[var(--ease-standard)]",
                trace.open && "rotate-90"
              )}
            >
              <Icon name="chevron-right" size="sm" />
            </span>
            <span className="font-medium">{trace.label}</span>
            {trace.meta ? (
              <span className="text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-faint tabular-nums">
                {trace.meta}
              </span>
            ) : null}
            {trace.dots ? (
              <span className="ml-auto inline-flex items-center gap-[var(--space-1)]">
                {trace.dots}
              </span>
            ) : null}
          </button>
        )}

        {trace.open && trace.steps && trace.steps.length > 0 ? (
          <ol className="ds-fade-in m-0 flex list-none flex-col gap-[var(--space-0-5)] border-t border-fill px-[var(--space-2)] pt-[var(--space-1)] pb-[var(--space-3)]">
            {trace.steps.map((step, idx) => {
              const isLast = idx === (trace.steps?.length ?? 0) - 1;
              const stepTone = step.tone ?? "route";
              const iconEl =
                typeof step.icon === "string" ? (
                  <Icon name={step.icon} size="sm" />
                ) : step.icon ? (
                  step.icon
                ) : (
                  <Icon name={STEP_TONE_ICON[stepTone]} size="sm" />
                );

              return (
                <li
                  key={`${step.label}-${idx}`}
                  className={cn(
                    "relative flex items-start gap-[var(--space-3)] px-[var(--space-2)] py-[var(--space-1-5)]",
                    !isLast &&
                      "before:absolute before:top-[calc(var(--space-1-5)+var(--control-sm)+var(--space-1))] before:-bottom-[var(--space-1)] before:left-[calc(var(--space-2)+var(--control-sm)/2)] before:w-px before:bg-line before:content-['']"
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "inline-flex size-[var(--control-sm)] flex-none items-center justify-center rounded-pill",
                      KDOT_TONE_CLASS[stepTone]
                    )}
                  >
                    {iconEl}
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col gap-[var(--space-0-5)]">
                    {step.onToggle ? (
                      <button
                        type="button"
                        aria-expanded={Boolean(step.detail)}
                        onClick={step.onToggle}
                        className="flex min-h-[var(--control-sm)] w-full cursor-pointer items-center gap-[var(--space-2)] border-0 bg-transparent p-0 text-left font-[inherit] text-inherit"
                      >
                        <span className="inline-flex min-h-[var(--control-sm)] items-center text-[length:var(--text-sm)] leading-[var(--leading-ui)] font-medium">
                          {step.label}
                        </span>
                      </button>
                    ) : (
                      <span className="inline-flex min-h-[var(--control-sm)] items-center text-[length:var(--text-sm)] leading-[var(--leading-ui)] font-medium">
                        {step.label}
                      </span>
                    )}
                    {step.sub ? (
                      <span className="text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle">
                        {step.sub}
                      </span>
                    ) : null}
                    {step.detail ? (
                      <pre className="m-0 rounded-sm bg-fill px-[var(--space-2-5)] py-[var(--space-1-5)] text-[length:var(--text-xs)] leading-[var(--leading-card)] whitespace-pre-wrap text-muted">
                        {step.detail}
                      </pre>
                    ) : null}
                  </div>
                  {step.dur ? (
                    <span className="inline-flex h-[var(--control-sm)] flex-none items-center pt-0 text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-faint tabular-nums">
                      {step.dur}
                    </span>
                  ) : null}
                </li>
              );
            })}
          </ol>
        ) : null}
      </div>
    ) : (
      trace
    )
  ) : null;

  const bodyEl =
    children !== undefined ? (
      role === "user" ? (
        children
      ) : (
        <div className="flex min-w-0 flex-col gap-[var(--space-3)] text-[length:var(--text-base)] leading-[var(--leading-normal)] [&_blockquote]:m-0 [&_blockquote]:rounded-r-sm [&_blockquote]:border-l-[length:var(--focus-ring)] [&_blockquote]:border-accent [&_blockquote]:bg-fill [&_blockquote]:px-[var(--space-3)] [&_blockquote]:py-[var(--space-2)] [&_blockquote]:text-[length:var(--text-sm)] [&_blockquote]:leading-[var(--leading-normal)] [&_blockquote]:text-ink-body [&_p]:m-0">
          {children}
        </div>
      )
    ) : null;

  const answersEl = answers
    ? answers.map((ans) => (
        <div
          key={ans.q}
          className={cn(
            "relative flex flex-col gap-[var(--space-0-5)] rounded-md py-[var(--space-1-5)] pr-[var(--space-8)] pl-[var(--space-2)] hover:bg-selected",
            ans.hover && "bg-selected"
          )}
        >
          <span className="text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle">
            {ans.q}
          </span>
          <span
            className={cn(
              "text-[length:var(--text-sm)] leading-[var(--leading-ui)]",
              ans.skip && "text-subtle"
            )}
          >
            {ans.a}
          </span>
          {ans.onEdit ? (
            <IconButton
              size="sm"
              label="Изменить ответ"
              tooltip={false}
              onClick={ans.onEdit}
              className="absolute top-1/2 right-[var(--space-1)] -translate-y-1/2"
            >
              <Icon name="pencil" size="sm" />
            </IconButton>
          ) : null}
        </div>
      ))
    : null;

  const dlinesEl = decisionLines
    ? decisionLines.map((dl) => (
        <div
          key={dl.text}
          className="flex items-center gap-[var(--space-2)] text-[length:var(--text-sm)] leading-[var(--leading-ui)] text-ink"
        >
          <Icon
            name={dl.rejected ? "close" : "check"}
            size="md"
            className={dl.rejected ? "text-danger" : "text-success"}
          />
          <span>{dl.text}</span>
          {dl.onUndo ? (
            <Button variant="ghost" size="sm" onClick={dl.onUndo}>
              Вернуть
            </Button>
          ) : null}
        </div>
      ))
    : null;

  const errEl = error ? (
    <div className="flex items-center gap-[var(--space-2)] rounded-md bg-danger-tint px-[var(--space-2-5)] py-[var(--space-1-5)] text-[length:var(--text-sm)] leading-[var(--leading-ui)] text-danger">
      <span>{error.text}</span>
      {error.onRetry ? (
        <Button
          variant="ghost"
          size="sm"
          onClick={error.onRetry}
          className="ml-auto text-accent-ink"
        >
          {error.retryLabel ?? "Повторить"}
        </Button>
      ) : null}
    </div>
  ) : null;

  const sourcesEl =
    sources && sources.length > 0 ? (
      <div className="flex min-w-0 flex-wrap gap-[var(--space-1-5)]">
        {sources.map((source) => (
          <button
            key={`${source.name}-${source.where ?? ""}`}
            type="button"
            onClick={source.onClick}
            className="box-border inline-flex h-[var(--seg-h)] max-w-full cursor-pointer items-center gap-[var(--space-1-5)] rounded-pill border border-line bg-surface px-[var(--space-2-5)] text-[length:var(--text-xs)] leading-[var(--leading-snug)] font-normal whitespace-nowrap text-ink transition-colors duration-[var(--duration-fast)] ease-[var(--ease-standard)] hover:bg-hover has-[.cite-badge]:pl-[var(--space-1)] [&_.cite-badge]:rounded-pill"
          >
            {source.tile ?? null}
            <span className="truncate">{source.name}</span>
            {source.where ? (
              <span className="whitespace-nowrap text-faint">
                {source.where}
              </span>
            ) : null}
          </button>
        ))}
      </div>
    ) : null;

  const actsEl = actions ? (
    <div className="-ml-[var(--space-1-5)] flex items-center gap-[var(--space-0-5)]">
      {actions}
    </div>
  ) : null;

  const fuEl =
    followUps && followUps.length > 0 ? (
      <div
        role={followUpsAriaLabel ? "list" : undefined}
        aria-label={followUpsAriaLabel}
        className={cn(
          "m-0 flex flex-col items-start gap-[var(--space-1)] p-0",
          role === "assistant" && "pl-[var(--space-2)]"
        )}
      >
        {followUps.map((fu) => {
          const elbow = (
            <span
              aria-hidden="true"
              className="mt-[var(--space-0-5)] box-content h-[var(--space-2-5)] w-[var(--space-3)] flex-none self-start rounded-bl-xs border-b-[length:var(--border-stroke)] border-l-[length:var(--border-stroke)] border-line-control"
            />
          );

          if (fu.status === "work") {
            return (
              <div
                key={fu.label}
                role={followUpsAriaLabel ? "listitem" : undefined}
                className="inline-flex w-fit max-w-full items-center gap-[var(--space-2)] rounded-sm border-0 bg-transparent py-[var(--space-0-5)] text-left font-[inherit] text-[length:var(--text-sm)] leading-[var(--leading-ui)] text-muted"
              >
                {elbow}
                <span
                  aria-hidden="true"
                  className="inline-flex size-[var(--tile-18)] flex-none items-center justify-center rounded-[var(--radius-check)] bg-transparent text-muted"
                >
                  <RingSpinner />
                </span>
                <span>{fu.label}</span>
              </div>
            );
          }

          if (fu.status === "done") {
            return (
              <button
                key={fu.label}
                type="button"
                role={followUpsAriaLabel ? "listitem" : undefined}
                onClick={fu.onClick}
                className="inline-flex w-fit max-w-full cursor-pointer items-center gap-[var(--space-2)] rounded-sm border-0 bg-transparent py-[var(--space-0-5)] text-left font-[inherit] text-[length:var(--text-sm)] leading-[var(--leading-ui)] text-muted hover:text-ink"
              >
                {elbow}
                <span
                  aria-hidden="true"
                  className="inline-flex size-[var(--tile-18)] flex-none items-center justify-center rounded-[var(--radius-check)] bg-success-tint text-success"
                >
                  <Icon name="check" size="sm" />
                </span>
                <span>{fu.label}</span>
              </button>
            );
          }

          return (
            <div
              key={fu.label}
              className="group/fu inline-flex w-fit max-w-full items-center gap-[var(--space-2)] rounded-sm py-[var(--space-0-5)] text-[length:var(--text-sm)] leading-[var(--leading-ui)] text-muted hover:text-ink"
            >
              {elbow}
              {fu.onSave ? (
                <IconButton
                  size="sm"
                  label={fu.saved ? "Сохранено" : "Сохранить в источники"}
                  tooltip={false}
                  onClick={fu.onSave}
                  className={cn(
                    "font-medium",
                    fu.saved ? "text-success" : "text-cite"
                  )}
                >
                  <Icon name={fu.saved ? "check" : "book"} size="sm" />
                </IconButton>
              ) : null}
              <button
                type="button"
                onClick={fu.onClick}
                className="inline-flex flex-1 cursor-pointer items-center gap-[var(--space-1-5)] border-0 bg-transparent p-0 text-left font-[inherit] text-inherit underline-offset-[var(--space-1)] group-hover/fu:text-ink group-hover/fu:underline hover:text-ink hover:underline"
              >
                {fu.label}
                <Icon name="arrow-right" size="sm" />
              </button>
            </div>
          );
        })}
      </div>
    ) : null;

  const delegateColor = delegateTone
    ? (DELEGATE_TONE_STYLE[delegateTone] ?? "var(--amber)")
    : "var(--amber)";

  return (
    <div
      aria-label={ariaLabel}
      style={
        delegated
          ? ({ "--delegate-color": delegateColor } satisfies CSSProperties)
          : undefined
      }
      className={cn(
        "min-w-0",
        role === "user" &&
          "m-0 box-border w-fit max-w-[calc(var(--column-w)*0.8)] self-end rounded-xl bg-fill px-[var(--space-4)] py-[var(--space-3)] text-[length:var(--text-base)] leading-[var(--leading-normal)] text-ink",
        role === "user" && compact && "max-w-[calc(var(--chat-panel-w)*0.85)]",
        role === "user" &&
          answers &&
          "flex max-w-full flex-col p-[var(--space-1-5)]",
        role === "assistant" &&
          "flex max-w-[var(--column-w)] flex-col gap-[var(--space-4)]",
        role === "assistant" && compact && "gap-[var(--space-2-5)]",
        role === "assistant" && compact && "w-[var(--chat-panel-w)] max-w-full",
        delegated &&
          "relative gap-[var(--space-2-5)] pl-[var(--space-4)] before:pointer-events-none before:absolute before:top-[var(--space-0-5)] before:bottom-[var(--space-0-5)] before:left-0 before:w-[var(--gutter-w)] before:rounded-r-xs before:bg-[var(--delegate-color)] before:content-['']",
        className
      )}
    >
      {headEl}
      {!collapsed && role === "user" ? quoteEl : null}
      {!collapsed ? traceEl : null}
      {!collapsed ? (handoff ?? null) : null}
      {!collapsed && role !== "user" ? quoteEl : null}
      {!collapsed ? bodyEl : null}
      {!collapsed ? answersEl : null}
      {!collapsed ? dlinesEl : null}
      {!collapsed ? (edits ?? null) : null}
      {!collapsed ? errEl : null}
      {!collapsed ? sourcesEl : null}
      {!collapsed ? actsEl : null}
      {!collapsed ? (generationInfo ?? null) : null}
      {!collapsed ? fuEl : null}
    </div>
  );
}
