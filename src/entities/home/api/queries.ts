import { queryOptions } from "@tanstack/react-query";

import { buildMockHomeFeed } from "@/entities/home/api/mocks/home";
import type { HomeFeed } from "@/entities/home/model/types";
import { respond } from "@/shared/api/respond";

function fetchHomeFeed(): Promise<HomeFeed> {
  return respond(buildMockHomeFeed());
}

export const homeQueries = {
  all: () => ["home"] as const,
  feed: () =>
    queryOptions({
      queryKey: [...homeQueries.all(), "feed"],
      queryFn: fetchHomeFeed,
    }),
};
