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

/** Разделы, которые приходят каталогом, а не из ваших списков. */
export type CatalogSource = Exclude<LibrarySource, "mine">;

/** Кто опубликовал и сколько раз скопировали; у своего автора нет. */
export type Authorship = {
  /** null — ваш пресет. */
  author: string | null;
  copies: number;
};

export type LibraryPreset = Authorship & {
  preset: Preset;
};

/** Шаблоны и общедоступное: то, чего нет среди ваших пресетов. */
export type LibraryCatalog = {
  presets: LibraryPreset[];
};

export const LIBRARY_AUTHOR = "Luminescence";
