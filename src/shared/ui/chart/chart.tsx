"use client";

import type { ReactNode } from "react";

import { cn } from "@/shared/lib/utils";
import { Icon } from "@/shared/ui/icon";

export interface ChartKpiItem {
  label: string;
  value: string;
  delta: string;
  area?: string;
  line?: string;
}

export interface ChartSeriesItem {
  name: string;
  color: string;
}

export interface ChartTickItem {
  label: string;
  offset: number;
  axis?: boolean;
}

export interface ChartPathItem {
  d: string;
  color: string;
  width: number;
}

export interface ChartColumnItem {
  axis: string;
  tip?: string;
}

export interface ChartBarItem {
  name: string;
  value: string;
  percent: number;
  color?: string;
  swatch?: string;
  auto?: boolean;
  caption?: string;
  split?: readonly {
    name: string;
    flex: number;
    color: string;
    tip?: string;
  }[];
}

export interface ChartModelItem {
  name: string;
  value: string;
  percent: number;
  auto?: boolean;
  caption?: string;
  split?: readonly {
    name: string;
    flex: number;
    color: string;
    tip?: string;
  }[];
}

export interface ChartRunPart {
  kind: "ok" | "error" | "stopped";
  name: string;
  value: string | number;
  width: string;
  color: string;
}

export interface ChartRunFact {
  label: string;
  value: string;
}

/** Вертикальный стек карточек и секций графиков. */
export function Chart({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("flex flex-col gap-[var(--space-2-5)]", className)}>
      {children}
    </div>
  );
}

/** Карточка графика с необязательным заголовком и подписью справа. */
export function ChartCard({
  title,
  headerRight,
  className,
  children,
}: {
  title?: string;
  headerRight?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "box-border w-full min-w-0 rounded-lg border border-line bg-surface px-[var(--space-4)] py-[var(--space-3)]",
        className
      )}
    >
      {title || headerRight ? (
        <div className="flex items-baseline gap-[var(--space-2)]">
          {title ? (
            <strong className="text-[length:var(--text-base)] font-semibold text-ink">
              {title}
            </strong>
          ) : null}
          {typeof headerRight === "string" ? (
            <span className="text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle">
              {headerRight}
            </span>
          ) : (
            headerRight
          )}
        </div>
      ) : null}
      {children}
    </div>
  );
}

/** Отдельная KPI-карточка с дельтой и опциональным спарклайном. */
export function ChartKpi({
  label,
  value,
  delta,
  small = false,
  sparkline,
  className,
}: {
  label: string;
  value: string;
  delta?: string;
  small?: boolean;
  sparkline?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "box-border w-full min-w-0 rounded-lg border border-line bg-surface px-[var(--space-4)] py-[var(--space-3)]",
        className
      )}
    >
      <div className="truncate text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle">
        {label}
      </div>
      <div className="mt-[var(--space-0-5)] flex items-baseline gap-[var(--space-1-5)]">
        <strong
          className={cn(
            "font-semibold tracking-[-0.01em] text-ink tabular-nums",
            small
              ? "text-[length:var(--text-base)] leading-[var(--leading-ui)]"
              : "text-[length:var(--text-kpi)]"
          )}
        >
          {value}
        </strong>
        {delta ? (
          <span className="text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle">
            {delta}
          </span>
        ) : null}
      </div>
      {sparkline ?? null}
    </div>
  );
}

/** Составная полоса распределения по сегментам. */
export function ChartSplit({
  segments,
  width = "100%",
  className,
}: {
  segments: readonly { pct: number; color: string; tip?: string }[];
  width?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mt-[var(--space-1)] flex h-[var(--space-1)] gap-[var(--space-0-5)]",
        className
      )}
      style={{ width }}
    >
      {segments.map((segment, index) => (
        <span
          key={index}
          title={segment.tip}
          className="block h-[var(--space-1)] min-w-[var(--space-0-5)] rounded-2xs"
          style={{
            flex: `${segment.pct} 1 0`,
            backgroundColor: segment.color,
          }}
        />
      ))}
    </div>
  );
}

