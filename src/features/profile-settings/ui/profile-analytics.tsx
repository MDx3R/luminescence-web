"use client";

import { useQuery } from "@tanstack/react-query";

import { accountQueries, type ProfilePeriod } from "@/entities/account";
import { useProfileSettingsStore } from "@/features/profile-settings/model/store";
import { cn } from "@/shared/lib/utils";
import { Activity } from "@/shared/ui/activity";
import { Chart, ChartBars, ChartCard, ChartKpis } from "@/shared/ui/chart";
import { Icon } from "@/shared/ui/icon";
import { SegmentedControl } from "@/shared/ui/segmented-control";

const PERIOD_OPTIONS: readonly { value: ProfilePeriod; label: string }[] = [
  { value: "days", label: "30 дней" },
  { value: "months", label: "12 месяцев" },
];

export interface ProfileAnalyticsProps {
  className?: string;
}

/**
 * Правая колонка профиля (`Profile.dc.html`):
 * полноширинная теплокарта `Activity` (`act-cell: 11px`) и одновременный
 * вертикальный стек всех трёх блоков `Chart` (KPI, токены+агенты, модели+запуски)
 * с переключением периода «30 дней» / «12 месяцев».
 */
export function ProfileAnalytics({ className }: ProfileAnalyticsProps) {
  const { data: activity } = useQuery(accountQueries.activity());
  const { data: statisticsBundle } = useQuery(accountQueries.statistics());

  const period = useProfileSettingsStore((state) => state.period);
  const setPeriod = useProfileSettingsStore((state) => state.setPeriod);

  const stats = statisticsBundle?.[period];

  return (
    <div
      className={cn("flex min-w-0 flex-col gap-[var(--space-6)]", className)}
    >
      {activity ? (
        <section
          aria-label="Активность"
          className="flex flex-col gap-[var(--space-2)]"
        >
          <div className="flex items-center justify-between gap-[var(--space-2)] text-[length:var(--text-xs)] leading-[var(--leading-snug)] font-medium text-subtle">
            <span>Активность</span>
            <span className="font-normal">{activity.summary}</span>
          </div>
          <Activity
            full
            ariaLabel="Активность за год"
            days={activity.days}
            months={activity.months}
            cells={activity.cells}
            lessLabel="Меньше"
            moreLabel="Больше"
          />
        </section>
      ) : null}

      {stats ? (
        <section
          aria-label="Статистика"
          className="flex flex-col gap-[var(--space-2)]"
        >
          <div className="flex items-center justify-between gap-[var(--space-2)] text-[length:var(--text-xs)] leading-[var(--leading-snug)] font-medium text-subtle">
            <span>Статистика</span>
            <SegmentedControl
              label="Период статистики"
              autoWidth
              options={PERIOD_OPTIONS}
              value={period}
              onValueChange={setPeriod}
            />
          </div>

          <Chart>
            <ChartKpis items={stats.kpis} />

            <div className="grid grid-cols-[minmax(0,1fr)_calc(var(--popover-w)+var(--space-3))] gap-[var(--space-2-5)]">
              <ChartCard title="Токены" headerRight={stats.totalLabel}>
                <div className="mt-[var(--space-2)] flex flex-wrap gap-x-[var(--space-3)] gap-y-[var(--space-1)] text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-muted">
                  {stats.series.map((item) => (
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
                  <div className="relative h-[var(--chart-h)] w-[var(--tile-52)] text-left text-[length:var(--text-2xs)] text-subtle">
                    {stats.ticks.map((tick) => (
                      <span
                        key={tick.label}
                        className="absolute left-0 translate-y-1/2"
                        style={{ bottom: tick.yPercent }}
                      >
                        {tick.label}
                      </span>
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
                        aria-hidden="true"
                        className="absolute inset-0 size-full overflow-visible"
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
                          />
                        ))}
                      </svg>
                    </div>
                    <div className="mt-[var(--space-1-5)] flex text-[length:var(--text-2xs)] text-subtle">
                      {stats.columns.map((column, index) => (
                        <span
                          key={index}
                          className="min-w-0 flex-1 overflow-visible text-center whitespace-nowrap"
                        >
                          {column.axis}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </ChartCard>

              <ChartCard title="По агентам">
                <ChartBars
                  items={stats.agents.map((agent) => ({
                    name: agent.name,
                    value: agent.value,
                    percent: agent.percent,
                    color: agent.color,
                    swatch: agent.color,
                  }))}
                />
              </ChartCard>
            </div>

            <div className="grid grid-cols-2 gap-[var(--space-2-5)]">
              <ChartCard title="По моделям" headerRight={stats.totalLabel}>
                <ChartBars
                  items={stats.models.map((model) => ({
                    name: model.name,
                    auto: model.auto,
                    value: model.value,
                    percent: model.percent,
                    split: model.auto ? model.split : undefined,
                    caption: model.auto ? model.caption : undefined,
                  }))}
                />
              </ChartCard>

              <ChartCard title="Запуски агентов" headerRight={stats.runsLabel}>
                <div className="mt-[var(--space-3)] flex h-[var(--space-1-5)] gap-[var(--space-0-5)]">
                  {stats.runParts.map((part) => (
                    <span
                      key={part.kind}
                      className="block h-full rounded-2xs"
                      style={{
                        width: part.width,
                        backgroundColor: part.color,
                      }}
                    />
                  ))}
                </div>
                <div className="mt-[var(--space-2)] flex flex-wrap gap-[var(--space-3)] text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-ink-body">
                  {stats.runParts.map((part) => (
                    <span
                      key={part.kind}
                      className="inline-flex items-center gap-[var(--space-1)] whitespace-nowrap"
                    >
                      {part.kind === "ok" ? (
                        <Icon name="check" size="sm" className="text-csv" />
                      ) : null}
                      {part.kind === "error" ? (
                        <Icon
                          name="circle-alert"
                          size="sm"
                          className="text-danger"
                        />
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
                {stats.runFacts.map((fact) => (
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
          </Chart>
        </section>
      ) : null}
    </div>
  );
}
