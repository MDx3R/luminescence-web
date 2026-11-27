import { HoverTip } from "@/features/profile/components/hover-tip";
import { PROFILE_ACTIVITY } from "@/features/profile/statistics";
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
  const activity = PROFILE_ACTIVITY;

  return (
    <section aria-label="Активность">
      <div className="text-meta text-subtle-foreground mb-2 flex font-medium">
        <h2 className="flex-1 font-medium">Активность</h2>
        <span className="font-normal">{activity.summary}</span>
      </div>
      <div className="rounded-xl border border-[#E8E6DF] bg-surface px-3.5 pt-3.5 pb-3">
        <div className="flex justify-center gap-2">
          <div className="text-micro text-subtle-foreground grid grid-rows-7 gap-[3px] pt-4 leading-[11px]">
            {DAYS.map((day, index) => (
              <span key={index}>{day}</span>
            ))}
          </div>
          <div>
            <div className="text-caption text-subtle-foreground grid h-4 auto-cols-[11px] grid-flow-col gap-[3px] whitespace-nowrap">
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
                    "hover:outline-link size-[11px] min-w-0 rounded-[2px] hover:outline-[1.5px] hover:outline-offset-1 hover:outline-solid",
                    LEVEL[cell.level]
                  )}
                />
              ))}
            </div>
          </div>
        </div>
        <div className="text-caption text-subtle-foreground mt-2.5 flex items-center justify-end gap-[3px]">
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
