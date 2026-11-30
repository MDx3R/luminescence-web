"use client";

import { Icon } from "@/components/icon";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { HoverTip } from "@/features/profile/components/hover-tip";
import { cn } from "@/lib/utils";

export type ChartKpiItem = {
  label: string;
  value: string;
  delta: string;
  area?: string;
  line?: string;
};

export type ChartSeriesItem = {
  name: string;
  color: string;
};

export type ChartTickItem = {
  label: string;
  offset: number;
  axis?: boolean;
};

export type ChartPathItem = {
  d: string;
  color: string;
  width: number;
};

export type ChartColumnItem = {
  axis: string;
  tip?: string;
};

export type ChartBarItem = {
  name: string;
  value: string;
  percent: number;
  color?: string;
};

export type ChartModelItem = {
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
};

export type ChartRunPart = {
  kind: "ok" | "error" | "stopped";
  name: string;
  value: string | number;
  width: string;
  color: string;
};

export type ChartRunFact = {
  label: string;
  value: string;
};

/** Ряд из 4 KPI-карточек (с опциональным спарклайном). */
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
    <div className={cn("grid grid-cols-4 gap-2.5", className)}>
      {items.map((kpi) => (
        <article
          key={kpi.label}
          className="min-w-0 rounded-lg border border-line bg-surface px-3.5 pt-3 pb-2.5"
        >
          <p className="truncate text-[12px] leading-[1.35] text-subtle">
            {kpi.label}
          </p>
          <div className="mt-0.5 flex items-baseline gap-1.5">
            <b
              className={cn(
                "font-semibold tracking-[-0.01em] tabular-nums",
                compact ? "text-[16px] leading-[1.4]" : "text-[20px]"
              )}
            >
              {kpi.value}
            </b>
            <span className="text-[12px] leading-[1.35] text-subtle">
              {kpi.delta}
            </span>
          </div>
          {!compact && kpi.area && kpi.line && (
            <svg
              viewBox="0 0 160.5 24"
              aria-hidden
              className="mt-1.5 block h-6 w-full"
            >
              <path d={kpi.area} fill="var(--check-via)" />
              <path
                d={kpi.line}
                fill="none"
                stroke="var(--chart-1)"
                strokeWidth="1.5"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            </svg>
          )}
        </article>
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
  return (
    <div
      className={cn(
        "grid grid-cols-[minmax(0,1fr)_232px] gap-2.5",
        className
      )}
    >
      <article className="min-w-0 rounded-lg border border-line bg-surface px-4 pt-3.5 pb-3">
        <div className="flex items-baseline gap-2">
          <b className="text-[16px] font-semibold">Токены</b>
          <span className="text-[12px] leading-[1.35] text-subtle">
            {totalLabel}
          </span>
        </div>
        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[12px] leading-[1.35] text-muted">
          {series.map((item) => (
            <span
              key={item.name}
              className="inline-flex items-center gap-[5px]"
            >
              <i
                className="size-2 shrink-0 rounded-[2px] not-italic"
                style={{ backgroundColor: item.color }}
              />
              {item.name}
            </span>
          ))}
        </div>
        <div className="relative mt-3 flex gap-2">
          <div className="relative h-[140px] w-[50px] text-left text-[10.5px] text-subtle">
            {ticks.map((tick) => (
              <span
                key={tick.label}
                className="absolute left-0 translate-y-1/2 whitespace-nowrap"
                style={{ bottom: tick.offset }}
              >
                {tick.label}
              </span>
            ))}
          </div>
          <div className="relative min-w-0 flex-1">
            <div className="relative h-[140px]">
              {ticks.map((tick) => (
                <div
                  key={tick.offset}
                  className={cn(
                    "absolute right-0 left-0 h-px translate-y-1/2",
                    tick.axis ? "bg-line-control" : "bg-fill"
                  )}
                  style={{ bottom: tick.offset }}
                />
              ))}
              <svg
                viewBox="0 0 458 140"
                aria-hidden
                className="absolute inset-0 h-[140px] w-full overflow-visible"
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
              <div className="absolute inset-0 flex">
                {columns.map((column, index) =>
                  column.tip ? (
                    <HoverTip
                      key={index}
                      tip={column.tip}
                      className="relative h-full min-w-0 flex-1 cursor-default before:pointer-events-none before:absolute before:inset-y-0 before:left-1/2 before:w-px before:bg-line-check before:opacity-0 before:content-[''] hover:before:opacity-100"
                    />
                  ) : (
                    <span key={index} className="min-w-0 flex-1" />
                  )
                )}
              </div>
            </div>
            <div className="mt-1.5 flex text-[10.5px] text-subtle">
              {columns.map((column, index) => (
                <span
                  key={index}
                  className="min-w-0 flex-1 text-center whitespace-nowrap"
                >
                  {column.axis}
                </span>
              ))}
            </div>
          </div>
        </div>
      </article>
      <article className="min-w-0 rounded-lg border border-line bg-surface px-4 py-3.5">
        <div className="text-[16px] font-semibold">По агентам</div>
        <div className="mt-3 flex flex-col gap-3">
          {agents.map((agent) => (
            <div key={agent.name} className="flex flex-col">
              <div className="flex items-center gap-1.5 text-[14px]">
                <i
                  className="size-2 shrink-0 rounded-[2px] not-italic"
                  style={{ backgroundColor: agent.color }}
                />
                <span className="min-w-0 flex-1 truncate">{agent.name}</span>
                <em className="text-subtle not-italic tabular-nums">
                  {agent.value}
                </em>
              </div>
              <div className="mt-[5px] h-1 rounded-[2px] bg-fill">
                <span
                  className="block h-1 rounded-[2px]"
                  style={{
                    width: `${agent.percent}%`,
                    backgroundColor: agent.color,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </article>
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
  return (
    <div className={cn("grid grid-cols-2 gap-2.5", className)}>
      <article className="min-w-0 rounded-lg border border-line bg-surface px-4 py-3.5">
        <div className="flex items-baseline gap-2">
          <b className="text-[16px] font-semibold">По моделям</b>
          <span className="text-[12px] leading-[1.35] text-subtle">
            {totalLabel}
          </span>
        </div>
        <div className="mt-3 flex flex-col gap-3">
          {models.map((model) => (
            <div key={model.name} className="flex flex-col">
              <div className="flex items-center gap-1.5 text-[14px]">
                {model.auto && <Icon name="quick-actions" size="md" />}
                <span
                  className={cn(
                    "min-w-0 flex-1 truncate",
                    model.auto ? "text-accent-ink" : "text-ink"
                  )}
                >
                  {model.name}
                </span>
                <em className="text-subtle not-italic tabular-nums">
                  {model.value}
                </em>
              </div>
              {model.auto && model.split ? (
                <>
                  <div
                    className="mt-[5px] flex h-1 gap-0.5"
                    style={{ width: `${model.percent}%` }}
                  >
                    {model.split.map((part) =>
                      part.tip ? (
                        <HoverTip
                          key={part.name}
                          tip={part.tip}
                          className="block h-1 min-w-0.5 rounded-[2px]"
                          style={{
                            flex: `${part.flex} 1 0`,
                            backgroundColor: part.color,
                          }}
                        />
                      ) : (
                        <span
                          key={part.name}
                          className="block h-1 min-w-0.5 rounded-[2px]"
                          style={{
                            flex: `${part.flex} 1 0`,
                            backgroundColor: part.color,
                          }}
                        />
                      )
                    )}
                  </div>
                  {model.caption && (
                    <div className="mt-[5px] text-[12px] leading-[1.35] text-subtle">
                      {model.caption}
                    </div>
                  )}
                </>
              ) : (
                <div className="mt-[5px] h-1 rounded-[2px] bg-fill">
                  <span
                    className="block h-1 rounded-[2px] bg-chart-2"
                    style={{ width: `${model.percent}%` }}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </article>
      <article className="min-w-0 rounded-lg border border-line bg-surface px-4 py-3.5">
        <div className="flex items-baseline gap-2">
          <b className="text-[16px] font-semibold">Запуски агентов</b>
          <span className="text-[12px] leading-[1.35] text-subtle">
            {runsLabel}
          </span>
        </div>
        <div className="mt-3.5 flex h-1.5 gap-0.5">
          {runParts.map((part) => (
            <span
              key={part.kind}
              className="block h-1.5 rounded-[2px]"
              style={{ width: part.width, backgroundColor: part.color }}
            />
          ))}
        </div>
        <div className="mt-2 flex flex-wrap gap-3 text-[12px] leading-[1.35] text-ink-body">
          {runParts.map((part) => (
            <span
              key={part.kind}
              className="inline-flex items-center gap-[5px] whitespace-nowrap"
            >
              {part.kind === "ok" && (
                <Icon name="check" size="sm" className="text-csv" />
              )}
              {part.kind === "error" && (
                <Icon name="circle-alert" size="sm" className="text-danger" />
              )}
              {part.kind === "stopped" && (
                <i className="mx-0.5 inline-block size-2 rounded-[2px] bg-faint not-italic" />
              )}
              {part.name}{" "}
              <em className="text-subtle not-italic tabular-nums">
                {part.value}
              </em>
            </span>
          ))}
        </div>
        <div className="my-3.5 mb-1.5 h-px bg-fill" />
        {runFacts.map((fact) => (
          <div
            key={fact.label}
            className="flex h-7 items-baseline gap-2 text-[14px]"
          >
            <span className="text-subtle">{fact.label}</span>
            <b className="min-w-0 flex-1 truncate text-right font-normal tabular-nums">
              {fact.value}
            </b>
          </div>
        ))}
      </article>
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
  return (
    <div className={className}>
      <div className="mb-2 flex items-center text-[12px] leading-[1.35] font-medium text-subtle">
        <span className="flex-1 text-[16px] font-semibold text-ink">
          Использование
        </span>
        <SegmentedControl
          label="Период использования"
          value={period}
          onValueChange={(value) => onPeriodChange(value as "30d" | "12m")}
          options={[
            { value: "30d", label: "30 дней" },
            { value: "12m", label: "12 месяцев" },
          ]}
          itemClassName="flex-1 px-0 font-medium text-[12px] leading-[1.5]"
          className="w-[184px]"
        />
      </div>
      <ChartKpis items={kpis} compact />
      <article className="mt-2.5 min-w-0 rounded-lg border border-line bg-surface px-4 pt-3.5 pb-3">
        <div className="flex items-baseline gap-2">
          <b className="text-[16px] font-semibold">Токены</b>
          <span className="flex-1 text-[12px] leading-[1.35] text-subtle">
            {tokensLabel}
          </span>
        </div>
        <div className="relative mt-3 flex gap-2">
          <div className="relative h-[120px] w-[50px] text-right text-[10.5px] text-subtle">
            {ticks.map((tick) => (
              <span
                key={tick.label}
                className="absolute right-0 translate-y-1/2 whitespace-nowrap"
                style={{ bottom: tick.offset }}
              >
                {tick.label}
              </span>
            ))}
          </div>
          <div className="relative min-w-0 flex-1">
            <div className="relative h-[120px]">
              {ticks.map((tick) => (
                <div
                  key={tick.offset}
                  className={cn(
                    "absolute right-0 left-0 h-px",
                    tick.axis ? "bg-line-control" : "bg-fill"
                  )}
                  style={{ bottom: tick.offset }}
                />
              ))}
              <svg
                viewBox="0 0 700 120"
                aria-hidden
                className="absolute inset-0 h-[120px] w-full overflow-visible"
              >
                <path d={areaPath} fill="var(--teal-tint)" opacity={0.7} />
                <path
                  d={linePath}
                  fill="none"
                  stroke="var(--teal)"
                  strokeWidth="2"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <div className="mt-1.5 flex text-[10.5px] text-subtle">
              {columns.map((axis, index) => (
                <span
                  key={index}
                  className="min-w-0 flex-1 text-center whitespace-nowrap"
                >
                  {axis}
                </span>
              ))}
            </div>
          </div>
        </div>
      </article>
      <div className="grid grid-cols-2 gap-2.5">
        <article className="min-w-0 rounded-lg border border-line bg-surface px-4 py-3.5">
          <div className="text-[16px] font-semibold">По моделям</div>
          <div className="mt-3 flex flex-col gap-3">
            {models.map((model) => (
              <div key={model.name} className="flex flex-col">
                <div className="flex items-center gap-1.5 text-[14px]">
                  {model.auto && <Icon name="quick-actions" size="md" />}
                  <span
                    className={cn(
                      "min-w-0 flex-1 truncate",
                      model.auto ? "text-accent-ink" : "text-ink"
                    )}
                  >
                    {model.name}
                  </span>
                  <em className="text-subtle not-italic tabular-nums">
                    {model.value}
                  </em>
                </div>
                {model.auto && model.split ? (
                  <>
                    <div
                      className="mt-[5px] flex h-1 gap-0.5"
                      style={{ width: `${model.percent}%` }}
                    >
                      {model.split.map((part) => (
                        <span
                          key={part.name}
                          className="block h-1 min-w-0.5 rounded-[2px]"
                          style={{
                            flex: `${part.flex} 1 0`,
                            backgroundColor: part.color,
                          }}
                        />
                      ))}
                    </div>
                    {model.caption && (
                      <div className="mt-[5px] text-[12px] leading-[1.35] text-subtle">
                        {model.caption}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="mt-[5px] h-1 rounded-[2px] bg-fill">
                    <span
                      className="block h-1 rounded-[2px] bg-chart-2"
                      style={{ width: `${model.percent}%` }}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </article>
        <article className="min-w-0 rounded-lg border border-line bg-surface px-4 py-3.5">
          <div className="text-[16px] font-semibold">Вызовы инструментов</div>
          <div className="mt-3 flex flex-col gap-3">
            {tools.map((tool) => (
              <div key={tool.name} className="flex flex-col">
                <div className="flex items-center gap-1.5 text-[14px]">
                  <span className="min-w-0 flex-1 truncate">{tool.name}</span>
                  <em className="text-subtle not-italic tabular-nums">
                    {tool.value}
                  </em>
                </div>
                <div className="mt-[5px] h-1 rounded-[2px] bg-fill">
                  <span
                    className="block h-1 rounded-[2px] bg-chart-2"
                    style={{ width: `${tool.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </article>
      </div>
    </div>
  );
}
