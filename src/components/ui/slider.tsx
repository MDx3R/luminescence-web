import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

/** Ползунок параметра: нативный range, управляется с клавиатуры стрелками. */
function Slider({
  className,
  ...props
}: Omit<ComponentProps<"input">, "type">) {
  return (
    <input
      type="range"
      data-slot="slider"
      className={cn("w-full cursor-pointer accent-accent", className)}
      {...props}
    />
  );
}

export { Slider };
