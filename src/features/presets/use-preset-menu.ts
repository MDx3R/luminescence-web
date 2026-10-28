"use client";

import type { ContextMenuEntry } from "@/components/ui/context-menu";
import { draftChatHref } from "@/features/chats/draft";
import { useCopyPreset } from "@/features/library/hooks";
import { useRemovePreset, useSetDefaultPreset } from "@/features/presets/api";
import { useUnpublishPreset } from "@/features/presets/hooks";
import { type Preset, portablePreset } from "@/features/presets/model";
import { useRemoveWithUndo } from "@/features/workspace/use-remove-with-undo";
import { downloadJson } from "@/lib/download";
import { usePresetPanelsStore } from "@/stores/presets";
import { useToastStore } from "@/stores/toast";

/** Пункты меню пресета в сайдбаре. */
export function usePresetMenu(preset: Preset): ContextMenuEntry[] {
  const copyPreset = useCopyPreset();
  const setDefaultPreset = useSetDefaultPreset();
  const removePreset = useRemovePreset();
  const unpublishPreset = useUnpublishPreset();
  const removeWithUndo = useRemoveWithUndo();
  const showToast = useToastStore((state) => state.showToast);
  const openPreset = usePresetPanelsStore((state) => state.openPreset);
  const openPublish = usePresetPanelsStore((state) => state.openPublish);
  const editingId = usePresetPanelsStore((state) => state.editingId);
  const closePreset = usePresetPanelsStore((state) => state.closePreset);
  const { publication } = preset;

  return [
    { kind: "action", label: "Открыть", onSelect: () => openPreset(preset.id) },
    {
      kind: "link",
      label: "Новый чат с пресетом",
      href: draftChatHref(preset.id),
    },
    {
      kind: "action",
      label: "Сделать по умолчанию",
      hint: preset.isDefault ? "уже" : undefined,
      disabled: preset.isDefault,
      onSelect: () => {
        setDefaultPreset(preset.id);
        showToast(`«${preset.name}» — пресет по умолчанию для новых чатов`);
      },
    },
    {
      kind: "action",
      label: "Дублировать",
      onSelect: () =>
        copyPreset(
          preset,
          `${preset.name} (копия)`,
          `Создана копия «${preset.name}»`
        ),
    },
    { kind: "separator", id: "publication" },
    {
      kind: "action",
      label: publication
        ? "Настройки публикации…"
        : "Опубликовать в библиотеке…",
      onSelect: () => openPublish(preset.id),
    },
    ...(publication
      ? [
          {
            kind: "action",
            label: "Снять с публикации",
            onSelect: () => unpublishPreset(preset),
          } satisfies ContextMenuEntry,
        ]
      : []),
    {
      kind: "action",
      label: "Экспорт",
      // Промпт скрыл автор: в файле он стал бы виден.
      hint: preset.promptHidden ? "промпт скрыт" : ".json",
      disabled: preset.promptHidden,
      onSelect: () => downloadJson(preset.name, portablePreset(preset)),
    },
    { kind: "separator", id: "danger" },
    {
      kind: "action",
      label: "Удалить пресет",
      danger: true,
      // Новым чатам нужен пресет по умолчанию: сначала выберите другой.
      hint: preset.isDefault ? "по умолчанию" : undefined,
      disabled: preset.isDefault,
      onSelect: () => {
        if (editingId === preset.id) closePreset();
        removeWithUndo({
          remove: () => removePreset(preset.id),
          message: `Пресет «${preset.name}» удалён · агенты, созданные из него, не меняются`,
        });
      },
    },
  ];
}
