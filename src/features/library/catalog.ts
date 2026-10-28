import type { Graph } from "@/features/graphs/model";
import { describeGraphShape, summarizeGraph } from "@/features/graphs/summary";
import {
  LIBRARY_AUTHOR,
  type LibraryCatalog,
  type LibraryItem,
  type LibraryPreset,
  type LibrarySource,
  type LibraryType,
} from "@/features/library/model";
import { getModelOption } from "@/features/models/catalog";
import {
  PRESET_CATEGORIES,
  type Preset,
  type PresetCategory,
} from "@/features/presets/model";
import { formatCount } from "@/lib/plural";
import { COPY_FORMS } from "@/lib/word-forms";

/** «Мои»: ваши агенты и пресеты, включая созданные в этой сессии. */
export function mineCatalog(
  graphs: Graph[],
  presets: Preset[]
): LibraryCatalog {
  return {
    graphs: graphs.map((graph) => ({
      kind: "graph",
      graph,
      author: null,
      copies: 0,
    })),
    presets: presets.map((preset) => ({
      kind: "preset",
      preset,
      author: null,
      copies: preset.publication?.copies ?? 0,
    })),
  };
}

/** Ваш общедоступный пресет так, как его видят другие: карточка публикации. */
function publishedPreset(preset: Preset): LibraryPreset | null {
  const { publication } = preset;
  if (publication?.visibility !== "public") return null;
  return {
    kind: "preset",
    author: null,
    copies: publication.copies,
    preset: {
      ...preset,
      name: publication.name,
      role: publication.description,
      category: publication.category,
      promptHidden: !publication.showPrompt,
    },
  };
}

/** «Общедоступные»: каталог людей и ваши общедоступные пресеты. */
export function publicCatalog(
  catalog: LibraryCatalog,
  presets: Preset[]
): LibraryCatalog {
  return {
    graphs: catalog.graphs,
    presets: [
      ...catalog.presets,
      ...presets.flatMap((preset) => publishedPreset(preset) ?? []),
    ],
  };
}

/** Карточки раздела: агенты, затем пресеты выбранной категории. */
export function filterCatalog(
  catalog: LibraryCatalog,
  type: LibraryType,
  category: PresetCategory | null
): LibraryItem[] {
  const presets = catalog.presets.filter(
    (item) => category === null || item.preset.category === category
  );
  if (type === "graphs") return catalog.graphs;
  if (type === "presets") return presets;
  return [...catalog.graphs, ...presets];
}

export function countCatalog(
  catalog: LibraryCatalog
): Record<LibraryType, number> {
  return {
    all: catalog.graphs.length + catalog.presets.length,
    graphs: catalog.graphs.length,
    presets: catalog.presets.length,
  };
}

export type CategoryChip = { category: PresetCategory; count: number };

/** Категории, в которых есть пресеты; выбранная остаётся, даже если пуста. */
export function categoryChips(
  presets: LibraryPreset[],
  active: PresetCategory | null
): CategoryChip[] {
  return PRESET_CATEGORIES.map((category) => ({
    category,
    count: presets.filter((item) => item.preset.category === category).length,
  })).filter((chip) => chip.count > 0 || chip.category === active);
}

export function itemKey(item: LibraryItem): string {
  return `${item.kind}:${itemId(item)}`;
}

export function itemId(item: LibraryItem): string {
  return item.kind === "graph" ? item.graph.id : item.preset.id;
}

/** Общие поля карточки: агенту и пресету они достаются из разных мест. */
export function itemFace(item: LibraryItem) {
  const entity = item.kind === "graph" ? item.graph : item.preset;
  return {
    name: entity.name,
    initial: entity.initial,
    avatar: entity.avatar,
    description:
      item.kind === "graph"
        ? item.graph.settings.description
        : item.preset.role,
  };
}

/** Моноширинная подпись под названием: «пресет · письмо», «агент · граф». */
export function itemKind(item: LibraryItem): string {
  return item.kind === "graph"
    ? "агент · граф"
    : `пресет · ${item.preset.category.toLowerCase()}`;
}

/** Пресет: «Auto · 2 инстр.»; агент: «5 агентов · 3 hilt». */
export function itemMeta(item: LibraryItem): string {
  if (item.kind === "graph") {
    return describeGraphShape(summarizeGraph(item.graph));
  }
  const { preset } = item;
  const tools = preset.config.tools.length;
  return `${getModelOption(preset.model).shortName} · ${
    tools > 0 ? `${tools} инстр.` : "без инстр."
  }`;
}

export function formatCopies(copies: number): string {
  return formatCount(copies, COPY_FORMS);
}

/** Строка автора на карточке; у ваших — статус публикации. */
export type AuthorLine = { text: string; published: boolean };

export function authorLine(
  item: LibraryItem,
  source: LibrarySource
): AuthorLine | null {
  if (item.author !== null) {
    return {
      text:
        item.copies > 0
          ? `${item.author} · ${formatCopies(item.copies)}`
          : item.author,
      published: false,
    };
  }
  const publication = item.kind === "preset" && item.preset.publication;
  if (!publication) return null;
  if (source !== "mine") {
    return { text: `вы · ${formatCopies(item.copies)}`, published: false };
  }
  const status =
    publication.visibility === "link" ? "опубликован по ссылке" : "опубликован";
  return {
    text: item.copies > 0 ? `${status} · ${formatCopies(item.copies)}` : status,
    published: true,
  };
}

/** Кто сделал, в шапке карточки: «Шаблон Luminescence», «Автор: Ирина К.». */
export function authorTitle(item: LibraryItem): string {
  if (item.author === LIBRARY_AUTHOR) return "Шаблон Luminescence";
  if (item.author !== null) return `Автор: ${item.author}`;
  return item.kind === "graph" ? "Ваш агент" : "Ваш пресет";
}
