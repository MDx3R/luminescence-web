/** @ перед кареткой, пока после него нет пробела. */
export function mentionAtCaret(
  value: string,
  caret: number
): { start: number; query: string } | null {
  const at = value.lastIndexOf("@", Math.max(0, caret - 1));
  if (at < 0 || at >= caret) return null;
  const query = value.slice(at + 1, caret);
  if (/\s/.test(query)) return null;
  return { start: at, query };
}

/** Убирает незакрытый @… из текста, когда агент уже выбран чипом. */
export function stripMention(
  value: string,
  mention: { start: number; query: string }
): string {
  const end = mention.start + 1 + mention.query.length;
  return `${value.slice(0, mention.start)}${value.slice(end)}`;
}

/** Backspace в пустом поле снимает чип. Пока в поле есть текст, стирается он. */
export function clearsAgentChip(
  draft: string,
  caret: number,
  hasAgent: boolean
): boolean {
  return hasAgent && caret === 0 && draft.length === 0;
}

export function filterAgents<T extends { name: string }>(
  agents: readonly T[],
  query: string
): T[] {
  const needle = query.trim().toLocaleLowerCase("ru");
  if (!needle) return [...agents];
  return agents.filter((agent) =>
    agent.name.toLocaleLowerCase("ru").includes(needle)
  );
}
