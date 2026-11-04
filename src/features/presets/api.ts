import { queryOptions, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";

import type { Preset } from "@/features/presets/model";
import { type PresetUsage, presetUsage } from "@/features/presets/usage";
import { removeFromCachedList } from "@/lib/cached-list";
import { CHAT_TRANSCRIPTS } from "@/mocks/chats";
import { GRAPHS } from "@/mocks/graphs";
import { PRESETS } from "@/mocks/presets";
import { respond } from "@/mocks/respond";

function fetchPresets(): Promise<Preset[]> {
  return respond(PRESETS);
}

function fetchPresetUsage(presetId: string): Promise<PresetUsage> {
  return respond(presetUsage(presetId, GRAPHS, CHAT_TRANSCRIPTS));
}

export const presetQueries = {
  all: () => ["presets"] as const,
  list: () =>
    queryOptions({
      queryKey: [...presetQueries.all(), "list"],
      queryFn: fetchPresets,
    }),
  usage: (presetId: string) =>
    queryOptions({
      queryKey: [...presetQueries.all(), "usage", presetId],
      queryFn: () => fetchPresetUsage(presetId),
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

/** Пресет по умолчанию для новых чатов: такой пресет всегда один. */
export function useSetDefaultPreset() {
  const queryClient = useQueryClient();
  return useCallback(
    (presetId: string) =>
      queryClient.setQueryData(presetQueries.list().queryKey, (presets) =>
        presets?.map((preset) => ({
          ...preset,
          isDefault: preset.id === presetId,
        }))
      ),
    [queryClient]
  );
}

/** Убирает пресет; возвращает функцию, которая вернёт его на место. */
export function useRemovePreset() {
  const queryClient = useQueryClient();
  return useCallback(
    (presetId: string) =>
      removeFromCachedList(
        queryClient,
        presetQueries.list().queryKey,
        presetId
      ),
    [queryClient]
  );
}
