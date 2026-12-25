import type { CSSProperties, ReactNode } from "react";

import { cn } from "@/shared/lib/utils";
import { Icon } from "@/shared/ui/icon";

export interface DocumentProps {
  mode?: "visual" | "markdown";
  page?: boolean;
  source?: string;
  className?: string;
  children?: ReactNode;
}

/** Визуальная или исходная Markdown-поверхность документа (97e716f). */
export function Document({
  mode = "visual",
  page = false,
  source,
  className,
  children,
}: DocumentProps) {
  if (mode === "markdown") {
    return (
      <pre
        className={cn(
          "m-0 box-border w-full p-[var(--space-6)] font-mono text-[length:var(--text-mono)] leading-[var(--leading-relaxed)] font-normal whitespace-pre-wrap text-ink",
          page &&
            "mx-auto w-[min(100%,var(--doc-w))] px-[var(--space-6)] pt-[var(--space-10)] pb-[var(--space-12)]",
          className
        )}
      >
        {source !== undefined ? source : children}
      </pre>
    );
  }

  return (
    <article
      className={cn(
        "box-border w-full py-[var(--space-6)] pr-[var(--space-6)] pl-[var(--space-10)] font-sans text-[length:var(--text-base)] leading-[var(--leading-relaxed)] font-normal text-ink",
        "[&_h1]:relative [&_h1]:m-0 [&_h1]:mb-[var(--space-4)] [&_h1]:scroll-mt-[var(--space-6)] [&_h1]:text-[length:var(--text-2xl)] [&_h1]:leading-[var(--leading-tight)] [&_h1]:font-semibold [&_h1]:tracking-[-0.01em]",
        "[&_h2]:relative [&_h2]:mt-[var(--space-6)] [&_h2]:mb-[var(--space-2)] [&_h2]:scroll-mt-[var(--space-6)] [&_h2]:text-[length:var(--text-lg)] [&_h2]:leading-[var(--leading-snug)] [&_h2]:font-semibold",
        "[&_p]:m-0 [&_p]:mb-[var(--space-4)] [&_p.doc-tbl-cap]:mb-[var(--space-1)]",
        "[&_a]:text-accent-ink [&_a]:no-underline",
        "[&_ul]:m-0 [&_ul]:mb-[var(--space-4)] [&_ul]:list-disc [&_ul]:pl-[var(--space-5)]",
        "[&_blockquote]:m-0 [&_blockquote]:mb-[var(--space-4)] [&_blockquote]:border-l-[length:var(--border-accent)] [&_blockquote]:border-line-strong [&_blockquote]:py-[var(--space-1)] [&_blockquote]:pr-0 [&_blockquote]:pl-[var(--space-4)]",
        "[&_hr]:my-[var(--space-4)] [&_hr]:border-0 [&_hr]:border-t [&_hr]:border-line",
        "[&_figure]:m-0 [&_figure]:mb-[var(--space-4)] [&_figure]:text-center",
        "[&_figcaption]:mt-[var(--space-2)] [&_figcaption]:text-center [&_figcaption]:text-[length:var(--text-sm)] [&_figcaption]:leading-[var(--leading-normal)] [&_figcaption]:font-medium",
        className
      )}
    >
      {children}
    </article>
  );
}

export interface DocumentHeadingProps {
  level?: 1 | 2 | 3;
  id?: string;
  active?: boolean;
  onLevelClick?: () => void;
  className?: string;
  children?: ReactNode;
}

/** Заголовок документа с маркером уровня H1–H3 на левом поле. */
export function DocumentHeading({
  level = 2,
  id,
  active = false,
  onLevelClick,
  className,
  children,
}: DocumentHeadingProps) {
  const Tag = `h${level}` as const;
  const lvPos =
    level === 1 ? "top-[var(--space-1-5)]" : "top-[var(--space-0-5)]";
  const lvClass = cn(
    "absolute right-full mr-[var(--space-2)] h-[var(--status)] border-0 bg-transparent px-[var(--space-1)] font-sans text-[length:var(--text-xs)] leading-[var(--status)] font-semibold text-faint",
    lvPos,
    onLevelClick && "cursor-pointer"
  );

  const marker = onLevelClick ? (
    <button type="button" onClick={onLevelClick} className={lvClass}>
      {`H${level}`}
    </button>
  ) : (
    <span className={lvClass}>{`H${level}`}</span>
  );

  return (
    <Tag id={id} className={cn(active && "is-cur", className)}>
      {marker}
      {children}
    </Tag>
  );
}

