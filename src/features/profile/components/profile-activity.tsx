"use client";

import { useQuery } from "@tanstack/react-query";

import { profileQueries } from "@/features/profile/api";
import { HoverTip } from "@/features/profile/components/hover-tip";
import { cn } from "@/lib/utils";

const LEVEL = [
  "bg-hover",
  "bg-chart-tint",
  "bg-chart-3",
  "bg-chart-2",
  "bg-chart-1",
] as const;

const DAYS = ["Пн", "", "Ср", "", "Пт", "", ""];

export type ActivityCell = {
  level: number;
  tip?: string;
};

export type ActivityGridProps = {
  months: readonly string[];
  cells: readonly ActivityCell[];
  className?: string;
};

/** Сетка активности за год (52 недели × 7 дней). */
export function ActivityGrid({ months, cells, className }: ActivityGridProps) {
  return (
    <div
      className={cn(
        "box-border w-max max-w-full rounded-lg border border-line bg-surface px-3.5 pt-3.5 pb-3",
        className
      )}
    >
      <div className="flex justify-center gap-2">
        <div className="grid grid-rows-[repeat(7,11px)] gap-[3px] pt-4 text-[10.5px] leading-[11px] text-subtle">
          {DAYS.map((day, index) => (
            <span key={index} className={day ? undefined : "invisible"}>
              {day}
            </span>
          ))}
        </div>
        <div>
          <div className="grid h-4 auto-cols-[11px] grid-flow-col gap-[3px] text-[10.5px] leading-[11px] text-subtle">
            {months.map((month, index) => (
              <span key={index} className="overflow-visible whitespace-nowrap">
                {month}
              </span>
            ))}
          </div>
          <div
            role="img"
            aria-label="Активность"
            className="grid auto-cols-[11px] grid-flow-col grid-rows-[repeat(7,11px)] gap-[3px]"
          >
            {cells.map((cell, index) => {
              const levelClass = LEVEL[cell.level] ?? LEVEL[0];
              if (!cell.tip) {
                return (
                  <i
                    key={index}
                    className={cn("size-[11px] rounded-[2px]", levelClass)}
                  />
                );
              }
              return (
                <HoverTip
                  key={index}
                  tip={cell.tip}
                  className={cn(
                    "size-[11px] min-w-0 rounded-[2px] hover:outline-[1.5px] hover:outline-offset-1 hover:outline-accent-ink hover:outline-solid",
                    levelClass
                  )}
                />
              );
            })}
          </div>
        </div>
      </div>
      <div className="mt-2.5 flex items-center justify-end gap-[3px] text-[12px] leading-[1.35] text-subtle">
        <span className="mr-1">Меньше</span>
        {LEVEL.map((level) => (
          <i key={level} className={cn("size-[11px] rounded-[2px]", level)} />
        ))}
        <span className="ml-1">Больше</span>
      </div>
    </div>
  );
}

/** Год активности: тише летом и по выходным, как в макете. */
export function ProfileActivity() {
  const { data: activity } = useQuery(profileQueries.activity());
  if (!activity) return null;

  return (
    <section aria-label="Активность">
      <div className="mb-2 flex text-ui-meta text-subtle">
        <h2 className="flex-1 font-medium">Активность</h2>
        <span className="font-normal">{activity.summary}</span>
      </div>
      <ActivityGrid
        months={activity.months}
        cells={activity.cells}
        className="w-full"
      />
    </section>
  );
}
