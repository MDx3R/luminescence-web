import type { TipTapDocument, TipTapNode, TocEntry } from "./types";

function slugifyHeading(text: string, seen: Map<string, number>): string {
  const base =
    text
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s-]/gu, "")
      .trim()
      .replace(/\s+/g, "-") || "section";
  const count = seen.get(base) ?? 0;
  seen.set(base, count + 1);
  return count === 0 ? base : `${base}-${count + 1}`;
}

/** Извлекает оглавление (H1–H3) из Markdown, пропуская fenced code blocks. */
export function extractTocFromMarkdown(markdown: string): TocEntry[] {
  const entries: TocEntry[] = [];
  const seen = new Map<string, number>();
  let inFence = false;

  for (const rawLine of markdown.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line.startsWith("```") || line.startsWith("~~~")) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;

    const match = /^(#{1,3})\s+(.+?)\s*#*$/.exec(line);
    if (!match) continue;
    const hashes = match[1];
    const title = match[2];
    if (!hashes || !title) continue;

    const level: 1 | 2 | 3 =
      hashes.length === 1 ? 1 : hashes.length === 2 ? 2 : 3;
    entries.push({
      id: slugifyHeading(title, seen),
      level,
      text: title.trim(),
    });
  }

  return entries;
}

function collectNodeText(node: TipTapNode): string {
  if (node.text) return node.text;
  if (!node.content) return "";
  return node.content.map(collectNodeText).join("");
}

/** Извлекает оглавление (H1–H3) из JSON-дерева TipTap. */
export function extractTocFromTipTap(doc: TipTapDocument): TocEntry[] {
  const entries: TocEntry[] = [];
  const seen = new Map<string, number>();

  for (const node of doc.content) {
    if (node.type !== "heading") continue;
    const rawLevel = node.attrs?.level;
    if (rawLevel !== 1 && rawLevel !== 2 && rawLevel !== 3) continue;
    const text = collectNodeText(node).trim();
    if (!text) continue;
    entries.push({
      id: slugifyHeading(text, seen),
      level: rawLevel,
      text,
    });
  }

  return entries;
}