/** Список горизонтальных полос с подписями и значениями. */
export function ChartBars({
  items,
  className,
}: {
  items: readonly ChartBarItem[];
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mt-[var(--space-3)] flex flex-col gap-[var(--space-3)]",
        className
      )}
    >
      {items.map((item) => (
        <div key={item.name} className="flex flex-col">
          <div className="flex items-center gap-[var(--space-1-5)] text-[length:var(--text-sm)]">
            {item.swatch ? (
              <span
                className="size-[var(--space-2)] shrink-0 rounded-2xs"
                style={{ backgroundColor: item.swatch }}
              />
            ) : null}
            {item.auto ? <Icon name="quick-actions" size="md" /> : null}
            <span
              className={cn(
                "min-w-0 flex-1 truncate",
                item.auto && "text-accent-ink"
              )}
            >
              {item.name}
            </span>
            <span className="text-subtle tabular-nums">{item.value}</span>
          </div>
          {item.split ? (
            <ChartSplit
              width={`${item.percent}%`}
              segments={item.split.map((segment) => ({
                pct: segment.flex,
                color: segment.color,
                tip: segment.tip,
              }))}
            />
          ) : (
            <div className="mt-[var(--space-1)] h-[var(--space-1)] rounded-2xs bg-fill">
              <div
                className="block h-full rounded-2xs"
                style={{
                  width: `${item.percent}%`,
                  backgroundColor: item.color ?? "var(--chart-2)",
                }}
              />
            </div>
          )}
          {item.caption ? (
            <div className="mt-[var(--space-1)] text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle">
              {item.caption}
            </div>
          ) : null}
        </div>
      ))}
    </div>
  );
}

/** Ряд KPI-карточек (с опциональным спарклайном). */
export function ChartKpis({
  items,
  compact = false,
  className,
}: {
  items: readonly ChartKpiItem[];
  compact?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid grid-cols-[repeat(auto-fit,minmax(calc(var(--space-10)*4),1fr))] gap-[var(--space-2-5)]",
        className
      )}
    >
      {items.map((kpi) => (
        <ChartKpi
          key={kpi.label}
          label={kpi.label}
          value={kpi.value}
          delta={kpi.delta}
          small={compact}
          sparkline={
            !compact && kpi.area && kpi.line ? (
              <svg
                viewBox="0 0 160.5 24"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="mt-[var(--space-1-5)] block h-[var(--tile-24)] w-full"
              >
                <path d={kpi.area} fill="var(--check-via)" />
                <path
                  d={kpi.line}
                  fill="none"
                  stroke="var(--chart-1)"
                  strokeWidth={1.5}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              </svg>
            ) : null
          }
        />
      ))}
    </div>
  );
}

/** Линейный график токенов и разбивка по агентам. */
export function ChartTokens({
  totalLabel,
  series,
  ticks,
  paths,
  columns,
  agents,
  className,
}: {
  totalLabel: string;
  series: readonly ChartSeriesItem[];
  ticks: readonly ChartTickItem[];
  paths: readonly ChartPathItem[];
  columns: readonly ChartColumnItem[];
  agents: readonly ChartBarItem[];
  className?: string;
}) {
  // Ось Y в DS идёт сверху вниз (максимум → 0).
  const orderedTicks = [...ticks].sort((a, b) => b.offset - a.offset);
  const axisLabels = columns.map((column) => column.axis).filter(Boolean);

  return (
    <div
      className={cn(
        "grid grid-cols-[minmax(0,1fr)_calc(var(--popover-w)+var(--space-3))] gap-[var(--space-2-5)]",
        className
      )}
    >
      <ChartCard title="Токены" headerRight={totalLabel}>
        <div className="mt-[var(--space-2)] flex flex-wrap gap-x-[var(--space-3)] gap-y-[var(--space-1)] text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-muted">
          {series.map((item) => (
            <span
              key={item.name}
              className="inline-flex items-center gap-[var(--space-1)]"
            >
              <span
                className="size-[var(--space-2)] shrink-0 rounded-2xs"
                style={{ backgroundColor: item.color }}
              />
              {item.name}
            </span>
          ))}
        </div>

        <div className="relative mt-[var(--space-3)] flex gap-[var(--space-2)]">
          <div className="relative flex h-[var(--chart-h)] w-[var(--tile-52)] flex-col justify-between text-[length:var(--text-2xs)] text-subtle">
            {orderedTicks.map((tick) => (
              <span key={tick.label}>{tick.label}</span>
            ))}
          </div>
          <div className="relative min-w-0 flex-1">
            <div className="relative box-content h-[var(--chart-h)] border-t border-b border-t-fill border-b-line-control">
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-1/2 h-px bg-fill"
              />
              <svg
                viewBox="0 0 458 140"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="absolute inset-0 size-full overflow-visible"
              >
                {[...paths].reverse().map((path) => (
                  <path
                    key={path.color}
                    d={path.d}
                    fill="none"
                    stroke={path.color}
                    strokeWidth={path.width}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                ))}
              </svg>
            </div>
            <div className="mt-[var(--space-1-5)] flex justify-between text-[length:var(--text-2xs)] text-subtle">
              {axisLabels.map((label) => (
                <span key={label}>{label}</span>
              ))}
            </div>
          </div>
        </div>
      </ChartCard>

      <ChartCard title="По агентам">
        <ChartBars items={agents} />
      </ChartCard>
    </div>
  );
}

