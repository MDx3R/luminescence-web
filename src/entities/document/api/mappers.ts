import type {
  DocumentCitationRef,
  DocumentRecord,
  DocumentSummary,
  TipTapDocument,
  TipTapNode,
} from "@/entities/document/model/types";

export interface ApiDocumentCitationDto {
  index: number;
  source_id: string;
  title?: string | null;
  source_name?: string | null;
  where?: string | null;
  where_label?: string | null;
  quote?: string | null;
  quote_excerpt?: string | null;
}

/** Ответ `GET /api/v1/folders/{folder_id}/documents` и `GET .../documents/{document_id}`. */
export interface ApiDocumentDto {
  document_id: string;
  folder_id: string;
  owner_id?: string | null;
  title: string;
  path: string;
  markdown?: string | null;
  citations?: ApiDocumentCitationDto[] | null;
  created_at?: string;
  updated_at: string;
}

/** Извлекает заголовок первого H1 из Markdown, иначе использует fallback. */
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

function mapCitations(
  raw: readonly ApiDocumentCitationDto[] | null | undefined
): DocumentCitationRef[] {
  return (raw ?? []).map((item) => ({
    index: item.index,
    sourceId: item.source_id,
    title: item.title ?? item.source_name ?? "Источник",
    location: item.where ?? item.where_label ?? "",
  }));
}

/** Преобразует `DocumentResponse` из luminescence API в `DocumentRecord`. */
export function mapApiDocument(
  dto: ApiDocumentDto,
  defaultChatId?: string
): DocumentRecord {
  const markdown = dto.markdown ?? "";
  const title = dto.title.trim() || extractMarkdownTitle(markdown, dto.path);

  return {
    id: dto.document_id,
    folderId: dto.folder_id,
    chatId: defaultChatId,
    title,
    path: dto.path,
    updatedAt: dto.updated_at,
    markdown,
    tiptap: markdownToTipTap(markdown),
    citations: mapCitations(dto.citations),
    comments: [],
    edits: [],
  };
}

/** Преобразует `DocumentResponse` в краткую запись `DocumentSummary`. */
export function mapApiDocumentSummary(dto: ApiDocumentDto): DocumentSummary {
  return {
    id: dto.document_id,
    folderId: dto.folder_id,
    title: dto.title,
    path: dto.path,
    updatedAt: dto.updated_at,
    pendingEditsCount: 0,
    unreadCommentsCount: 0,
  };
}
