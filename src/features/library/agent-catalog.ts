/** Разделы каталога в том порядке, в каком они стоят на артборде. */
export const CATALOG_SECTIONS = [
  { id: "templates", label: "Шаблоны" },
  { id: "community", label: "Сообщество" },
  { id: "mine", label: "Мои" },
] as const;

export type CatalogSection = (typeof CATALOG_SECTIONS)[number]["id"];

export const CATALOG_SORTS = [
  { id: "popular", label: "Популярные" },
  { id: "new", label: "Новые" },
  { id: "name", label: "По названию" },
] as const;

export type CatalogSort = (typeof CATALOG_SORTS)[number]["id"];

export type CatalogGlyph =
  | "cap"
  | "book"
  | "chart"
  | "pen"
  | "spark"
  | "target"
  | "talk"
  | "code"
  | "shield"
  | "lang"
  | "law"
  | "star"
  | "rocket";

/** Куда агент уже добавлен в начальном кадре скрипта. */
export type CatalogPlace = "mine" | "ml";

export type AgentCatalogCard = {
  id: string;
  section: CatalogSection;
  name: string;
  description: string;
  author: string;
  category: string;
  glyph: CatalogGlyph;
  official: boolean;
  /** Своя публикация: на карточке плашка «ваш». */
  yours: boolean;
  copies: number;
  /**
   * Порядок новизны из скрипта артборда. Это не календарная дата:
   * getNow сюда не подставляют, иначе кадр разъедется.
   */
  publishedOrder: number;
  model: string;
  tools: readonly string[];
  added: CatalogPlace | null;
  /** Подпись «новая версия», если автор недавно обновил агента. */
  fresh: string | null;
};

export const CATALOG_CATEGORY_GROUPS = [
  [
    "Учёба и наука",
    ["Исследование", "Учёба", "Проверка", "Математика", "Иностранные языки"],
  ],
  ["Текст", ["Письмо", "Перевод", "Презентации", "Креатив"]],
  ["Данные и техника", ["Данные и код", "Программирование"]],
  ["Предметные", ["Право", "Экономика", "Медицина"]],
  ["Прочее", ["Карьера", "Общие"]],
] as const;

/** Сколько категорий артборд оставляет чипами. Остальные уходят в «Ещё». */
export const CATALOG_VISIBLE_CATEGORIES = 5;

export const NEW_AGENT_NOTICE = "Окно «Новый агент» — на доске «Агенты папки»";

export type CatalogQuery = {
  section: CatalogSection;
  query: string;
  category: string | null;
  sort: CatalogSort;
  categoryQuery: string;
};

export type CatalogChip = {
  category: string | null;
  label: string;
  count: number;
  selected: boolean;
};

export type CatalogMoreItem = {
  category: string;
  count: number;
  selected: boolean;
  disabled: boolean;
};

export type CatalogMoreGroup = {
  title: string;
  items: CatalogMoreItem[];
};

export type CatalogMore = {
  label: string;
  selected: boolean;
  groups: CatalogMoreGroup[];
  empty: boolean;
};

export type CatalogFrame = {
  counts: Record<CatalogSection, number>;
  chips: CatalogChip[];
  more: CatalogMore | null;
  cards: AgentCatalogCard[];
  empty: boolean;
};

export function isCatalogSort(value: string): value is CatalogSort {
  return CATALOG_SORTS.some((item) => item.id === value);
}

/** Как `fmt` в скрипте артборда: тысячи с запятой, без «,0». */
export function formatCopies(count: number): string {
  if (count < 1000) return String(count);
  const scaled = (count / 1000).toFixed(1).replace(".", ",").replace(",0", "");
  return `${scaled} тыс.`;
}

export function isAutoModel(model: string): boolean {
  return model === "Auto";
}

export function toolsTip(tools: readonly string[]): string {
  return tools.join(", ");
}

/** Повторный клик по выбранной категории возвращает «Все». */
export function toggledCategory(
  current: string | null,
  category: string
): string | null {
  return current === category ? null : category;
}

export type PossessionMark = "yours" | "added";

/** «ваш» у своей публикации, «у вас» у уже добавленного чужого агента. */
export function possessionMark(card: AgentCatalogCard): PossessionMark | null {
  if (card.yours) return "yours";
  if (card.added) return "added";
  return null;
}

export function addedTip(place: CatalogPlace): string {
  if (place === "mine") return "В Моих агентах";
  return "В папке «ML-курсовая»";
}

export function freshTip(when: string): string {
  return `Автор обновил ${when}`;
}

export function sortLabel(sort: CatalogSort): string {
  return CATALOG_SORTS.find((item) => item.id === sort)?.label ?? "Популярные";
}

function countIn(cards: readonly AgentCatalogCard[], category: string): number {
  return cards.filter((card) => card.category === category).length;
}

function matchesQuery(card: AgentCatalogCard, needle: string): boolean {
  if (!needle) return true;
  const haystack =
    `${card.name} ${card.description} ${card.author}`.toLowerCase();
  return haystack.includes(needle);
}

/** Кадр каталога: раздел, поиск, категория и сортировка. Страница агента сюда не входит. */
export function buildCatalogFrame(
  cards: readonly AgentCatalogCard[],
  query: CatalogQuery
): CatalogFrame {
  const counts = {
    templates: cards.filter((card) => card.section === "templates").length,
    community: cards.filter((card) => card.section === "community").length,
    mine: cards.filter((card) => card.section === "mine").length,
  };
  const inSection = cards.filter((card) => card.section === query.section);
  const needle = query.query.trim().toLowerCase();
  const matched = inSection.filter(
    (card) =>
      (query.category === null || card.category === query.category) &&
      matchesQuery(card, needle)
  );
  const sorted = [...matched].sort((left, right) => {
    if (query.sort === "popular") return right.copies - left.copies;
    if (query.sort === "new") return right.publishedOrder - left.publishedOrder;
    return left.name.localeCompare(right.name, "ru");
  });

  const used = CATALOG_CATEGORY_GROUPS.flatMap(([, categories]) =>
    categories.filter((category) => countIn(inSection, category) > 0)
  ).sort((left, right) => countIn(inSection, right) - countIn(inSection, left));
  const top = used.slice(0, CATALOG_VISIBLE_CATEGORIES);
  const hidden = used.length - top.length;
  const chips: CatalogChip[] = [
    {
      category: null,
      label: "Все",
      count: inSection.length,
      selected: query.category === null,
    },
    ...top.map((category) => ({
      category,
      label: category,
      count: countIn(inSection, category),
      selected: query.category === category,
    })),
  ];

  const menuNeedle = query.categoryQuery.trim().toLowerCase();
  const groups = CATALOG_CATEGORY_GROUPS.map(([title, categories]) => ({
    title,
    items: categories
      .filter(
        (category) => !menuNeedle || category.toLowerCase().includes(menuNeedle)
      )
      .map((category) => {
        const count = countIn(inSection, category);
        return {
          category,
          count,
          selected: query.category === category,
          disabled: count === 0,
        };
      }),
  })).filter((group) => group.items.length > 0);
  const hiddenSelected =
    query.category !== null &&
    !top.some((category) => category === query.category);

  return {
    counts,
    chips,
    more:
      hidden > 0
        ? {
            label: hiddenSelected ? (query.category ?? "Ещё") : `Ещё ${hidden}`,
            selected: hiddenSelected,
            groups,
            empty: groups.length === 0,
          }
        : null,
    cards: sorted,
    empty: sorted.length === 0,
  };
}
