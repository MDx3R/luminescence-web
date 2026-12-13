import type { ComponentProps } from "react";

import { cn } from "@/shared/lib/utils";

type SliderProps = Omit<ComponentProps<"input">, "type">;

/** Ползунок параметра: нативный range, управляется с клавиатуры стрелками. */
function Slider({ className, ...props }: SliderProps) {
  return (
    <input
      type="range"
      data-slot="slider"
      className={cn("w-full cursor-pointer accent-accent", className)}
      {...props}
    />
  );
}

export { Slider, type SliderProps };
