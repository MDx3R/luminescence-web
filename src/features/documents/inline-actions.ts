import type {
  InlineActionId,
  InlineEditDemo,
} from "@/features/documents/model";

export type InlineAction = {
  id: InlineActionId;
  label: string;
  /** Короткий знак слева: моноширинный, как в макете. */
  glyph: string;
};

export const INLINE_ACTIONS: InlineAction[] = [
  { id: "rephrase", label: "Перефразировать", glyph: "↻" },
  { id: "shorten", label: "Сократить", glyph: "−" },
  { id: "expand", label: "Расширить", glyph: "+" },
  { id: "academic", label: "Академичнее", glyph: "Aa" },
  { id: "simpler", label: "Проще", glyph: "a" },
  { id: "translate", label: "Перевести на английский", glyph: "En" },
  { id: "cite", label: "Подобрать источник", glyph: "[n]" },
];

/** Сколько слов оставляет «Сократить» у фрагмента без демо-ответа. */
const SHORT_WORDS = 12;

function lowerFirst(text: string): string {
  return text.charAt(0).toLowerCase() + text.slice(1);
}

function withoutFinalStop(text: string): string {
  return text.replace(/[.!?…]+$/, "");
}

/**
 * Демо-варианты для фрагмента, у которого нет заготовленных ответов:
 * простые преобразования по шаблону. С бэкендом их напишет модель.
 */
function templateVariants(
  fragment: string,
  action: InlineActionId,
  citationCount: number
): string[] {
  const words = fragment.split(/\s+/);
  switch (action) {
    case "rephrase":
      return [`Иначе говоря, ${lowerFirst(fragment)}`];
    case "shorten":
      return [
        words.length > SHORT_WORDS
          ? `${withoutFinalStop(words.slice(0, SHORT_WORDS).join(" "))}…`
          : fragment,
      ];
    case "expand":
      return [`${fragment} Это подтверждают и другие источники.`];
    case "academic":
      return [`Следует отметить, что ${lowerFirst(fragment)}`];
    case "simpler":
      return [`Проще говоря: ${lowerFirst(fragment)}`];
    case "translate":
      return [`[EN] ${fragment}`];
    case "cite":
      return [`${withoutFinalStop(fragment)} [${Math.max(1, citationCount)}].`];
  }
}

/** Варианты правки фрагмента; «Другой вариант» листает их по кругу. */
export function inlineVariants(
  demo: InlineEditDemo | undefined,
  fragment: string,
  action: InlineActionId,
  citationCount: number
): string[] {
  return demo?.fragment === fragment
    ? demo.variants[action]
    : templateVariants(fragment, action, citationCount);
}

/** Ответ на свой запрос к фрагменту. */
export function customVariant(
  demo: InlineEditDemo | undefined,
  fragment: string
): string {
  return demo?.fragment === fragment
    ? demo.custom
    : `${fragment} Например, это видно по источникам.`;
}
