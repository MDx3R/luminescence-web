import type {
  Source,
  SourceExt,
  SourceKind,
  SourceSection,
  SourceStatus,
  SourceWatchFrequency,
} from "@/entities/source/model/types";
import { formatFileSizeRu } from "@/entities/source/model/upload-parser";

/** Ответ элемента `GET /api/v1/sources` и `GET /api/v1/sources/{source_id}`. */
export interface ApiSourceDto {
  source_id: string;
  name: string;
  kind: string;
  processing_status: string;
  mime?: string | null;
  size_bytes?: number | null;
  url?: string | null;
  watch_frequency?: string | null;
  created_at: string;
  updated_at: string;
}

export interface ApiSourceContentSectionDto {
  section_id: string;
  heading: string;
  text: string;
  line_start: number;
  line_end: number;
}

/** Ответ `GET /api/v1/sources/{source_id}/content`. */
export interface ApiSourceContentDto {
  source_id: string;
  name: string;
  kind: string;
  processing_status: string;
  mime?: string | null;
  text: string;
  total_lines: number;
  sections: ApiSourceContentSectionDto[];
}

const IN_PROGRESS_STATUSES = new Set<string>([
  "pending",
  "loading",
  "loaded",
  "parsing",
  "parsed",
  "indexing",
]);

export function isSourceProcessingInProgress(
  processingStatus: string
): boolean {
  return IN_PROGRESS_STATUSES.has(processingStatus);
}

export function mapApiSourceKind(kind: string): SourceKind {
  if (kind === "link") return "link";
  if (kind === "document") return "folder-document";
  if (kind === "chat") return "chat";
  return "file";
}

export function mapApiProcessingStatus(processingStatus: string): SourceStatus {
  if (processingStatus === "failed") return "error";
  if (isSourceProcessingInProgress(processingStatus)) return "indexing";
  return "ready";
}

function mapProcessingProgress(processingStatus: string): number | undefined {
  switch (processingStatus) {
    case "pending":
      return 10;
    case "loading":
      return 25;
    case "loaded":
      return 40;
    case "parsing":
      return 60;
    case "parsed":
      return 75;
    case "indexing":
      return 90;
    case "ready":
    case "empty":
      return 100;
    default:
      return undefined;
  }
}

export function inferSourceExt(
  name: string,
  kind: string,
  url?: string | null,
  mime?: string | null
): SourceExt {
  const lowerName = name.toLowerCase();
  const lowerUrl = (url ?? "").toLowerCase();
  const lowerMime = (mime ?? "").toLowerCase();

  if (lowerUrl.includes("arxiv.org")) return "arX";
  if (lowerName.endsWith(".pdf") || lowerMime.includes("pdf")) return "PDF";
  if (
    lowerName.endsWith(".doc") ||
    lowerName.endsWith(".docx") ||
    lowerMime.includes("wordprocessingml")
  ) {
    return "DOC";
  }
  if (
    lowerName.endsWith(".md") ||
    lowerName.endsWith(".markdown") ||
    lowerMime.includes("markdown")
  ) {
    return "MD";
  }
  if (lowerName.endsWith(".xls") || lowerName.endsWith(".xlsx")) return "XLS";
  if (lowerName.endsWith(".csv") || lowerMime.includes("csv")) return "CSV";
  if (lowerName.endsWith(".ppt") || lowerName.endsWith(".pptx")) return "PPT";
  if (kind === "link") return "WEB";
  if (kind === "document") return "MD";
  return "PDF";
}

function normalizeWatchFrequency(
  raw: string | null | undefined
): SourceWatchFrequency | undefined {
  if (raw === "manual" || raw === "day" || raw === "week" || raw === "month") {
    return raw;
  }
  return undefined;
}

function buildSourceMeta(
  ext: SourceExt,
  status: SourceStatus,
  sizeLabel?: string,
  url?: string | null
): string {
  const statusLabel =
    status === "ready"
      ? "Готов"
      : status === "error"
        ? "Ошибка обработки"
        : "Индексируется";

  const parts: string[] = [ext];
  if (sizeLabel) {
    parts.push(sizeLabel);
  } else if (url) {
    try {
      parts.push(new URL(url).hostname.replace(/^www\./, ""));
    } catch {
      // Игнорируем некорректный URL в метаданных.
    }
  }
  parts.push(statusLabel);
  return parts.join(" · ");
}

/** Преобразует `SourceResponse` (и опциональный `/content`) в доменную модель `Source`. */
export function mapApiSource(
  dto: ApiSourceDto,
  content?: ApiSourceContentDto | null
): Source {
  const kind = mapApiSourceKind(dto.kind);
  const status = mapApiProcessingStatus(dto.processing_status);
  const ext = inferSourceExt(dto.name, dto.kind, dto.url, dto.mime);
  const sizeLabel =
    typeof dto.size_bytes === "number" && dto.size_bytes > 0
      ? formatFileSizeRu(dto.size_bytes)
      : undefined;
  const origin =
    dto.url ??
    (dto.kind === "document"
      ? "Документ папки"
      : dto.kind === "chat"
        ? "Чат"
        : "Загруженный файл");

  const sections: SourceSection[] = (content?.sections ?? []).map((sec) => ({
    id: sec.section_id,
    heading: sec.heading,
    body: sec.text,
  }));

  const previewText =
    content?.text?.trim() ||
    (dto.url
      ? `Источник по ссылке: ${dto.url}`
      : `Источник «${dto.name}» (${status === "ready" ? "проиндексирован" : status === "error" ? "ошибка чтения" : "выполняется индексация"}).`);

  return {
    id: dto.source_id,
    name: dto.name,
    kind,
    ext,
    origin,
    size: sizeLabel,
    meta: buildSourceMeta(ext, status, sizeLabel, dto.url),
    status,
    indexProgress: mapProcessingProgress(dto.processing_status),
    version: 1,
    watchFrequency: normalizeWatchFrequency(dto.watch_frequency),
    kbIds: [],
    tags: [],
    previewText,
    sections,
    createdAt: dto.created_at,
    updatedAt: dto.updated_at,
  };
}
