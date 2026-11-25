"use client";

import { useQuery } from "@tanstack/react-query";

import { profileQueries } from "@/features/profile/api";
import { ProfileTabs } from "@/features/profile/components/profile-tabs";
import { useProfileStore } from "@/features/profile/store";

const PERIODS = [
  { value: "days", label: "30 дней" },
  { value: "months", label: "12 месяцев" },
] as const;

/**
 * Счётчики, списки агентов, моделей и запусков.
 * Линии, спарклайны и чужие цвета отложены: в токене есть только accent и fill.
 */
export function ProfileStats() {
  const period = useProfileStore((state) => state.period);
  const setPeriod = useProfileStore((state) => state.setPeriod);
  const { data } = useQuery(profileQueries.statistics());
  const stats = data?.[period];
  if (!stats) return null;

  return (
    <section aria-label="Статистика">
      <div className="mb-2 flex items-center gap-2">
        <h2 className="min-w-0 flex-1 text-ui-meta text-subtle-foreground">
          Статистика
        </h2>
        <ProfileTabs
          label="Период статистики"
          value={period}
          options={PERIODS}
          onChange={setPeriod}
        />
      </div>
      <div className="grid grid-cols-4 gap-2">
        {stats.kpis.map((kpi) => (
          <article
            key={kpi.label}
            className="min-w-0 rounded-xl border border-border bg-surface p-3"
          >
            <div className="text-ui-meta text-subtle-foreground">
              {kpi.label}
            </div>
            <div className="mt-0.5 flex items-baseline gap-1.5">
              <span className="text-ui-title text-ink tabular-nums">
                {kpi.value}
              </span>
              <span className="text-ui-meta text-subtle-foreground">
                {kpi.delta}
              </span>
            </div>
          </article>
        ))}
      </div>
      <div className="mt-2 grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-2">
        <article className="min-w-0 rounded-xl border border-border bg-surface p-4">
          <div className="flex items-baseline gap-2">
            <h3 className="text-ui-title text-ink">Токены</h3>
            <span className="text-ui-meta text-subtle-foreground">
              {stats.totalLabel}
            </span>
          </div>
          <p className="mt-2 text-ui-meta text-muted-foreground">
            {stats.series.map((item) => item.name).join(" · ")}
          </p>
        </article>
        <article className="min-w-0 rounded-xl border border-border bg-surface p-4">
          <h3 className="text-ui-title text-ink">По агентам</h3>
          <ul className="mt-3 flex flex-col gap-3">
            {stats.agents.map((agent) => (
              <li
                key={agent.name}
                className="flex items-baseline gap-2 text-ui-row text-ink"
              >
                <span className="min-w-0 flex-1 truncate">{agent.name}</span>
                <span className="text-subtle-foreground tabular-nums">
                  {agent.value}
                </span>
              </li>
            ))}
          </ul>
        </article>
      </div>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <article className="min-w-0 rounded-xl border border-border bg-surface p-4">
          <div className="flex items-baseline gap-2">
            <h3 className="text-ui-title text-ink">По моделям</h3>
            <span className="text-ui-meta text-subtle-foreground">
              {stats.totalLabel}
            </span>
          </div>
          <ul className="mt-3 flex flex-col gap-3">
            {stats.models.map((model) => (
              <li key={model.name}>
                <div className="flex items-baseline gap-2 text-ui-row">
                  <span
                    className={
                      model.auto
                        ? "min-w-0 flex-1 truncate text-link"
                        : "min-w-0 flex-1 truncate text-ink"
                    }
                  >
                    {model.name}
                  </span>
                  <span className="text-subtle-foreground tabular-nums">
                    {model.value}
                  </span>
                </div>
                {model.auto ? (
                  <p className="mt-1 text-ui-meta text-subtle-foreground">
                    {model.caption}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        </article>
        <article className="min-w-0 rounded-xl border border-border bg-surface p-4">
          <div className="flex items-baseline gap-2">
            <h3 className="text-ui-title text-ink">Запуски агентов</h3>
            <span className="text-ui-meta text-subtle-foreground">
              {stats.runsLabel}
            </span>
          </div>
          <ul className="mt-3 flex flex-col gap-2">
            {stats.runParts.map((part) => (
              <li
                key={part.name}
                className="flex items-baseline gap-2 text-ui-meta text-ink"
              >
                <span className="min-w-0 flex-1">{part.name}</span>
                <span className="text-subtle-foreground tabular-nums">
                  {part.value}
                </span>
              </li>
            ))}
          </ul>
          <div className="my-3 border-t border-separator" />
          <dl>
            {stats.runFacts.map((fact) => (
              <div
                key={fact.label}
                className="flex items-baseline gap-2 py-1 text-ui-row"
              >
                <dt className="text-subtle-foreground">{fact.label}</dt>
                <dd className="min-w-0 flex-1 truncate text-right text-ink tabular-nums">
                  {fact.value}
                </dd>
              </div>
            ))}
          </dl>
        </article>
      </div>
    </section>
  );
}
