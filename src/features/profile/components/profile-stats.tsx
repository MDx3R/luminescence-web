"use client";

import { useQuery } from "@tanstack/react-query";

import { profileQueries } from "@/features/profile/api";
import {
  ChartKpis,
  ChartModels,
  ChartTokens,
} from "@/features/profile/components/chart";
import { ProfileTabs } from "@/features/profile/components/profile-tabs";
import { type ProfilePeriod } from "@/features/profile/statistics";
import { useProfileStore } from "@/features/profile/store";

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
      <ChartKpis items={stats.kpis} />
      <ChartTokens
        className="mt-2.5"
        totalLabel={stats.totalLabel}
        series={stats.series}
        ticks={stats.ticks}
        paths={stats.paths}
        columns={stats.columns}
        agents={stats.agents}
      />
      <ChartModels
        className="mt-2.5"
        totalLabel={stats.totalLabel}
        models={stats.models}
        runsLabel={stats.runsLabel}
        runParts={stats.runParts}
        runFacts={stats.runFacts}
      />
    </section>
  );
}
