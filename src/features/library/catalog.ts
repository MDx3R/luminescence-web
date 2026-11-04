import {
  LIBRARY_AUTHOR,
  type LibraryCatalog,
  type LibraryPreset,
  type LibrarySource,
} from "@/features/library/model";
import { getModelOption } from "@/features/models/catalog";
import {
  PRESET_CATEGORIES,
  type Preset,
  type PresetCategory,
} from "@/features/presets/model";
import { formatCount } from "@/lib/plural";
import { COPY_FORMS } from "@/lib/word-forms";

/** «Мои»: ваши пресеты, включая созданные в этой сессии. */
export function mineCatalog(presets: Preset[]): LibraryCatalog {
  return {
    presets: presets.map((preset) => ({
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
    presets: [
      ...catalog.presets,
      ...presets.flatMap((preset) => publishedPreset(preset) ?? []),
    ],
  };
}

/** Пресеты раздела; категория сужает список, null — все. */
export function filterPresets(
  presets: LibraryPreset[],
  category: PresetCategory | null
): LibraryPreset[] {
  if (category === null) return presets;
  return presets.filter((item) => item.preset.category === category);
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

export function itemKey(item: LibraryPreset): string {
  return item.preset.id;
}

/** Общие поля карточки. */
export function itemFace(item: LibraryPreset) {
  const { preset } = item;
  return {
    name: preset.name,
    initial: preset.initial,
    avatar: preset.avatar,
    description: preset.role,
  };
}

/** Моноширинная подпись под названием: «пресет · письмо». */
export function itemKind(item: LibraryPreset): string {
  return `пресет · ${item.preset.category.toLowerCase()}`;
}

/** «Auto · 2 инстр.» */
export function itemMeta(item: LibraryPreset): string {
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
  item: LibraryPreset,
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
  const { publication } = item.preset;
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
export function authorTitle(item: LibraryPreset): string {
  if (item.author === LIBRARY_AUTHOR) return "Шаблон Luminescence";
  if (item.author !== null) return `Автор: ${item.author}`;
  return "Ваш пресет";
}
