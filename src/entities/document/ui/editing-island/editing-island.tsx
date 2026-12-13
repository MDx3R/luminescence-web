"use client";

import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

import { cn } from "@/shared/lib/utils";
import { Icon, type IconName } from "@/shared/ui/icon";
import { Island, IslandDivider } from "@/shared/ui/island";

export { IslandDivider };

const editingIslandButtonVariants = cva(
  "inline-flex h-[var(--control-sm)] min-w-[var(--control-sm)] cursor-pointer items-center justify-center gap-[var(--space-1)] rounded-pill border-0 bg-transparent px-[var(--space-1-5)] font-[inherit] text-[length:var(--text-sm)] leading-[var(--leading-normal)] text-ink hover:bg-hover disabled:cursor-default disabled:opacity-40",
  {
    variants: {
      format: {
        bold: "font-bold",
        italic: "font-math italic",
        underline: "underline",
        strike: "line-through",
        code: "font-mono text-[length:var(--text-xs)]",
        cite: "font-mono text-[length:var(--text-xs)] font-medium text-cite",
      },
      active: {
        true: "bg-selected",
        false: "",
      },
    },
    defaultVariants: {
      active: false,
    },
  }
);

export type EditingIslandButtonFormat = NonNullable<
  VariantProps<typeof editingIslandButtonVariants>["format"]
>;

export interface EditingIslandButtonProps extends ComponentPropsWithoutRef<"button"> {
  format?: EditingIslandButtonFormat;
  active?: boolean;
  icon?: IconName;
}

/** Кнопка форматирования внутри плавающего островка редактирования. */
export function EditingIslandButton({
  format,
  active = false,
  icon,
  type = "button",
  className,
  children,
  ...props
}: EditingIslandButtonProps) {
  return (
    <button
      type={type}
      className={cn(editingIslandButtonVariants({ format, active }), className)}
      {...props}
    >
      {children !== undefined ? (
        children
      ) : icon ? (
        <Icon name={icon} size="md" />
      ) : null}
    </button>
  );
}

export interface EditingIslandProps {
  ariaLabel?: string;
  popover?: ReactNode;
  className?: string;
  children?: ReactNode;
}

/** Плавающий островок форматирования выделенного текста документа. */
export function EditingIsland({
  ariaLabel = "Форматирование выделенного текста",
  popover,
  className,
  children,
}: EditingIslandProps) {
  return (
    <Island aria-label={ariaLabel} className={className}>
      {children}
      {popover ?? null}
    </Island>
  );
}
