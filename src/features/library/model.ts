import type { Graph } from "@/features/graphs/model";
import type { Preset } from "@/features/presets/model";

/** Разделы библиотеки: свои, шаблоны Luminescence и опубликованные людьми. */
export type LibrarySource = "mine" | "templates" | "public";

export const LIBRARY_SOURCE_LABEL: Record<LibrarySource, string> = {
  mine: "Мои",
  templates: "Шаблоны",
  public: "Общедоступные",
};

export function isLibrarySource(value: unknown): value is LibrarySource {
  return (
    typeof value === "string" && Object.hasOwn(LIBRARY_SOURCE_LABEL, value)
  );
}

/** Что создаётся в окне «Новый агент / Новый пресет». */
export type CreateKind = "graph" | "preset";

/** Разделы, которые приходят каталогом, а не из ваших списков. */
export type CatalogSource = Exclude<LibrarySource, "mine">;

export type LibraryType = "all" | "graphs" | "presets";

/** Кто опубликовал и сколько раз скопировали; у своего автора нет. */
export type Authorship = {
  /** null — ваш агент или пресет. */
  author: string | null;
  copies: number;
};

export type LibraryPreset = Authorship & {
  kind: "preset";
  preset: Preset;
};

/** Агент в интерфейсе — это граф. */
export type LibraryGraph = Authorship & {
  kind: "graph";
  graph: Graph;
};

export type LibraryItem = LibraryGraph | LibraryPreset;

/** Шаблоны и общедоступное: то, чего нет среди ваших агентов и пресетов. */
export type LibraryCatalog = {
  graphs: LibraryGraph[];
  presets: LibraryPreset[];
};

export const LIBRARY_AUTHOR = "Luminescence";
