"use client";

import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import type { ComponentProps } from "react";

import { cn } from "@/shared/lib/utils";

const tooltipSurfaceClassName =
  "inline-flex items-center gap-[var(--space-1-5)] rounded-sm bg-ink px-[var(--space-2)] py-[var(--space-1)] align-top font-sans text-ui-tooltip whitespace-nowrap text-on-ink";

const tooltipKbdClassName =
  "inline-flex h-[var(--icon-md)] items-center rounded-pill border-0 bg-tooltip-kbd-bg px-[var(--space-1-5)] font-sans text-[length:var(--text-2xs)] leading-[var(--leading-none)] font-medium whitespace-nowrap text-on-ink";

export type TooltipSurfaceProps = ComponentProps<"span"> & {
  /** Комбинация клавиш справа от подписи. */
  shortcut?: string;
};

/** Визуальная капсула тултипа из дизайн-системы (используется и в портале, и в Storybook). */
export function TooltipSurface({
  shortcut,
  className,
  children,
  ...props
}: TooltipSurfaceProps) {
  return (
    <span
      role="tooltip"
      data-slot="tooltip-surface"
      className={cn(tooltipSurfaceClassName, className)}
      {...props}
    >
      {children}
      {shortcut ? <kbd className={tooltipKbdClassName}>{shortcut}</kbd> : null}
    </span>
  );
}

export function TooltipProvider({
  delay = 400,
  ...props
}: TooltipPrimitive.Provider.Props) {
  return <TooltipPrimitive.Provider delay={delay} {...props} />;
}

export function Tooltip(props: TooltipPrimitive.Root.Props) {
  return <TooltipPrimitive.Root {...props} />;
}

export function TooltipTrigger(props: TooltipPrimitive.Trigger.Props) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />;
}

export type TooltipContentProps = TooltipPrimitive.Popup.Props &
  Pick<TooltipPrimitive.Positioner.Props, "side" | "align" | "sideOffset"> &
  Pick<TooltipPrimitive.Portal.Props, "container"> & {
    shortcut?: string;
  };

export function TooltipContent({
  className,
  side = "bottom",
  align = "center",
  sideOffset = 6,
  container,
  shortcut,
  children,
  ...props
}: TooltipContentProps) {
  return (
    <TooltipPrimitive.Portal container={container}>
      <TooltipPrimitive.Positioner
        side={side}
        align={align}
        sideOffset={sideOffset}
        className="z-50 flex"
      >
        <TooltipPrimitive.Popup
          data-slot="tooltip-content"
          className={cn(
            tooltipSurfaceClassName,
            "origin-[var(--transform-origin)] transition-[opacity,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0",
            className
          )}
          {...props}
        >
          {children}
          {shortcut ? (
            <kbd className={tooltipKbdClassName}>{shortcut}</kbd>
          ) : null}
        </TooltipPrimitive.Popup>
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  );
}
