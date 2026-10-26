import { queryOptions } from "@tanstack/react-query";

import type { Preset } from "@/features/presets/model";
import { PRESETS } from "@/mocks/presets";
import { respond } from "@/mocks/respond";

function fetchPresets(): Promise<Preset[]> {
  return respond(PRESETS);
}

export const presetQueries = {
  all: () => ["presets"] as const,
  list: () =>
    queryOptions({
      queryKey: [...presetQueries.all(), "list"],
      queryFn: fetchPresets,
    }),
};
