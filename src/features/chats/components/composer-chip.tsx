"use client";

import type { ComponentProps, ReactElement } from "react";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

/**
 * Кнопка-чип в панели поля ввода с подсказкой над ней: источники, пресет,
 * модель. render — триггер окна, которое чип открывает.
 */
export function ComposerChip({
  render,
  tooltip,
  className,
  ...props
}: Omit<ComponentProps<typeof TooltipTrigger>, "render"> & {
  render: ReactElement;
  tooltip: string;
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={render}
        className={cn(
          "inline-flex h-7 min-w-0 cursor-pointer items-center gap-[5px] rounded-md px-2 text-ui-meta whitespace-nowrap hover:bg-hover data-popup-open:bg-selected [&_svg]:shrink-0",
          className
        )}
        {...props}
      />
      <TooltipContent side="top">{tooltip}</TooltipContent>
    </Tooltip>
  );
}