/** Разбивка по моделям и статистика запусков агентов. */
export function ChartModels({
  totalLabel,
  models,
  runsLabel,
  runParts,
  runFacts,
  className,
}: {
  totalLabel: string;
  models: readonly ChartModelItem[];
  runsLabel: string;
  runParts: readonly ChartRunPart[];
  runFacts: readonly ChartRunFact[];
  className?: string;
}) {
  const autoModels = models.filter((model) => model.auto);
  const manualModels = models.filter((model) => !model.auto);

  return (
    <div className={cn("grid grid-cols-2 gap-[var(--space-2-5)]", className)}>
      <ChartCard title="По моделям" headerRight={totalLabel}>
        <div className="mt-[var(--space-3)] flex flex-col gap-[var(--space-3)]">
          {autoModels.map((model) => (
            <div key={model.name} className="flex flex-col">
              <div className="flex items-center gap-[var(--space-1-5)] text-[length:var(--text-sm)]">
                <Icon name="quick-actions" size="md" />
                <span className="min-w-0 flex-1 truncate text-accent-ink">
                  {model.name}
                </span>
                <span className="text-subtle tabular-nums">{model.value}</span>
              </div>
              {model.split ? (
                <ChartSplit
                  width={`${model.percent}%`}
                  segments={model.split.map((segment) => ({
                    pct: segment.flex,
                    color: segment.color,
                    tip: segment.tip,
                  }))}
                />
              ) : null}
              {model.caption ? (
                <div className="mt-[var(--space-1)] text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle">
                  {model.caption}
                </div>
              ) : null}
            </div>
          ))}
          {manualModels.length > 0 ? <ChartBars items={manualModels} /> : null}
        </div>
      </ChartCard>

      <ChartCard title="Запуски агентов" headerRight={runsLabel}>
        <div className="mt-[var(--space-3)] flex h-[var(--space-1-5)] gap-[var(--space-0-5)]">
          {runParts.map((part) => (
            <span
              key={part.kind}
              className="block h-full rounded-2xs"
              style={{ width: part.width, backgroundColor: part.color }}
            />
          ))}
        </div>
        <div className="mt-[var(--space-2)] flex flex-wrap gap-[var(--space-3)] text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-ink-body">
          {runParts.map((part) => (
            <span
              key={part.kind}
              className="inline-flex items-center gap-[var(--space-1)] whitespace-nowrap"
            >
              {part.kind === "ok" ? (
                <Icon name="check" size="12" className="text-csv" />
              ) : null}
              {part.kind === "error" ? (
                <Icon name="circle-alert" size="12" className="text-danger" />
              ) : null}
              {part.kind === "stopped" ? (
                <span
                  aria-hidden="true"
                  className="mx-[var(--space-0-5)] inline-block size-[var(--space-2)] rounded-2xs bg-faint"
                />
              ) : null}
              {`${part.name} `}
              <em className="text-subtle not-italic tabular-nums">
                {part.value}
              </em>
            </span>
          ))}
        </div>
        <div className="mt-[var(--space-3)] mb-[var(--space-1-5)] h-px bg-fill" />
        {runFacts.map((fact) => (
          <div
            key={fact.label}
            className="flex min-h-[var(--seg-h)] items-center gap-[var(--space-2)] text-[length:var(--text-sm)]"
          >
            <span className="text-subtle">{fact.label}</span>
            <b className="min-w-0 flex-1 truncate text-right font-normal tabular-nums">
              {fact.value}
            </b>
          </div>
        ))}
      </ChartCard>
    </div>
  );
}

