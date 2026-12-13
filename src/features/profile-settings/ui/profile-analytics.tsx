"use client";

import { useQuery } from "@tanstack/react-query";

import { accountQueries, type ProfilePeriod } from "@/entities/account";
import {
  useProfileSettingsStore,
  type ProfileUsageTab,
} from "@/features/profile-settings/model/store";
import { cn } from "@/shared/lib/utils";
import { Activity } from "@/shared/ui/activity";
import { Chart, ChartKpis, ChartModels, ChartTokens } from "@/shared/ui/chart";
import { SegmentedControl } from "@/shared/ui/segmented-control";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/shared/ui/tabs";

const PERIOD_OPTIONS: readonly { value: ProfilePeriod; label: string }[] = [
  { value: "days", label: "30 дней" },
  { value: "months", label: "12 месяцев" },
];

function isProfileUsageTab(value: unknown): value is ProfileUsageTab {
  return value === "kpis" || value === "tokens" || value === "models";
}

export interface ProfileAnalyticsProps {
  className?: string;
}

/**
 * Правая колонка профиля: полноширинная теплокарта `Activity` (`act-cell: 11px`)
 * и вкладки статистики `Chart` (`kpis`, `tokens`, `models`) за 30 дней или 12 месяцев.
 */
export function ProfileAnalytics({ className }: ProfileAnalyticsProps) {
  const { data: activity } = useQuery(accountQueries.activity());
  const { data: statisticsBundle } = useQuery(accountQueries.statistics());

  const activeTab = useProfileSettingsStore((state) => state.activeTab);
  const setActiveTab = useProfileSettingsStore((state) => state.setActiveTab);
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
          className="flex flex-col gap-[var(--space-2-5)]"
        >
          <div className="flex items-baseline justify-between gap-[var(--space-2)]">
            <h2 className="m-0 text-[length:var(--text-base)] font-semibold text-ink">
              Активность
            </h2>
            <span className="text-[length:var(--text-xs)] text-subtle">
              {activity.summary}
            </span>
          </div>
          <Activity
            full
            ariaLabel="Активность за год"
            days={activity.days}
            months={activity.months}
            cells={activity.cells}
          />
        </section>
      ) : null}

      {stats ? (
        <section
          aria-label="Статистика"
          className="flex flex-col gap-[var(--space-3)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-[var(--space-3)]">
            <h2 className="m-0 text-[length:var(--text-base)] font-semibold text-ink">
              Статистика
            </h2>
            <SegmentedControl
              label="Период статистики"
              options={PERIOD_OPTIONS}
              value={period}
              onValueChange={setPeriod}
            />
          </div>

          <Tabs
            value={activeTab}
            onValueChange={(value) => {
              if (isProfileUsageTab(value)) {
                setActiveTab(value);
              }
            }}
          >
            <TabsList variant="underline">
              <TabsTab value="kpis">Сводка</TabsTab>
              <TabsTab value="tokens">Токены</TabsTab>
              <TabsTab value="models">Модели и запуски</TabsTab>
            </TabsList>

            <TabsPanel value="kpis" className="pt-[var(--space-3)]">
              <Chart>
                <ChartKpis items={stats.kpis} />
              </Chart>
            </TabsPanel>

            <TabsPanel value="tokens" className="pt-[var(--space-3)]">
              <Chart>
                <ChartTokens
                  totalLabel={stats.totalLabel}
                  series={stats.series}
                  ticks={stats.ticks}
                  paths={stats.paths}
                  columns={stats.columns}
                  agents={stats.agents.map((agent) => ({
                    name: agent.name,
                    value: agent.value,
                    percent: agent.percent,
                    color: agent.color,
                    swatch: agent.color,
                  }))}
                />
              </Chart>
            </TabsPanel>

            <TabsPanel value="models" className="pt-[var(--space-3)]">
              <Chart>
                <ChartModels
                  totalLabel={stats.totalLabel}
                  models={stats.models}
                  runsLabel={stats.runsLabel}
                  runParts={stats.runParts}
                  runFacts={stats.runFacts}
                />
              </Chart>
            </TabsPanel>
          </Tabs>
        </section>
      ) : null}
    </div>
  );
}
