import { queryOptions, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";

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

/**
 * Добавляет пресет в конец списка. В демо пресеты живут в кэше запросов:
 * сайдбар, меню чата и библиотека видят новый пресет сразу.
 */
export function useAddPreset() {
  const queryClient = useQueryClient();
  return useCallback(
    (preset: Preset) =>
      queryClient.setQueryData(
        presetQueries.list().queryKey,
        (presets) => presets && [...presets, preset]
      ),
    [queryClient]
  );
}

/** Меняет пресет в кэше запросов: например, его публикацию. */
export function useUpdatePreset() {
  const queryClient = useQueryClient();
  return useCallback(
    (presetId: string, update: (preset: Preset) => Preset) =>
      queryClient.setQueryData(presetQueries.list().queryKey, (presets) =>
        presets?.map((preset) =>
          preset.id === presetId ? update(preset) : preset
        )
      ),
    [queryClient]
  );
}
