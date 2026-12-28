import type {
  Source,
  SourceExt,
  SourceKind,
  SourceStatus,
} from "@/entities/source/model/types";

/** Ответ `GET /api/v1/sources/` и `GET /api/v1/sources/{source_id}` (`SourceResponse`). */
export interface LuminarySourceDto {
  id: string;
  title: string;
  type: string;
  fetch_status: string;
  created_at: string;
  url?: string | null;
  file_id?: string | null;
  editable?: boolean | null;
}

export function mapLuminarySourceKind(type: string): SourceKind {
  if (type === "link") return "link";
  if (type === "page") return "folder-document";
  return "file";
}

export function mapLuminaryFetchStatus(fetchStatus: string): SourceStatus {
  if (fetchStatus === "embedded") return "ready";
  if (fetchStatus === "failed") return "error";
  return "indexing";
}

export function inferSourceExt(
  title: string,
  type: string,
  url?: string | null
): SourceExt {
  const lowerTitle = title.toLowerCase();
  const lowerUrl = (url ?? "").toLowerCase();

  if (lowerUrl.includes("arxiv.org")) return "arX";
  if (lowerTitle.endsWith(".pdf")) return "PDF";
  if (lowerTitle.endsWith(".doc") || lowerTitle.endsWith(".docx")) return "DOC";
  if (lowerTitle.endsWith(".md") || lowerTitle.endsWith(".markdown")) {
    return "MD";
  }
  if (lowerTitle.endsWith(".xls") || lowerTitle.endsWith(".xlsx")) return "XLS";
  if (lowerTitle.endsWith(".csv")) return "CSV";
  if (lowerTitle.endsWith(".ppt") || lowerTitle.endsWith(".pptx")) return "PPT";
  if (type === "link") return "WEB";
  if (type === "page") return "MD";
  return "PDF";
}

function buildSourceMeta(
  ext: SourceExt,
  status: SourceStatus,
  url?: string | null
): string {
  const statusLabel =
    status === "ready"
      ? "Готов"
      : status === "error"
        ? "Ошибка обработки"
        : "Индексируется";

  if (url) {
    try {
      const host = new URL(url).hostname.replace(/^www\./, "");
      return `${ext} · ${host} · ${statusLabel}`;
    } catch {
      return `${ext} · ${statusLabel}`;
    }
  }
  return `${ext} · ${statusLabel}`;
}

/** Преобразует `SourceResponse` из Luminary в доменную модель `Source`. */
export function mapLuminarySource(dto: LuminarySourceDto): Source {
  const kind = mapLuminarySourceKind(dto.type);
  const status = mapLuminaryFetchStatus(dto.fetch_status);
  const ext = inferSourceExt(dto.title, dto.type, dto.url);
  const origin =
    dto.url ?? (dto.type === "page" ? "Страница" : "Загруженный файл");

  return {
    id: dto.id,
    name: dto.title,
    kind,
    ext,
    origin,
    meta: buildSourceMeta(ext, status, dto.url),
    status,
    indexProgress:
      status === "ready" ? 100 : status === "indexing" ? 50 : undefined,
    version: 1,
    kbIds: [],
    tags: [],
    previewText:
      dto.url !== undefined && dto.url !== null
        ? `Источник по ссылке: ${dto.url}`
        : `Источник «${dto.title}» (${status === "ready" ? "проиндексирован" : status === "error" ? "ошибка чтения" : "выполняется индексация"}).`,
    sections: [],
    createdAt: dto.created_at,
    updatedAt: dto.created_at,
  };
}
