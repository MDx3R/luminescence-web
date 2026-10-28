import { create } from "zustand";

type PresetPanelsState = {
  /** Пресет в панели справа; null — панель закрыта. */
  editingId: string | null;
  /** Пресет в окне публикации; null — окно закрыто. */
  publishingId: string | null;
  openPreset: (presetId: string) => void;
  closePreset: () => void;
  openPublish: (presetId: string) => void;
  closePublish: () => void;
};

/**
 * Редактор пресета и окно публикации: их открывают сайдбар, меню
 * и библиотека, а живут они в каркасе приложения рядом с любым экраном.
 */
export const usePresetPanelsStore = create<PresetPanelsState>()((set) => ({
  editingId: null,
  publishingId: null,
  openPreset: (presetId) => set({ editingId: presetId }),
  closePreset: () => set({ editingId: null }),
  openPublish: (presetId) => set({ publishingId: presetId }),
  closePublish: () => set({ publishingId: null }),
}));
