import type { Source, SourceExt } from "@/entities/source";
import { Tile, type TileTone } from "@/shared/ui/tile";

/** Возвращает цветовой тон плитки по расширению файла (`Sources.dc.html`). */
export function getSourceExtTone(ext?: SourceExt): TileTone {
  switch (ext) {
    case "PDF":
      return "pdf";
    case "DOC":
      return "doc";
    case "CSV":
    case "XLS":
      return "xls";
    case "PPT":
      return "wait";
    default:
      return "folder";
  }
}

/**
 * Более контрастный текстовый токен того же оттенка для 7px-подписей расширений
 * (WCAG AA 4.5:1 для axe-core без исключений: `--danger`/`--info`/`--csv` на tint дают 4.26–4.42).
 */
function getExtContrastClass(ext?: SourceExt): string | undefined {
  switch (ext) {
    case "PDF":
      return "text-diff-del";
    case "DOC":
      return "text-cite";
    case "CSV":
    case "XLS":
      return "text-diff-add";
    default:
      return undefined;
  }
}

/** Плитка типа источника для строки боковой панели (`size="sm"`). */
export function SourceRowTile({ source }: { source: Source }) {
  if (source.kind === "file") {
    return (
      <Tile
        size="sm"
        tone={getSourceExtTone(source.ext)}
        ext
        className={getExtContrastClass(source.ext)}
      >
        {source.ext ?? "TXT"}
      </Tile>
    );
  }
  if (source.kind === "link") {
    return <Tile size="sm" tone="cite" icon="globe" />;
  }
  if (source.kind === "chat") {
    return <Tile size="sm" tone="accent" icon="chat" />;
  }
  return <Tile size="sm" tone="wait" icon="document" />;
}

/** Компактная плитка типа источника для шапки `WorkspaceHeader` (`size="xs"`). */
export function SourceHeaderTile({ source }: { source: Source }) {
  if (source.kind === "file") {
    const letter = (source.ext ?? "F").charAt(0).toUpperCase();
    return (
      <Tile size="xs" tone={getSourceExtTone(source.ext)}>
        {letter}
      </Tile>
    );
  }
  if (source.kind === "link") {
    return <Tile size="xs" tone="cite" icon="globe" />;
  }
  if (source.kind === "chat") {
    return <Tile size="xs" tone="accent" icon="chat" />;
  }
  return <Tile size="xs" tone="wait" icon="document" />;
}
