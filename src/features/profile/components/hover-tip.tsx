"use client";

import type { CSSProperties, ReactNode } from "react";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

/** Тёмная подсказка макета сразу, без нативного title. */
export function HoverTip({
  tip,
  className,
  style,
  children,
}: {
  tip: string;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        delay={0}
        render={<span />}
        className={className}
        style={style}
      >
        {children}
      </TooltipTrigger>
      <TooltipContent
        side="top"
        className="max-w-none leading-[1.3] whitespace-nowrap"
      >
        {tip}
      </TooltipContent>
    </Tooltip>
  );
}
