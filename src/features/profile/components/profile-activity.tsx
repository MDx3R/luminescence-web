"use client";

import { useQuery } from "@tanstack/react-query";

import { profileQueries } from "@/features/profile/api";
import { HoverTip } from "@/features/profile/components/hover-tip";
import { cn } from "@/lib/utils";

const LEVEL = [
  "bg-[#EDEBE4]",
  "bg-[#D6D6F4]",
  "bg-[#ADADEB]",
  "bg-[#8282DE]",
  "bg-accent",
] as const;

const DAYS = ["Пн", "", "Ср", "", "Пт", "", ""];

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
      <div className="rounded-lg border border-line bg-surface px-3.5 pt-3.5 pb-3">
        <div className="flex justify-center gap-2">
          <div className="grid grid-rows-7 gap-[3px] pt-4 text-ui-xs font-normal leading-[11px] text-subtle">
            {DAYS.map((day, index) => (
              <span key={index}>{day}</span>
            ))}
          </div>
          <div>
            <div className="grid h-4 auto-cols-[11px] grid-flow-col gap-[3px] text-ui-xs font-normal leading-[11px] text-subtle whitespace-nowrap">
              {activity.months.map((month, index) => (
                <span key={index} className="min-w-0 overflow-visible">
                  {month}
                </span>
              ))}
            </div>
            <div
              role="img"
              aria-label="Активность за год"
              className="grid auto-cols-[11px] grid-flow-col grid-rows-[repeat(7,11px)] gap-[3px]"
            >
              {activity.cells.map((cell, index) => (
                <HoverTip
                  key={index}
                  tip={cell.tip}
                  className={cn(
                    "size-[11px] min-w-0 rounded-[2px] hover:outline-[1.5px] hover:outline-offset-1 hover:outline-accent-ink hover:outline-solid",
                    LEVEL[cell.level]
                  )}
                />
              ))}
            </div>
          </div>
        </div>
        <div className="mt-2.5 flex items-center justify-end gap-[3px] text-ui-meta font-normal text-subtle">
          <span className="mr-1">Меньше</span>
          {LEVEL.map((level) => (
            <span
              key={level}
              className={cn("size-[11px] rounded-[2px]", level)}
            />
          ))}
          <span className="ml-1">Больше</span>
        </div>
      </div>
    </section>
  );
}
