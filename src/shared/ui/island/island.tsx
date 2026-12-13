"use client";

import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

import { cn } from "@/shared/lib/utils";

type IslandProps = ComponentProps<"div">;

/** Плавающий островок действий и контекста (редактор, папка, источник). */
function Island({ role = "toolbar", className, ref, ...props }: IslandProps) {
  return (
    <div
      ref={ref}
      role={role}
      className={cn(
        "box-border inline-flex w-max max-w-full flex-wrap items-center gap-[var(--space-0-5)] rounded-pill border border-line-strong bg-surface p-[var(--space-1)] text-ui-row shadow-pop",
        className
      )}
      {...props}
    />
  );
}

const islandChipVariants = cva(
  "inline-flex h-[calc(var(--tile-24)+var(--space-1))] cursor-pointer items-center gap-[var(--space-1-5)] rounded-pill border-0 px-[var(--space-2-5)] font-sans text-ui-row transition-colors disabled:pointer-events-none disabled:cursor-default disabled:opacity-45",
  {
    variants: {
      variant: {
        ghost: "bg-transparent text-ink hover:bg-hover",
        ink: "bg-ink font-medium text-on-ink hover:bg-ink-body",
      },
      tile: {
        true: "pl-[var(--menu-pad)]",
        false: "",
      },
      strong: {
        true: "font-medium",
        false: "",
      },
      active: {
        true: "bg-hover",
        false: "",
      },
    },
    defaultVariants: {
      variant: "ghost",
      tile: false,
      strong: false,
      active: false,
    },
  }
);

type IslandChipProps = ComponentProps<"button"> &
  VariantProps<typeof islandChipVariants>;

/** Кнопка-чип внутри островка. */
function IslandChip({
  variant,
  tile,
  strong,
  active,
  type = "button",
  className,
  ref,
  ...props
}: IslandChipProps) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(
        islandChipVariants({ variant, tile, strong, active }),
        className
      )}
      {...props}
    />
  );
}

/** Вертикальный разделитель между группами внутри островка. */
function IslandDivider({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "mx-[var(--space-0-5)] h-[var(--icon-lg)] w-px flex-none self-center bg-line-strong",
        className
      )}
      {...props}
    />
  );
}

/** Название базы знаний в островке. */
function IslandScope({ className, ...props }: ComponentProps<"span">) {
  return <span className={cn("text-cite", className)} {...props} />;
}

/** Тег источника в островке. */
function IslandTag({ className, ...props }: ComponentProps<"span">) {
  return <span className={cn("text-tag", className)} {...props} />;
}

/** Счётчик правок в островке ревью. */
function IslandCounter({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "min-w-[calc(var(--space-10)+var(--space-1))] text-center text-ui-row text-muted tabular-nums",
        className
      )}
      {...props}
    />
  );
}

export {
  Island,
  IslandChip,
  IslandCounter,
  IslandDivider,
  IslandScope,
  IslandTag,
  islandChipVariants,
  type IslandChipProps,
  type IslandProps,
};
