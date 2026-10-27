import { formatCount, pluralize } from "@/lib/plural";
import { AGENT_FORMS } from "@/lib/word-forms";

/** Через запятую и «и»: «А, Б и В». */
export function joinNames(names: string[]): string {
  if (names.length < 2) return names.join("");
  return `${names.slice(0, -1).join(", ")} и ${names.at(-1)}`;
}

/** Имена в кавычках через запятую и «и»: «А», «Б» и «В». */
export function quoteNames(names: string[]): string {
  return joinNames(names.map((name) => `«${name}»`));
}

/** «3 агента», «5 агентов». */
export function countAgents(count: number): string {
  return formatCount(count, AGENT_FORMS);
}

/** Глагол в числе агентов: «1 агент ждёт», «2 агента ждут». */
export function agreeVerb(
  count: number,
  [singular, plural]: readonly [string, string]
): string {
  return pluralize(count, [singular, plural, plural]);
}

/** Первое предложение итога: строка в списке недавних. */
export function firstSentence(text: string): string {
  const end = text.indexOf(". ");
  return end === -1 ? text : text.slice(0, end);
}

/** Действие агента, которое ещё идёт, без многоточия в конце. */
export function trimEllipsis(text: string): string {
  return text.replace(/…$/, "");
}
