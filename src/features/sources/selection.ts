import { isInScope } from "@/features/sources/filter";
import type {
  KnowledgeScope,
  Source,
  SourceSelection,
} from "@/features/sources/model";
import { toggleValue } from "@/lib/toggle";

/** Пункт выбора источников: область, тег или отдельный документ. */
export type SelectionItem =
  | { kind: "scope"; id: string }
  | { kind: "tag"; tag: string }
  | { kind: "source"; id: string };

/** Отмечает пункт выбора или снимает отметку. */
export function toggleSelectionItem(
  selection: SourceSelection,
  item: SelectionItem
): SourceSelection {
  switch (item.kind) {
    case "scope":
      return {
        ...selection,
        scopeIds: toggleValue(selection.scopeIds, item.id),
      };
    case "tag":
      return { ...selection, tags: toggleValue(selection.tags, item.tag) };
    case "source":
      return {
        ...selection,
        sourceIds: toggleValue(selection.sourceIds, item.id),
      };
  }
}

/** Снимает все отметки; режим остаётся прежним. */
export function clearSelection(selection: SourceSelection): SourceSelection {
  return { ...selection, scopeIds: [], tags: [], sourceIds: [] };
}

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
