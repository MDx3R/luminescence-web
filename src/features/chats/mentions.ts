/** Источник, который можно вставить в поле ввода через «#». */
export type MentionCandidate = {
  name: string;
  tags: string[];
};

export type DraftSegment = {
  text: string;
  mention: boolean;
};

const HASH_AT_END = /(^|\s)#([^\s#]*)$/;

/** Текст после «#» в конце черновика; null — список закрыт. */
export function hashQuery(draft: string): string | null {
  const match = HASH_AT_END.exec(draft);
  return match ? (match[2] ?? "") : null;
}

/** Как упоминание выглядит в тексте: без расширения файла. */
export function mentionLabel(name: string): string {
  return `#${name.replace(/\.(pdf|docx|xlsx|csv)$/i, "")}`;
}

/** Заменяет незакрытый «#запрос» в конце на выбранный источник. */
export function insertMention(draft: string, name: string): string {
  return draft.replace(HASH_AT_END, `$1${mentionLabel(name)} `);
}

/**
 * Делит черновик на обычный текст и уже вставленные упоминания.
 * Подсвечивается только то, что выбрали из списка.
 */
export function draftSegments(
  draft: string,
  names: readonly string[]
): DraftSegment[] {
  const tokens = [
    ...new Set(
      names.map(mentionLabel).filter((token) => draft.includes(token))
    ),
  ];
  if (draft === "") return [];
  const segments: DraftSegment[] = [];
  let index = 0;
  while (index < draft.length) {
    let best = -1;
    let token = "";
    for (const candidate of tokens) {
      const at = draft.indexOf(candidate, index);
      if (at >= 0 && (best < 0 || at < best)) {
        best = at;
        token = candidate;
      }
    }
    if (best < 0) {
      segments.push({ text: draft.slice(index), mention: false });
      break;
    }
    if (best > index) {
      segments.push({ text: draft.slice(index, best), mention: false });
    }
    segments.push({ text: token, mention: true });
    index = best + token.length;
  }
  return segments;
}

/** До семи источников, которых ещё нет в тексте; пустой запрос — все. */
export function mentionChoices<T extends MentionCandidate>(
  sources: readonly T[],
  query: string,
  mentioned: readonly string[]
): T[] {
  const needle = query.toLowerCase();
  return sources
    .filter((source) => !mentioned.includes(source.name))
    .filter((source) => !needle || source.name.toLowerCase().includes(needle))
    .slice(0, 7);
}

/** Совпадение запроса в названии: жирным в строке списка. */
export function highlightName(
  name: string,
  query: string
): { pre: string; hit: string; post: string } {
  if (!query) return { pre: name, hit: "", post: "" };
  const at = name.toLowerCase().indexOf(query.toLowerCase());
  if (at < 0) return { pre: name, hit: "", post: "" };
  return {
    pre: name.slice(0, at),
    hit: name.slice(at, at + query.length),
    post: name.slice(at + query.length),
  };
}

/** Теги строки списка: последний сегмент пути с «#». */
export function mentionMeta(tags: readonly string[]): string {
  return tags.map((tag) => `#${tag.split("/").pop()}`).join(" · ");
}

export function isSpreadsheet(name: string): boolean {
  return /\.(xlsx|csv)$/i.test(name);
}
