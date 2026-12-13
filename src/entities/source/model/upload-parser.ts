import { getNow } from "@/shared/lib/clock";

import { normalizeTagName } from "./tags";
import type { Source, SourceExt, SourceSection } from "./types";

/** Метаданные загруженного пользователем файла для in-memory разбора. */
export interface MockUploadedFileInput {
  name: string;
  sizeBytes: number;
  content?: string;
  mimeType?: string;
}

/** Параметры привязки нового источника (`+ База`, `+ Тег`, несохранённый черновик). */
export interface ParseMockUploadOptions {
  id?: string;
  kbIds?: string[];
  tags?: string[];
  unsaved?: boolean;
  now?: string;
}

interface ParsedFormat {
  ext: SourceExt;
  label: string;
  unitSummary: (sizeBytes: number, sectionsCount: number) => string;
}

const FORMAT_BY_EXTENSION: Record<string, ParsedFormat> = {
  pdf: {
    ext: "PDF",
    label: "PDF",
    unitSummary: (bytes) => `${Math.max(1, Math.round(bytes / 85_000))} стр.`,
  },
  doc: {
    ext: "DOC",
    label: "DOC",
    unitSummary: (bytes) => `${Math.max(1, Math.round(bytes / 35_000))} стр.`,
  },
  docx: {
    ext: "DOC",
    label: "DOCX",
    unitSummary: (bytes) => `${Math.max(1, Math.round(bytes / 35_000))} стр.`,
  },
  md: {
    ext: "MD",
    label: "MD",
    unitSummary: (_bytes, sections) => `${sections} разд.`,
  },
  markdown: {
    ext: "MD",
    label: "MD",
    unitSummary: (_bytes, sections) => `${sections} разд.`,
  },
  xls: {
    ext: "XLS",
    label: "XLS",
    unitSummary: (bytes) => `${Math.max(12, Math.round(bytes / 280))} строк`,
  },
  xlsx: {
    ext: "XLS",
    label: "XLSX",
    unitSummary: (bytes) => `${Math.max(12, Math.round(bytes / 280))} строк`,
  },
  csv: {
    ext: "CSV",
    label: "CSV",
    unitSummary: (bytes) => `${Math.max(10, Math.round(bytes / 240))} строк`,
  },
  ppt: {
    ext: "PPT",
    label: "PPT",
    unitSummary: (bytes) => `${Math.max(4, Math.round(bytes / 220_000))} сл.`,
  },
  pptx: {
    ext: "PPT",
    label: "PPTX",
    unitSummary: (bytes) => `${Math.max(4, Math.round(bytes / 220_000))} сл.`,
  },
};

function detectFormat(fileName: string): ParsedFormat {
  const dotIndex = fileName.lastIndexOf(".");
  const rawExt = dotIndex > 0 ? fileName.slice(dotIndex + 1).toLowerCase() : "";
  return (
    FORMAT_BY_EXTENSION[rawExt] ?? {
      ext: "PDF",
      label: "PDF",
      unitSummary: (bytes) => `${Math.max(1, Math.round(bytes / 85_000))} стр.`,
    }
  );
}

/** Форматирует размер файла по-русски с запятой (`1,4 МБ`, `640 КБ`). */
export function formatFileSizeRu(sizeBytes: number): string {
  if (sizeBytes < 1024) {
    return `${Math.max(0, Math.round(sizeBytes))} Б`;
  }
  const kb = sizeBytes / 1024;
  if (kb < 1024) {
    return `${Math.round(kb)} КБ`;
  }
  const mb = kb / 1024;
  return `${mb.toFixed(1).replace(".", ",")} МБ`;
}

function extractSectionsFromText(
  content: string,
  baseName: string
): SourceSection[] {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const sections: SourceSection[] = [];
  let currentHeading = baseName;
  let buffer: string[] = [];

  const flush = () => {
    const body = buffer.join("\n").trim();
    if (!body) return;
    sections.push({
      id: `sec-${sections.length + 1}`,
      heading: currentHeading,
      body,
    });
    buffer = [];
  };

  for (const line of lines) {
    const headingMatch = /^#{1,3}\s+(.+)$/.exec(line.trim());
    if (headingMatch?.[1]) {
      flush();
      currentHeading = headingMatch[1].trim();
    } else {
      buffer.push(line);
    }
  }
  flush();

  if (sections.length > 0) return sections;

  const trimmed = content.trim();
  return trimmed
    ? [{ id: "sec-1", heading: "Извлечённый текст", body: trimmed }]
    : [];
}

function buildDefaultSections(
  baseName: string,
  format: ParsedFormat
): SourceSection[] {
  if (format.ext === "XLS" || format.ext === "CSV") {
    return [
      {
        id: "sec-1",
        heading: "Структура таблицы",
        body: `Файл «${baseName}» распознан как табличный набор данных (${format.label}). Выделены заголовки столбцов и сводные числовые показатели.`,
      },
      {
        id: "sec-2",
        heading: "Сводка наблюдений",
        body: "Строки очищены от пустых значений и проиндексированы для поиска и цитирования в чатах.",
      },
    ];
  }

  return [
    {
      id: "sec-1",
      heading: "Аннотация и ключевые тезисы",
      body: `Из документа «${baseName}» (${format.label}) извлечён текстовый слой, заголовки разделов и основные определения.`,
    },
    {
      id: "sec-2",
      heading: "Основное содержание",
      body: "Фрагменты документа разбиты на смысловые абзацы и готовы для ссылок в ответах и редакторе.",
    },
  ];
}

function makeSourceId(fileName: string): string {
  const normalized = fileName
    .toLowerCase()
    .replace(/[^a-z0-9а-яё]+/gi, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return `src-upload-${normalized || "file"}`;
}

/**
 * In-memory mock-парсер загруженного файла: превращает метаданные PDF/DOCX/MD/XLSX
 * в полноценный `Source` с разделами, превью и привязками `+ База` / `+ Тег`.
 */
export function parseMockUploadedFile(
  file: MockUploadedFileInput,
  options: ParseMockUploadOptions = {}
): Source {
  const now = options.now ?? getNow();
  const format = detectFormat(file.name);
  const dotIndex = file.name.lastIndexOf(".");
  const baseName =
    dotIndex > 0 ? file.name.slice(0, dotIndex).trim() : file.name.trim();

  const parsedSections = file.content?.trim()
    ? extractSectionsFromText(file.content, baseName || file.name)
    : [];
  const sections =
    parsedSections.length > 0
      ? parsedSections
      : buildDefaultSections(baseName || file.name, format);

  const previewText = sections[0]?.body.slice(0, 220) ?? "";
  const size = formatFileSizeRu(file.sizeBytes);
  const unit = format.unitSummary(file.sizeBytes, sections.length);
  const kbIds = Array.from(new Set(options.kbIds ?? []));
  const tags = Array.from(
    new Set(
      (options.tags ?? []).map(normalizeTagName).filter((t) => t.length > 0)
    )
  );

  return {
    id: options.id ?? makeSourceId(file.name),
    name: file.name.trim(),
    kind: "file",
    ext: format.ext,
    origin: format.label,
    size,
    meta: `${format.label} · ${unit} · добавлен только что`,
    status: "ready",
    version: 1,
    versions: [
      {
        id: "v1",
        label: "v1",
        createdAt: now,
        summary: "Первичная загрузка и извлечение текста",
      },
    ],
    kbIds,
    tags,
    previewText,
    sections,
    unsaved: options.unsaved ?? true,
    createdAt: now,
    updatedAt: now,
  };
}
