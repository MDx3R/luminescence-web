import type { Preset } from "@/features/presets/model";

/**
 * «Недавние» в меню оркестратора чата, как в макете: аналитик литературы,
 * универсальный и методолог. Выбранный агент встаёт первым.
 */
const RECENT_PRESET_IDS = [
  "literature-analyst",
  "universal-assistant",
  "methodologist",
];

export type PresetMenuGroup = {
  title: string;
  presets: Preset[];
};

/**
 * Группы меню оркестратора. Пустой запрос: «Недавние» и категории остальных.
 * Запрос: одна группа «Найдено», по имени, роли и категории.
 */
export function groupOrchestratorPresets(
  presets: Preset[],
  selectedId: string,
  query: string,
  labelOf: (preset: Preset) => string = (preset) => preset.name
): PresetMenuGroup[] {
  const needle = query.trim().toLowerCase();
  if (needle) {
    const found = presets.filter((preset) =>
      `${labelOf(preset)} ${preset.name} ${preset.role} ${preset.category}`
        .toLowerCase()
        .includes(needle)
    );
    return found.length === 0
      ? []
      : [{ title: `Найдено · ${found.length}`, presets: found }];
  }

  const byId = new Map(presets.map((preset) => [preset.id, preset]));
  const selected = byId.get(selectedId);
  const recentIds = [
    ...(selected ? [selected.id] : []),
    ...RECENT_PRESET_IDS.filter((id) => id !== selected?.id),
  ].slice(0, 3);
  const recent = recentIds.flatMap((id) => {
    const preset = byId.get(id);
    return preset ? [preset] : [];
  });
  const recentIdsSet = new Set(recent.map((preset) => preset.id));

  const categories: string[] = [];
  for (const preset of presets) {
    if (recentIdsSet.has(preset.id)) continue;
    const category = preset.category || "Другие";
    if (!categories.includes(category)) categories.push(category);
  }

  return [
    { title: "Недавние", presets: recent },
    ...categories.map((title) => ({
      title,
      presets: presets.filter(
        (preset) =>
          !recentIdsSet.has(preset.id) &&
          (preset.category || "Другие") === title
      ),
    })),
  ].filter((group) => group.presets.length > 0);
}
