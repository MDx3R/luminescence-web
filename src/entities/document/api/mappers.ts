import type {
  DocumentRecord,
  DocumentSummary,
  TipTapDocument,
  TipTapNode,
} from "@/entities/document/model/types";

export interface LuminaryFolderEditorSourceDto {
  id: string;
  name: string;
  editor: {
    text: string;
    updated_at: string;
  } | null;
  chats: readonly { id: string }[];
  created_at: string;
}

/** Извлекает заголовок первого H1 из Markdown, иначе использует имя папки. */
export function extractMarkdownTitle(
  markdown: string,
  fallbackTitle: string
): string {
  const heading = markdown
    .split(/\r?\n/)
    .find((line) => /^#\s+/.test(line.trim()));
  if (heading) {
    const clean = heading.trim().replace(/^#\s+/, "").trim();
    if (clean) return clean;
  }
  return fallbackTitle;
}

/** Базовое преобразование Markdown-блоков в минимальное дерево TipTap (для TOC и редактора). */
export function markdownToTipTap(markdown: string): TipTapDocument {
  const blocks = markdown
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  const content: TipTapNode[] = blocks.map((block) => {
    const headingMatch = /^(#{1,3})\s+(.+)$/.exec(block);
    if (headingMatch) {
      const level = headingMatch[1]?.length ?? 1;
      const text = headingMatch[2]?.trim() ?? "";
      return {
        type: "heading",
        attrs: { level },
        content: text ? [{ type: "text", text }] : [],
      };
    }
    return {
      type: "paragraph",
      content: [{ type: "text", text: block }],
    };
  });

  return { type: "doc", content };
}

/**
 * Проецирует встроенный редактор папки Luminary (`FolderResponse.editor`)
 * в `DocumentRecord`, где `id === folder.id`.
 */
export function mapLuminaryFolderToDocument(
  folder: LuminaryFolderEditorSourceDto
): DocumentRecord {
  const markdown = folder.editor?.text ?? `# ${folder.name}\n\n`;
  const title = extractMarkdownTitle(markdown, folder.name);
  const updatedAt = folder.editor?.updated_at ?? folder.created_at;

  return {
    id: folder.id,
    folderId: folder.id,
    chatId: folder.chats[0]?.id,
    title,
    path: `${title}.md`,
    updatedAt,
    markdown,
    tiptap: markdownToTipTap(markdown),
    citations: [],
    comments: [],
    edits: [],
  };
}

/** Проецирует `FolderResponse` в краткую запись `DocumentSummary`. */
export function mapLuminaryFolderToDocumentSummary(
  folder: LuminaryFolderEditorSourceDto
): DocumentSummary {
  const record = mapLuminaryFolderToDocument(folder);
  return {
    id: record.id,
    folderId: record.folderId,
    title: record.title,
    path: record.path,
    updatedAt: record.updatedAt,
    pendingEditsCount: 0,
    unreadCommentsCount: 0,
  };
}
