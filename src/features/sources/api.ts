import { queryOptions } from "@tanstack/react-query";

import type { Source } from "@/features/sources/model";
import { respond } from "@/mocks/respond";
import { SOURCES } from "@/mocks/sources";

export function fetchSources(): Promise<Source[]> {
  return respond(SOURCES);
}

export const sourceQueries = {
  all: () => ["sources"] as const,
  list: () =>
    queryOptions({
      queryKey: [...sourceQueries.all(), "list"],
      queryFn: fetchSources,
    }),
};