/** Встроенный код в абзаце документа. */
export function DocumentInlineCode({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <code
      className={cn(
        "rounded-xs bg-fill px-[var(--space-1)] font-mono text-[length:var(--text-mono)] leading-[var(--leading-relaxed)] font-medium",
        className
      )}
    >
      {children}
    </code>
  );
}

/** Блок кода в документе. */
export function DocumentCodeBlock({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <pre
      className={cn(
        "m-0 mb-[var(--space-4)] rounded-card border border-line bg-surface px-[var(--toast-pad-x)] py-[var(--space-3)] font-mono text-[length:var(--text-mono)] leading-[var(--leading-relaxed)] font-normal whitespace-pre-wrap text-ink",
        className
      )}
    >
      {children}
    </pre>
  );
}

/** Индекс-ссылка [n] внутри абзаца документа (без кросс-импорта entities/chat). */
export function DocumentCitationBadge({
  index,
  onClick,
}: {
  index: number;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={`Источник ${index}`}
      onClick={onClick}
      className="inline-flex h-[var(--status)] cursor-pointer items-center justify-center gap-[var(--space-0-5)] rounded-sm border-0 bg-cite-tint px-[var(--space-1-5)] font-mono text-[length:var(--text-2xs)] leading-none font-medium text-cite before:content-['['] after:content-[']'] [p_&]:mx-[var(--space-0-5)] [p_&]:align-[1px]"
    >
      {index}
    </button>
  );
}

