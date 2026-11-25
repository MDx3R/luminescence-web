"use client";

import { useQuery } from "@tanstack/react-query";

import { profileQueries } from "@/features/profile/api";

/** Шапка активности. Сетка клеток отложена: у 11px и четырёх ступеней нет токена. */
export function ProfileActivity() {
  const { data } = useQuery(profileQueries.activity());
  if (!data) return null;

  return (
    <section aria-label="Активность">
      <div className="mb-2 flex items-baseline gap-2">
        <h2 className="min-w-0 flex-1 text-ui-meta text-subtle-foreground">
          Активность
        </h2>
        <span className="text-ui-meta text-subtle-foreground">
          {data.summary}
        </span>
      </div>
      <div className="rounded-xl border border-border bg-surface p-4">
        <div className="flex items-center justify-end gap-2 text-ui-meta text-subtle-foreground">
          <span>Меньше</span>
          <span>Больше</span>
        </div>
      </div>
    </section>
  );
}
