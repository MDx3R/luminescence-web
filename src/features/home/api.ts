import { queryOptions } from "@tanstack/react-query";

import type { HomeRun } from "@/features/home/model";
import { HOME_RUNS } from "@/mocks/home-runs";
import { respond } from "@/mocks/respond";

/** Запуски для строк главной: прогресс и подпись шага. */
export function fetchHomeRuns(): Promise<HomeRun[]> {
  return respond(HOME_RUNS);
}

export const homeQueries = {
  all: () => ["home"] as const,
  runs: () =>
    queryOptions({
      queryKey: [...homeQueries.all(), "runs"],
      queryFn: fetchHomeRuns,
    }),
};
