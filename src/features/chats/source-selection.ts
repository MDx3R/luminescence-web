import type { SourceSelection } from "@/features/chats/model";
import { isInScope } from "@/features/sources/filter";
import type { KnowledgeScope, Source } from "@/features/sources/model";

/** Сколько пунктов выбрано: области, теги и отдельные документы. */
export function selectionSize(selection: SourceSelection): number {
  return (
    selection.scopeIds.length +
    selection.tags.length +
    selection.sourceIds.length
  );
}

/**
 * Через какие пункты выбора источник попал в ответ: названия областей
 * и теги с «#». Выбранный вручную документ здесь не учитывается.
 */
export function selectionReasons(
  source: Source,
  selection: SourceSelection,
  scopes: KnowledgeScope[]
): string[] {
  const viaScopes = scopes
    .filter(
      (scope) =>
        selection.scopeIds.includes(scope.id) && isInScope(source, scope)
    )
    .map((scope) => scope.name);
  const viaTags = source.tags
    .filter((tag) => selection.tags.includes(tag))
    .map((tag) => `#${tag}`);
  return [...viaScopes, ...viaTags];
}

/** Объединение выбора: источник подходит, если попал под любой пункт. */
export function selectedSources(
  sources: Source[],
  selection: SourceSelection,
  scopes: KnowledgeScope[]
): Source[] {
  return sources.filter(
    (source) =>
      selection.sourceIds.includes(source.id) ||
      selectionReasons(source, selection, scopes).length > 0
  );
}

/** Короткая подпись выбора: «Теория, #вуз/методички +1». */
export function describeSelection(
  selection: SourceSelection,
  scopes: KnowledgeScope[],
  sources: Source[]
): string {
  const names = [
    ...scopes
      .filter((scope) => selection.scopeIds.includes(scope.id))
      .map((scope) => scope.name),
    ...selection.tags.map((tag) => `#${tag}`),
    ...sources
      .filter((source) => selection.sourceIds.includes(source.id))
      .map((source) => withoutExtension(source.name)),
  ];
  const shown = names.slice(0, 2).join(", ");
  return names.length > 2 ? `${shown} +${names.length - 2}` : shown;
}

/** Имя документа без расширения файла: «Учебник по статистике». */
export function withoutExtension(name: string): string {
  return name.replace(/\.[a-z]+$/i, "");
}
