import { EdgeLabelRenderer } from "@xyflow/react";

import { cn } from "@/lib/utils";

type EdgeLabelProps = {
  x: number;
  y: number;
  tone: "neutral" | "rework";
  children: string;
};

/** Подпись ребра: у HILT это текст кнопки, которую человек нажмёт в чате. */
export function EdgeLabel({ x, y, tone, children }: EdgeLabelProps) {
  return (
    <EdgeLabelRenderer>
      <div
        className={cn(
          "nodrag nopan pointer-events-none absolute rounded-full border bg-surface px-[7px] py-px text-caption whitespace-nowrap",
          tone === "rework"
            ? "border-rework-border text-rework-foreground"
            : "border-border-strong text-muted-foreground"
        )}
        style={{ transform: `translate(-50%, -50%) translate(${x}px, ${y}px)` }}
      >
        {children}
      </div>
    </EdgeLabelRenderer>
  );
}