/** Подпись и статичная таблица внутри визуального документа. */
export function DocumentStaticTable({
  caption,
  headers,
  rows,
}: {
  caption?: string;
  headers: readonly string[];
  rows: readonly (readonly string[])[];
}) {
  return (
    <>
      {caption ? (
        <p className="doc-tbl-cap mb-[var(--space-1)] text-[length:var(--text-sm)] font-medium">
          {caption}
        </p>
      ) : null}
      <table className="mb-[var(--space-4)] box-border w-full border-separate border-spacing-0 overflow-hidden rounded-md border border-line text-[length:var(--text-sm)] leading-[var(--leading-normal)]">
        <thead>
          <tr>
            {headers.map((header) => (
              <th
                key={header}
                className="box-border border-b border-line-strong bg-table-head px-[var(--space-3)] py-[var(--space-2)] text-left align-top font-semibold"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((cells, ri) => {
            const isLast = ri === rows.length - 1;
            return (
              <tr key={`${cells[0] ?? ri}-${ri}`}>
                {cells.map((cell, ci) => (
                  <td
                    key={`${cell}-${ci}`}
                    className={cn(
                      "box-border px-[var(--space-3)] py-[var(--space-2)] text-left align-top",
                      !isLast && "border-b border-line"
                    )}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </>
  );
}

/** Строчная математическая формула в шрифте STIX Two Text. */
export function DocumentInlineMath({ children }: { children: ReactNode }) {
  return (
    <span className="font-math text-[length:var(--text-base)] leading-[var(--leading-relaxed)] font-normal not-italic [&_sub]:text-[length:var(--text-sub)] [&_sub]:leading-[var(--leading-zero)]">
      {children}
    </span>
  );
}

/** Выключная формула с номером справа. */
export function DocumentEquation({
  ariaLabel,
  number,
  children,
}: {
  ariaLabel: string;
  number?: string;
  children: ReactNode;
}) {
  return (
    <div
      role="math"
      aria-label={ariaLabel}
      className="mb-[var(--space-4)] grid grid-cols-[1fr_auto_1fr] items-center gap-x-[var(--space-4)] py-[var(--space-3)] text-[length:var(--text-base)] leading-[var(--leading-relaxed)] text-ink [&_sub]:text-[length:var(--text-sub)] [&_sub]:leading-[var(--leading-zero)]"
    >
      <span className="col-start-2 inline-flex items-center gap-[var(--space-2)]">
        {children}
      </span>
      {number ? (
        <span className="col-start-3 inline-flex items-center justify-center gap-[var(--space-1)] justify-self-end font-sans text-[length:var(--text-base)] leading-[var(--leading-relaxed)] font-normal not-italic tabular-nums">
          {number}
        </span>
      ) : null}
    </div>
  );
}

export function DocumentMathRoman({ children }: { children: ReactNode }) {
  return (
    <span className="font-math text-[length:var(--text-base)] leading-[var(--leading-relaxed)] font-normal not-italic">
      {children}
    </span>
  );
}

export function DocumentMathItalic({
  as = "span",
  children,
}: {
  as?: "span" | "sub";
  children: ReactNode;
}) {
  const Tag = as;
  return (
    <Tag
      className={cn(
        "font-math font-normal italic",
        as === "sub"
          ? "static bottom-auto align-sub"
          : "text-[length:var(--text-base)] leading-[var(--leading-relaxed)]"
      )}
    >
      {children}
    </Tag>
  );
}

export function DocumentMathFraction({
  numerator,
  denominator,
}: {
  numerator: ReactNode;
  denominator: ReactNode;
}) {
  return (
    <span className="inline-flex flex-col items-center text-center leading-[var(--leading-none)]">
      <span className="border-b border-current px-[var(--space-1-5)] pb-[var(--space-1)]">
        {numerator}
      </span>
      <span className="px-[var(--space-1-5)] pt-[var(--space-1)]">
        {denominator}
      </span>
    </span>
  );
}

/** Плейсхолдер иллюстрации в документе с подписью. */
export function DocumentFigure({ caption }: { caption: string }) {
  return (
    <figure>
      <div
        role="img"
        aria-label={caption}
        className="box-border flex w-full items-center justify-center rounded-md bg-fill p-[var(--space-8)] text-muted"
      >
        <Icon name="image" size="xl" className="size-[var(--tile-24)]" />
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

/** Выделение прокомментированного фрагмента текста в документе. */
export function DocumentNoteHighlight({
  active = false,
  children,
  className,
}: {
  active?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "rounded-2xs border-b-[length:var(--border-stroke)] border-note-line bg-note-tint transition-colors duration-[var(--duration-fast)] ease-[var(--ease-standard)] hover:bg-highlight hover:shadow-[inset_0_-1px_0_var(--note-line)]",
        active && "bg-highlight shadow-[inset_0_-1px_0_var(--note-line)]",
        className
      )}
    >
      {children}
    </span>
  );
}

/** Подсветка предложенной добавленной правки внутри документа или ячейки таблицы. */
export function DocumentChangeAdded({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-xs bg-success-tint text-diff-add">{children}</span>
  );
}

export interface DocumentTableColumn {
  label: ReactNode;
  width?: string;
  active?: boolean;
  selected?: boolean;
  gripActive?: boolean;
  hasHandle?: boolean;
}

export interface DocumentTableCellConfig {
  content: ReactNode;
  active?: boolean;
  selected?: boolean;
  hasHandle?: boolean;
}

export interface DocumentTableRow {
  cells: readonly (ReactNode | DocumentTableCellConfig)[];
  gripActive?: boolean;
}

export interface DocumentTableProps {
  caption?: string;
  columns: readonly DocumentTableColumn[];
  rows: readonly DocumentTableRow[];
  interactive?: boolean;
  track?: string;
  minWidth?: string;
  className?: string;
}

function isCellConfig(value: unknown): value is DocumentTableCellConfig {
  return (
    typeof value === "object" &&
    value !== null &&
    !("$$typeof" in value) &&
    "content" in value
  );
}

/** Интерактивная таблица редактора (Document.Table из 97e716f). */
export function DocumentTable({
  caption,
  columns,
  rows,
  interactive = true,
  track,
  minWidth,
  className,
}: DocumentTableProps) {
  const computedTrack =
    track ??
    (columns.length > 0
      ? columns.map((c) => c.width ?? "minmax(0, 1fr)").join(" ")
      : undefined);

  const gridStyle: CSSProperties | undefined = minWidth
    ? { minWidth }
    : undefined;
  const lineStyle: CSSProperties | undefined = computedTrack
    ? { gridTemplateColumns: computedTrack }
    : undefined;

  const hasHeader = columns.length > 0;
  const totalLines = (hasHeader ? 1 : 0) + rows.length;

  return (
    <div className={className}>
      {caption ? (
        <p className="doc-tbl-cap mb-[var(--space-1)] text-[length:var(--text-sm)] font-medium">
          {caption}
        </p>
      ) : null}
      <div className="relative box-border w-full max-w-full">
        <div className="mr-[calc(-1*var(--space-3))] ml-[calc(-1*var(--space-4))] box-content w-full overflow-x-auto overflow-y-hidden pr-[var(--space-3)] pl-[var(--space-4)]">
          <div
            role="table"
            style={gridStyle}
            className="box-border w-full pt-[var(--space-2)] pb-[var(--space-3)]"
          >
            {hasHeader ? (
              <div role="row" style={lineStyle} className="grid w-full">
                {columns.map((col, ci) => {
                  const isFirst = ci === 0;
                  const isLast = ci === columns.length - 1;
                  const isOnlyRow = totalLines === 1;
                  return (
                    <div
                      key={`${String(col.label)}-${ci}`}
                      role="columnheader"
                      className={cn(
                        "relative box-border min-h-[var(--control-lg)] min-w-0 border-t border-r border-b border-line-strong bg-table-head px-[var(--space-2-5)] py-[var(--space-1-5)] text-left font-semibold select-none",
                        isFirst && "rounded-tl-md border-l",
                        isLast && "rounded-tr-md",
                        isOnlyRow && isFirst && "rounded-bl-md",
                        isOnlyRow && isLast && "rounded-br-md",
                        col.active &&
                          "z-[2] shadow-[inset_0_0_0_var(--border-stroke)_var(--accent)]",
                        col.selected && "bg-auto-surface"
                      )}
                    >
                      {interactive ? (
                        <span
                          aria-hidden="true"
                          className={cn(
                            "absolute -top-[var(--space-4)] left-1/2 z-[4] inline-flex h-[var(--icon-sm)] w-[var(--tile-18)] -translate-x-1/2 cursor-grab items-center justify-center rounded-xs bg-transparent text-faint opacity-0",
                            col.gripActive &&
                              "bg-accent-tint text-accent opacity-100"
                          )}
                        />
                      ) : null}
                      {col.label}
                      {col.hasHandle ? (
                        <span
                          aria-hidden="true"
                          className="absolute -right-[calc(0.5*var(--space-2-5))] -bottom-[calc(0.5*var(--space-2-5))] z-[5] box-border size-[var(--space-2-5)] cursor-crosshair rounded-2xs border-[length:var(--border-accent)] border-surface bg-accent p-0"
                        />
                      ) : null}
                    </div>
                  );
                })}
              </div>
            ) : null}

            {rows.map((row, ri) => {
              const isFirstRow = !hasHeader && ri === 0;
              const isLastRow = ri === rows.length - 1;
              return (
                <div
                  key={`row-${ri}`}
                  role="row"
                  style={lineStyle}
                  className="grid w-full"
                >
                  {row.cells.map((cell, ci) => {
                    const isCfg = isCellConfig(cell);
                    const content: ReactNode = isCfg ? cell.content : cell;
                    const active = isCfg && Boolean(cell.active);
                    const selected = isCfg && Boolean(cell.selected);
                    const hasHandle =
                      isCfg && Boolean(cell.hasHandle || cell.active);
                    const isFirst = ci === 0;
                    const isLast = ci === row.cells.length - 1;

                    return (
                      <div
                        key={`cell-${ri}-${ci}`}
                        role="cell"
                        className={cn(
                          "relative box-border min-h-[var(--control-lg)] min-w-0 border-r border-b border-line-strong px-[var(--space-2-5)] py-[var(--space-1-5)] text-left select-none",
                          isFirst && "border-l",
                          isFirstRow && "border-t",
                          isFirstRow && isFirst && "rounded-tl-md",
                          isFirstRow && isLast && "rounded-tr-md",
                          isLastRow && isFirst && "rounded-bl-md",
                          isLastRow && isLast && "rounded-br-md",
                          active &&
                            "z-[2] shadow-[inset_0_0_0_var(--border-stroke)_var(--accent)]",
                          selected && "bg-auto-surface"
                        )}
                      >
                        {interactive && isFirst ? (
                          <span
                            aria-hidden="true"
                            className={cn(
                              "absolute top-1/2 -left-[calc(var(--space-3)+var(--space-0-5))] z-[4] inline-flex h-[var(--tile-18)] w-[var(--icon-sm)] -translate-y-1/2 cursor-grab items-center justify-center rounded-xs bg-transparent text-faint opacity-0",
                              row.gripActive &&
                                "bg-accent-tint text-accent opacity-100"
                            )}
                          />
                        ) : null}
                        {content}
                        {hasHandle ? (
                          <span
                            aria-hidden="true"
                            className="absolute -right-[calc(0.5*var(--space-2-5))] -bottom-[calc(0.5*var(--space-2-5))] z-[5] box-border size-[var(--space-2-5)] cursor-crosshair rounded-2xs border-[length:var(--border-accent)] border-surface bg-accent p-0"
                          />
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Двухколоночная раскладка документа с полем пинов комментариев справа. */
export function DocumentMarginLayout({
  margin,
  className,
  children,
}: {
  margin?: ReactNode;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div
      className={cn(
        "grid grid-cols-[minmax(0,1fr)_var(--panel-w)] items-start gap-[var(--space-6)]",
        className
      )}
    >
      {children}
      <div className="flex flex-col items-end gap-[var(--space-3)]">
        {margin}
      </div>
    </div>
  );
}
