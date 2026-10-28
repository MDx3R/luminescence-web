"use client";

import { useUpdatePreset } from "@/features/presets/api";
import type { AssistantConfig, Preset } from "@/features/presets/model";
import { useToastStore } from "@/stores/toast";

/** Убирает карточку пресета из библиотеки; сам пресет остаётся у вас. */
export function useUnpublishPreset() {
  const updatePreset = useUpdatePreset();
  const showToast = useToastStore((state) => state.showToast);
  return (preset: Preset) => {
    updatePreset(preset.id, (current) => ({
      ...current,
      publication: undefined,
    }));
    showToast(`«${preset.name}» снят с публикации`);
  };
}

/** Правка пресета в редакторе: поля пресета и его настроек ассистента. */
export function usePresetUpdate(presetId: string) {
  const updatePreset = useUpdatePreset();
  return (patch: Partial<Omit<Preset, "config">>) =>
    updatePreset(presetId, (preset) => ({ ...preset, ...patch }));
}

export function usePresetConfigUpdate(presetId: string) {
  const updatePreset = useUpdatePreset();
  return (patch: Partial<AssistantConfig>) =>
    updatePreset(presetId, (preset) => ({
      ...preset,
      config: { ...preset.config, ...patch },
    }));
}
