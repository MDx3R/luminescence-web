import { isInScope } from "@/features/sources/filter";
import type { KnowledgeScope } from "@/features/sources/model";

/** Области знаний, в которые источник попадает по своим тегам. */
export function scopesOfTags(
  tags: string[],
  scopes: KnowledgeScope[]
): KnowledgeScope[] {
  return scopes.filter((scope) => isInScope({ tags }, scope));
}

/**
 * Включает источник в область или исключает из неё. Область — фильтр
 * по тегам, поэтому меняются теги: снимаются теги области или добавляется
 * первый из них, а исключающие теги убираются.
 */
export function toggleScopeTags(
  tags: string[],
  scope: KnowledgeScope
): string[] {
  if (isInScope({ tags }, scope)) {
    return tags.filter((tag) => !scope.anyOf.includes(tag));
  }
  const kept = tags.filter((tag) => !scope.exclude.includes(tag));
  const [first] = scope.anyOf;
  return !first || kept.some((tag) => scope.anyOf.includes(tag))
    ? kept
    : [...kept, first];
}

/** Подпись областей и тегов: «Требования, #вуз/методички +1». */
export function describeScopesAndTags(
  scopes: KnowledgeScope[],
  tags: string[]
): string {
  const names = [
    ...scopes.map((scope) => scope.name),
    ...tags.map((tag) => `#${tag}`),
  ];
  if (names.length === 0) return "Без областей и тегов";
  const shown = names.slice(0, 2).join(", ");
  return names.length > 2 ? `${shown} +${names.length - 2}` : shown;
}
