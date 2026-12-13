"use client";

import { useQuery } from "@tanstack/react-query";

import { profileQueries } from "@/features/profile/api";
import { HoverTip } from "@/features/profile/components/hover-tip";
import { cn } from "@/shared/lib/utils";
import {
  Activity,
  type ActivityCell,
  type ActivityProps,
} from "@/shared/ui/activity";

export {
  Activity as ActivityGrid,
  type ActivityCell,
  type ActivityProps as ActivityGridProps,
};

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
      <Activity
        full
        months={activity.months}
        cells={activity.cells}
        renderCell={(cell, index, cellClassName) =>
          cell.tip ? (
            <HoverTip
              key={index}
              tip={cell.tip}
              className={cn(
                cellClassName,
                "min-w-0 hover:outline-[1.5px] hover:outline-offset-1 hover:outline-accent-ink hover:outline-solid"
              )}
            />
          ) : (
            <span key={index} className={cellClassName} />
          )
        }
      />
    </section>
  );
}
