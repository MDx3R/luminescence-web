import type { CSSProperties, ReactNode } from "react";

import { cn } from "@/shared/lib/utils";

const LEVEL_BG = [
  "bg-hover",
  "bg-chart-tint",
  "bg-chart-3",
  "bg-chart-2",
  "bg-chart-1",
] as const;

const DEFAULT_DAYS = ["Пн", "", "Ср", "", "Пт", "", ""] as const;

export interface ActivityCell {
  level: number;
  tip?: string;
}

export interface ActivityProps {
  /** Растягивает теплокарту на всю ширину контейнера (экран профиля). */
  full?: boolean;
  days?: readonly string[];
  months?: readonly string[];
  cells: readonly ActivityCell[];
  lessLabel?: string;
  moreLabel?: string;
  ariaLabel?: string;
  /** Слот для кастомного рендера ячейки (например, с тултипом). */
  renderCell?: (
    cell: ActivityCell,
    index: number,
    cellClassName: string
  ) => ReactNode;
  className?: string;
  style?: CSSProperties;
}

function normalizeMonths(
  months: readonly string[],
  weeks: number
): readonly string[] {
  const result: string[] = [];
  let lastIdx = -3;
  for (let i = 0; i < weeks; i++) {
    const raw = i < months.length ? (months[i] ?? "") : "";
    if (raw && i <= weeks - 3 && i - lastIdx >= 3) {
      result.push(raw);
      lastIdx = i;
    } else {
      result.push("");
    }
  }
  return result;
}

/** Теплокарта активности по неделям и дням недели. */
export function Activity({
  full = false,
  days = DEFAULT_DAYS,
  months,
  cells,
  lessLabel = "Меньше",
  moreLabel = "Больше",
  ariaLabel = "Активность",
  renderCell,
  className,
  style,
}: ActivityProps) {
  const weeks = Math.max(1, Math.ceil(cells.length / 7));
  const normalizedMonths = months ? normalizeMonths(months, weeks) : null;
  const gridVars: CSSProperties = {
    "--act-weeks": String(weeks),
    ...style,
  };

  return (
    <div
      className={cn(
        "box-border max-w-full rounded-lg border border-line bg-surface px-[var(--space-4)] py-[var(--space-3)]",
        full ? "w-full" : "w-max",
        className
      )}
      style={gridVars}
    >
      <div className="flex gap-[var(--space-2)]">
        {days.length > 0 ? (
          <div
            className={cn(
              "grid gap-[var(--space-0-5)] pt-[var(--space-4)] text-[length:var(--text-2xs)] leading-none text-subtle",
              full
                ? "grid-rows-[repeat(7,1fr)] items-center"
                : "grid-rows-[repeat(7,var(--act-cell))]"
            )}
          >
            {days.map((day, index) => (
              <span key={index}>{day}</span>
            ))}
          </div>
        ) : null}

        <div className={full ? "min-w-0 flex-1" : undefined}>
          {normalizedMonths ? (
            <div
              className={cn(
                "grid h-[var(--space-4)] gap-[var(--space-0-5)] text-[length:var(--text-2xs)] leading-none text-subtle",
                full
                  ? "grid-cols-[repeat(var(--act-weeks,52),minmax(0,1fr))]"
                  : "grid-cols-[repeat(var(--act-weeks,52),var(--act-cell))]"
              )}
            >
              {normalizedMonths.map((month, index) => (
                <span
                  key={index}
                  className="min-w-0 overflow-visible whitespace-nowrap"
                >
                  {month}
                </span>
              ))}
            </div>
          ) : null}

          <div
            role="img"
            aria-label={ariaLabel}
            className={cn(
              "grid grid-flow-col gap-[var(--space-0-5)]",
              full
                ? "grid-cols-[repeat(var(--act-weeks,52),minmax(0,1fr))] grid-rows-[repeat(7,1fr)]"
                : "grid-cols-[repeat(var(--act-weeks,52),var(--act-cell))] grid-rows-[repeat(7,var(--act-cell))]"
            )}
          >
            {cells.map((cell, index) => {
              const levelClass = LEVEL_BG[cell.level] ?? LEVEL_BG[0];
              const cellClassName = cn(
                "block rounded-2xs",
                full ? "aspect-square h-auto w-full" : "size-[var(--act-cell)]",
                levelClass
              );
              if (renderCell) {
                return renderCell(cell, index, cellClassName);
              }
              return (
                <span key={index} title={cell.tip} className={cellClassName} />
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-[var(--space-2-5)] flex items-center justify-end gap-[var(--space-0-5)] text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle">
        <span className="mx-[var(--space-1)]">{lessLabel}</span>
        {LEVEL_BG.map((levelClass, index) => (
          <span
            key={index}
            className={cn(
              "block size-[var(--act-cell)] rounded-2xs",
              levelClass
            )}
          />
        ))}
        <span className="mx-[var(--space-1)]">{moreLabel}</span>
      </div>
    </div>
  );
}
