import type { Route } from "next";

import { DRAFT_GRAPH_ID, type Graph } from "@/features/graphs/model";
import { describeGraphShape, summarizeGraph } from "@/features/graphs/summary";
import type { LibrarySource } from "@/features/library/model";
import { getModelOption } from "@/features/models/catalog";
import {
  DEFAULT_ASSISTANT_CONFIG,
  type Preset,
} from "@/features/presets/model";
import { formatParameter } from "@/lib/format";

const NEUTRAL_AVATAR = { color: "#66645E", tint: "#EFEDE6" };

/** Откуда взять основу: раздел библиотеки и id в нём. */
export type CreateBase = { source: LibrarySource; id: string };

export type CreateRequest = {
  base: CreateBase | null;
  name: string;
  description: string;
};

const LIBRARY_SOURCES: readonly LibrarySource[] = [
  "mine",
  "templates",
  "public",
];

function isLibrarySource(value: string): value is LibrarySource {
  return LIBRARY_SOURCES.some((source) => source === value);
}

/** Имя по умолчанию: имя основы, у своей — с пометкой копии. */
export function defaultName(
  kind: "graph" | "preset",
  base: { name: string; source: LibrarySource } | null
): string {
  if (!base) return kind === "graph" ? "Новый агент" : "Новый пресет";
  return base.source === "mine" ? `${base.name} (копия)` : base.name;
}

/** Адрес черновика: «/graphs/new?source=templates&base=…&name=…». */
export function draftHref({
  base,
  name,
  description,
}: CreateRequest): Route<`/graphs/${string}`> {
  const params = new URLSearchParams({ name });
  if (description) params.set("description", description);
  if (base) {
    params.set("source", base.source);
    params.set("base", base.id);
  }
  return `/graphs/${DRAFT_GRAPH_ID}?${params.toString()}`;
}

export function parseDraftParams(
  params: Pick<URLSearchParams, "get">
): CreateRequest {
  const source = params.get("source");
  const id = params.get("base");
  return {
    base: source && id && isLibrarySource(source) ? { source, id } : null,
    name: params.get("name")?.trim() || defaultName("graph", null),
    description: params.get("description")?.trim() ?? "",
  };
}

function initialOf(name: string): string {
  return name.charAt(0).toUpperCase();
}

/** Черновик из основы: та же схема, своё имя, без версий и запусков. */
export function toDraftGraph(
  base: Graph,
  { name, description }: Pick<CreateRequest, "name" | "description">
): Graph {
  return {
    ...base,
    id: DRAFT_GRAPH_ID,
    name,
    initial: initialOf(name),
    settings: {
      ...base.settings,
      description: description || base.settings.description,
      visibility: "private",
    },
    versions: [],
  };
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

/** Что окажется в новом агенте или пресете: список в окне создания. */
export type CopySummary = { title: string; lines: string[]; note: string };

const INDEPENDENT_COPY = "Копия независима: правки шаблона её не меняют";

export function graphCopySummary(base: Graph | null): CopySummary {
  if (!base) {
    return {
      title: "Начнёте с",
      lines: ["Пустой холст со входом и выходом"],
      note: "Агентов, этапы и проверки добавите на холсте",
    };
  }
  const stages = base.stages.map((stage) => stage.name.toLowerCase());
  return {
    title: `Будет скопировано из «${base.name}»`,
    lines: [
      ...(stages.length > 0 ? [`Этапы: ${stages.join(", ")}`] : []),
      `${describeGraphShape(summarizeGraph(base))} с их пресетами`,
      "Настройки графа и проверки",
    ],
    note: `${INDEPENDENT_COPY}. Запуски, источники и ключи интеграций не копируются`,
  };
}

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
