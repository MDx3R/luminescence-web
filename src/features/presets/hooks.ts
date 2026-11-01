"use client";

import { createPreset, defaultName } from "@/features/library/create";
import { useAddPreset, useUpdatePreset } from "@/features/presets/api";
import type { AssistantConfig, Preset } from "@/features/presets/model";
import { usePresetPanelsStore } from "@/stores/presets";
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

/** Копия пресета в «Мои пресеты»: открывается в редакторе справа. */
export function useCopyPreset() {
  const addPreset = useAddPreset();
  const openPreset = usePresetPanelsStore((state) => state.openPreset);
  const showToast = useToastStore((state) => state.showToast);
  return (base: Preset, name: string, message: string) => {
    const id = crypto.randomUUID();
    addPreset(createPreset(base, { id, name, description: "" }));
    openPreset(id);
    showToast(message);
  };
}

/** «Дублировать» своего пресета: копия с пометкой в имени. */
export function useDuplicatePreset() {
  const copyPreset = useCopyPreset();
  return (preset: Preset) =>
    copyPreset(
      preset,
      defaultName("preset", { name: preset.name, source: "mine" }),
      `Создана копия «${preset.name}»`
    );
}