/** Сводка использования агента в библиотеке. */
export function ChartLibrary({
  period,
  onPeriodChange,
  kpis,
  tokensLabel,
  ticks,
  areaPath,
  linePath,
  columns,
  models,
  tools,
  className,
}: {
  period: "30d" | "12m";
  onPeriodChange: (period: "30d" | "12m") => void;
  kpis: readonly ChartKpiItem[];
  tokensLabel: string;
  ticks: readonly ChartTickItem[];
  areaPath: string;
  linePath: string;
  columns: readonly string[];
  models: readonly ChartModelItem[];
  tools: readonly ChartBarItem[];
  className?: string;
}) {
  const orderedTicks = [...ticks].sort((a, b) => b.offset - a.offset);
  const axisLabels = columns.filter(Boolean);
  const autoModels = models.filter((model) => model.auto);
  const manualModels = models.filter((model) => !model.auto);

  return (
    <Chart className={className}>
      <div className="flex items-center justify-between text-[length:var(--text-base)] font-semibold text-ink">
        <span>Использование</span>
        <div
          role="tablist"
          aria-label="Период использования"
          className="box-border flex w-max gap-[var(--space-0-5)] rounded-md bg-fill p-[var(--space-0-5)]"
        >
          {(
            [
              { value: "30d", label: "30 дней" },
              { value: "12m", label: "12 месяцев" },
            ] as const
          ).map((option) => {
            const active = period === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onPeriodChange(option.value)}
                className={cn(
                  "flex h-[var(--seg-h)] flex-1 cursor-pointer items-center justify-center rounded-sm border-0 px-[var(--space-1-5)] font-[inherit] text-[length:var(--text-xs)] leading-[var(--leading-snug)] whitespace-nowrap",
                  active
                    ? "bg-surface font-medium text-ink shadow-seg"
                    : "bg-transparent text-muted hover:text-ink"
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <ChartKpis items={kpis} compact />

      <ChartCard title="Токены" headerRight={tokensLabel}>
        <div className="relative mt-[var(--space-3)] flex gap-[var(--space-2)]">
          <div className="relative flex h-[calc(var(--space-10)*3)] w-[var(--tile-52)] flex-col justify-between text-[length:var(--text-2xs)] text-subtle">
            {orderedTicks.map((tick) => (
              <span key={tick.label}>{tick.label}</span>
            ))}
          </div>
          <div className="relative min-w-0 flex-1">
            <div className="relative box-content h-[calc(var(--space-10)*3)] border-t border-b border-t-fill border-b-line-control">
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-1/2 h-px bg-fill"
              />
              <svg
                viewBox="0 0 700 120"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="absolute inset-0 size-full overflow-visible"
              >
                <path d={areaPath} fill="var(--teal-tint)" opacity={0.7} />
                <path
                  d={linePath}
                  fill="none"
                  stroke="var(--teal)"
                  strokeWidth={2}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <div className="mt-[var(--space-1-5)] flex justify-between text-[length:var(--text-2xs)] text-subtle">
              {axisLabels.map((axis) => (
                <span key={axis}>{axis}</span>
              ))}
            </div>
          </div>
        </div>
      </ChartCard>

      <div className="grid grid-cols-2 gap-[var(--space-2-5)]">
        <ChartCard title="По моделям">
          <div className="mt-[var(--space-3)] flex flex-col gap-[var(--space-3)]">
            {autoModels.map((model) => (
              <div key={model.name} className="flex flex-col">
                <div className="flex items-center gap-[var(--space-1-5)] text-[length:var(--text-sm)]">
                  <Icon name="quick-actions" size="md" />
                  <span className="min-w-0 flex-1 truncate text-accent-ink">
                    {model.name}
                  </span>
                  <span className="text-subtle tabular-nums">
                    {model.value}
                  </span>
                </div>
                {model.split ? (
                  <ChartSplit
                    width={`${model.percent}%`}
                    segments={model.split.map((segment) => ({
                      pct: segment.flex,
                      color: segment.color,
                      tip: segment.tip,
                    }))}
                  />
                ) : null}
                {model.caption ? (
                  <div className="mt-[var(--space-1)] text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle">
                    {model.caption}
                  </div>
                ) : null}
              </div>
            ))}
            {manualModels.length > 0 ? (
              <ChartBars items={manualModels} />
            ) : null}
          </div>
        </ChartCard>

        <ChartCard title="Вызовы инструментов">
          <ChartBars items={tools} />
        </ChartCard>
      </div>
    </Chart>
  );
}
