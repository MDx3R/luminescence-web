import { formatTagHash } from "@/entities/source/model/tags";
import type { SourceExt } from "@/entities/source/model/types";
import { cn } from "@/shared/lib/utils";
import { Icon } from "@/shared/ui/icon";
import { Tile, type TileTone } from "@/shared/ui/tile";

export interface TagLabelProps {
  tag: string;
  active?: boolean;
  className?: string;
}

/** Только для чтения: метка плоского тега `#тег` в цветах токенов `--tag-tint` / `--tag`. */
export function TagLabel({ tag, active = false, className }: TagLabelProps) {
  const formatted = formatTagHash(tag);
  if (!formatted) return null;

  return (
    <span
      className={cn(
        "inline-flex h-[var(--tile-24)] items-center rounded-pill border px-[var(--space-2-5)] text-[length:var(--text-xs)] leading-[var(--leading-none)] font-medium whitespace-nowrap",
        active
          ? "border-tag bg-tag text-on-ink"
          : "border-transparent bg-tag-tint text-tag",
        className
      )}
    >
      {formatted}
    </span>
  );
}

const EXT_TONE: Record<SourceExt, TileTone> = {
  PDF: "pdf",
  DOC: "doc",
  MD: "doc",
  XLS: "xls",
  CSV: "xls",
  PPT: "wait",
  arX: "pdf",
  WEB: "info",
};

export interface SourceChipProps {
  name: string;
  ext?: SourceExt;
  kind?: "knowledge-base" | "source";
  className?: string;
}

/** Компактный read-only чип базы знаний или источника для карточек и заголовков. */
export function SourceChip({
  name,
  ext,
  kind = "source",
  className,
}: SourceChipProps) {
  return (
    <span
      className={cn(
        "inline-flex h-[var(--tile-24)] max-w-full items-center gap-[var(--space-1-5)] rounded-pill bg-fill pr-[var(--space-2-5)] pl-[var(--space-1)] text-[length:var(--text-xs)] leading-[var(--leading-none)] font-medium text-ink",
        className
      )}
    >
      {kind === "knowledge-base" ? (
        <Tile size="xs" tone="cite" icon="database" />
      ) : ext ? (
        <Tile size="xs" tone={EXT_TONE[ext]} ext>
          {ext}
        </Tile>
      ) : (
        <Icon name="file-text" size="xs" className="shrink-0 text-subtle" />
      )}
      <span className="truncate">{name}</span>
    </span>
  );
}
