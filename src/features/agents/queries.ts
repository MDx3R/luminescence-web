import { queryOptions } from "@tanstack/react-query";

import type { Agent } from "@/features/agents/model";
import { AGENTS } from "@/mocks/agents";
import { respond } from "@/mocks/respond";

function fetchAgents(): Promise<Agent[]> {
  return respond(AGENTS);
}

export const agentQueries = {
  all: () => ["agents"] as const,
  list: () =>
    queryOptions({
      queryKey: [...agentQueries.all(), "list"],
      queryFn: fetchAgents,
    }),
};
