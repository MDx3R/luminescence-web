import type { LibrarySource } from "@/features/library/model";
import { getModelOption } from "@/features/models/catalog";
import {
  DEFAULT_ASSISTANT_CONFIG,
  type Preset,
} from "@/features/presets/model";
import { NEUTRAL_AVATAR } from "@/lib/avatar";
import { formatParameter } from "@/lib/format";

/** Имя по умолчанию: имя основы, у своей — с пометкой копии. */
export function defaultName(
  base: { name: string; source: LibrarySource } | null
): string {
  if (!base) return "Новый пресет";
  return base.source === "mine" ? `${base.name} (копия)` : base.name;
}

function initialOf(name: string): string {
  return name.charAt(0).toUpperCase();
}

/** Копия пресета или пустой пресет; новый отмечен в списках. */
export function createPreset(
  base: Preset | null,
  { id, name, description }: { id: string; name: string; description: string }
): Preset {
  if (!base) {
    return {
      id,
      name,
      role: description || "Без описания",
      initial: initialOf(name),
      avatar: NEUTRAL_AVATAR,
      category: "Общие",
      model: "auto",
      config: DEFAULT_ASSISTANT_CONFIG,
      isNew: true,
    };
  }
  return {
    ...base,
    id,
    name,
    role: description || base.role,
    initial: initialOf(name),
    isDefault: false,
    publication: undefined,
    isNew: true,
  };
}

/** Что окажется в новом пресете: список в окне создания. */
export type CopySummary = { title: string; lines: string[]; note: string };

const INDEPENDENT_COPY = "Копия независима: правки шаблона её не меняют";

function modelLine(preset: Pick<Preset, "model" | "config">): string {
  return `Модель ${getModelOption(preset.model).shortName} · температура ${formatParameter(preset.config.temperature)}`;
}

export function presetCopySummary(base: Preset | null): CopySummary {
  if (!base) {
    return {
      title: "Начнёте с",
      lines: [
        modelLine({ model: "auto", config: DEFAULT_ASSISTANT_CONFIG }),
        "Пустой системный промпт",
        "Без инструментов",
      ],
      note: "Промпт, модель и инструменты настроите после создания",
    };
  }
  const { tools } = base.config;
  return {
    title: `Будет скопировано из «${base.name}»`,
    lines: [
      base.promptHidden
        ? "Системный промпт · скрыт автором"
        : "Системный промпт",
      modelLine(base),
      tools.length > 0
        ? `Инструменты: ${tools.join(", ")}`
        : "Без инструментов",
      `Категория: ${base.category}`,
    ],
    note: INDEPENDENT_COPY,
  };
}
