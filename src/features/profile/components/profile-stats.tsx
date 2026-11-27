"use client";

import { useQuery } from "@tanstack/react-query";

import { Icon } from "@/components/icon";
import { profileQueries } from "@/features/profile/api";
import { HoverTip } from "@/features/profile/components/hover-tip";
import { ProfileTabs } from "@/features/profile/components/profile-tabs";
import { type ProfilePeriod } from "@/features/profile/statistics";
import { useProfileStore } from "@/features/profile/store";
import { cn } from "@/lib/utils";

const PERIODS: readonly { value: ProfilePeriod; label: string }[] = [
  { value: "days", label: "30 дней" },
  { value: "months", label: "12 месяцев" },
];

/** Счётчики, токены по агентам, модели и запуски агентов. */
export function ProfileStats() {
  const period = useProfileStore((state) => state.period);
  const setPeriod = useProfileStore((state) => state.setPeriod);
  const { data } = useQuery(profileQueries.statistics());
  const stats = data?.[period];
  if (!stats) return null;

  return (
    <section aria-label="Статистика">
      <div className="mb-2 flex items-center">
        <h2 className="min-w-0 flex-1 text-ui-meta text-subtle">Статистика</h2>
        <ProfileTabs
          label="Период статистики"
          className="-my-1 w-[196px]"
          value={period}
          options={PERIODS}
          onChange={setPeriod}
        />
      </div>
      <div className="grid grid-cols-4 items-stretch gap-2.5">
        {stats.kpis.map((kpi) => (
          <article
            key={kpi.label}
            className="min-w-0 rounded-lg border border-line bg-surface px-3.5 pt-3 pb-2.5"
          >
            <p className="text-ui-meta font-normal text-subtle">{kpi.label}</p>
            <div className="mt-0.5 flex items-baseline gap-1.5">
              <span className="text-[20px] leading-[1.2] font-semibold tracking-[-0.01em] tabular-nums">
                {kpi.value}
              </span>
              <span className="text-ui-meta font-normal text-subtle">
                {kpi.delta}
              </span>
            </div>
            <svg
              viewBox="0 0 120 24"
              preserveAspectRatio="none"
              aria-hidden
              className="mt-1.5 block h-6 w-full text-accent"
            >
              <path d={kpi.area} fill="var(--color-accent-tint)" />
              <path
                d={kpi.line}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </article>
        ))}
      </div>
      <div className="mt-2.5 grid grid-cols-[minmax(0,1fr)_minmax(210px,32%)] items-stretch gap-2.5">
        <article className="min-w-0 rounded-lg border border-line bg-surface px-4 pt-3.5 pb-3">
          <div className="flex items-baseline gap-2">
            <h3 className="text-ui-title">Токены</h3>
            <span className="text-ui-meta font-normal text-subtle">
              {stats.totalLabel}
            </span>
          </div>
          <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-ui-meta font-normal text-muted">
            {stats.series.map((series) => (
              <span
                key={series.name}
                className="inline-flex items-center gap-[5px]"
              >
                <span
                  className="size-2 rounded-[2px]"
                  style={{ backgroundColor: series.color }}
                />
                {series.name}
              </span>
            ))}
          </div>
          <div className="relative mt-3 flex gap-2">
            <div className="relative h-[140px] w-[42px] text-[11px] leading-[1.2] text-subtle">
              {stats.ticks.map((tick) => (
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
              {stats.ticks.map((tick) => (
                <div
                  key={tick.offset}
                  className={cn(
                    "absolute right-0 left-0 h-px",
                    tick.axis ? "bg-line-control" : "bg-line"
                  )}
                  style={{ bottom: tick.offset }}
                />
              ))}
              <div className="relative h-[140px]">
                <svg
                  viewBox="0 0 1000 140"
                  preserveAspectRatio="none"
                  aria-hidden
                  className="absolute inset-0 h-[140px] w-full overflow-visible"
                >
                  {[...stats.paths].reverse().map((path) => (
                    <path
                      key={path.color}
                      d={path.d}
                      fill="none"
                      stroke={path.color}
                      strokeWidth={path.width}
                      strokeLinejoin="round"
                      strokeLinecap="round"
                      vectorEffect="non-scaling-stroke"
                    />
                  ))}
                </svg>
                <div className="absolute inset-0 flex">
                  {stats.columns.map((column, index) => (
                    <HoverTip
                      key={index}
                      tip={column.tip}
                      className="relative h-full min-w-0 flex-1 cursor-default before:pointer-events-none before:absolute before:inset-y-0 before:left-1/2 before:w-px before:bg-line-check before:opacity-0 before:content-[''] hover:before:opacity-100"
                    />
                  ))}
                </div>
              </div>
              <div className="mt-1.5 flex text-[11px] leading-[1.2] text-subtle">
                {stats.columns.map((column, index) => (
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
          <h3 className="text-ui-title">По агентам</h3>
          <div className="mt-3 flex flex-col gap-3">
            {stats.agents.map((agent) => (
              <div key={agent.name}>
                <div className="flex items-center gap-1.5 text-ui-row">
                  <span
                    className="size-2 shrink-0 rounded-[2px]"
                    style={{ backgroundColor: agent.color }}
                  />
                  <span className="min-w-0 flex-1 truncate">{agent.name}</span>
                  <span className="text-subtle tabular-nums">
                    {agent.value}
                  </span>
                </div>
                <div className="mt-[5px] h-1 rounded-[2px] bg-line">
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
      <div className="mt-2.5 grid grid-cols-2 items-stretch gap-2.5">
        <article className="min-w-0 rounded-lg border border-line bg-surface px-4 py-3.5">
          <div className="flex items-baseline gap-2">
            <h3 className="text-ui-title">По моделям</h3>
            <span className="text-ui-meta font-normal text-subtle">
              {stats.totalLabel}
            </span>
          </div>
          <div className="mt-3 flex flex-col gap-3">
            {stats.models.map((model) => (
              <div key={model.name}>
                <div className="flex items-center gap-1.5 text-ui-row">
                  {model.auto && <Icon name="quick-actions" size="md" />}
                  <span
                    className={cn(
                      "min-w-0 flex-1 truncate",
                      model.auto ? "text-accent-ink" : "text-ink"
                    )}
                  >
                    {model.name}
                  </span>
                  <span className="text-subtle tabular-nums">
                    {model.value}
                  </span>
                </div>
                {model.auto ? (
                  <>
                    <div
                      className="mt-[5px] flex h-1 gap-0.5"
                      style={{ width: `${model.percent}%` }}
                    >
                      {model.split.map((part) => (
                        <HoverTip
                          key={part.name}
                          tip={part.tip}
                          className="h-1 min-w-0.5 rounded-[2px]"
                          style={{
                            flex: part.flex,
                            backgroundColor: part.color,
                          }}
                        />
                      ))}
                    </div>
                    <p className="mt-[5px] text-ui-meta font-normal text-subtle">
                      {model.caption}
                    </p>
                  </>
                ) : (
                  <div className="mt-[5px] h-1 rounded-[2px] bg-line">
                    <span
                      className="block h-1 rounded-[2px] bg-[#8282DE]"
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
            <h3 className="text-ui-title">Запуски агентов</h3>
            <span className="text-ui-meta font-normal text-subtle">
              {stats.runsLabel}
            </span>
          </div>
          <div className="mt-3.5 flex h-1.5 gap-0.5">
            {stats.runParts.map((part) => (
              <span
                key={part.kind}
                className="h-1.5 rounded-[2px]"
                style={{ width: part.width, backgroundColor: part.color }}
              />
            ))}
          </div>
          <div className="mt-2 flex gap-3 text-ui-meta font-normal text-ink">
            {stats.runParts.map((part) => (
              <span
                key={part.kind}
                className="inline-flex items-center gap-[5px] whitespace-nowrap"
              >
                {part.kind === "ok" && (
                  <Icon name="check" size="md" className="text-[#15803D]" />
                )}
                {part.kind === "error" && (
                  <Icon name="circle-alert" size="sm" className="text-danger" />
                )}
                {part.kind === "stopped" && (
                  <span className="mx-0.5 size-2 rounded-[2px] bg-faint" />
                )}
                {part.name}{" "}
                <span className="text-subtle tabular-nums">{part.value}</span>
              </span>
            ))}
          </div>
          <div className="mt-3.5 mb-1.5 h-px bg-line" />
          {stats.runFacts.map((fact) => (
            <div
              key={fact.label}
              className="flex h-7 items-baseline gap-2 text-ui-row"
            >
              <span className="shrink-0 text-subtle">{fact.label}</span>
              <span className="min-w-0 flex-1 truncate text-right tabular-nums">
                {fact.value}
              </span>
            </div>
          ))}
        </article>
      </div>
    </section>
  );
}
