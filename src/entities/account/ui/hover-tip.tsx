"use client";

import type { CSSProperties, ReactNode } from "react";

import { Tooltip, TooltipContent, TooltipTrigger } from "@/shared/ui/tooltip";

export type HoverTipProps = {
  tip: string;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
};

/** Тёмная подсказка макета сразу, без нативного title. */
export function HoverTip({ tip, className, style, children }: HoverTipProps) {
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
        className="max-w-none leading-[var(--leading-tooltip)] whitespace-nowrap"
      >
        {tip}
      </TooltipContent>
    </Tooltip>
  );
}
