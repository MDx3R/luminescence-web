"use client";

import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, ReactNode } from "react";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

const iconButtonVariants = cva(
  "relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-sm text-muted transition-colors hover:bg-hover hover:text-ink focus-visible:bg-hover focus-visible:text-ink disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent aria-disabled:cursor-default aria-disabled:opacity-40 aria-disabled:hover:bg-transparent data-disabled:cursor-default data-disabled:opacity-40 data-disabled:hover:bg-transparent",
  {
    variants: {
      size: {
        xs: "size-[22px] [&_svg]:size-[var(--icon-md)]",
        /** Действия под сообщением чата. */
        action: "size-[var(--seg-h)] [&_svg]:size-[15px]",
        sm: "size-7 [&_svg]:size-[var(--icon-md)]",
        md: "size-[var(--control-sm)] [&_svg]:size-[var(--icon-lg)]",
        lg: "size-[var(--control-lg)] [&_svg]:size-[var(--icon-lg)]",
      },
      /** Открытый раздел или включённый режим. */
      active: {
        true: "bg-selected text-ink hover:bg-selected focus-visible:bg-selected",
        false: "",
      },
    },
    defaultVariants: { size: "md", active: false },
  }
);

type IconButtonProps = Omit<ComponentProps<typeof TooltipTrigger>, "children"> &
  VariantProps<typeof iconButtonVariants> & {
    /** Подпись: показывается в подсказке и служит доступным именем. */
    label: string;
    /** Текст подсказки, если он длиннее доступного имени. */
    tooltip?: ReactNode;
    tooltipSide?: ComponentProps<typeof TooltipContent>["side"];
    tooltipAlign?: ComponentProps<typeof TooltipContent>["align"];
    /** Отступ подсказки. Без значения остаётся 6px общего тултипа. */
    tooltipSideOffset?: number;
    children: ReactNode;
  };

/** Кнопка-иконка с подсказкой: основной вид действий в интерфейсе. */
function IconButton({
  label,
  tooltip,
  size,
  active,
  tooltipSide = "bottom",
  tooltipAlign = "center",
  tooltipSideOffset,
  disabled,
  render,
  className,
  children,
  ...props
}: IconButtonProps) {
  return (
    <Tooltip>
      <TooltipTrigger
        aria-label={label}
        disabled={disabled}
        render={render ?? <button type="button" disabled={disabled} />}
        className={cn(iconButtonVariants({ size, active }), className)}
        {...props}
      >
        {children}
      </TooltipTrigger>
      <TooltipContent
        side={tooltipSide}
        align={tooltipAlign}
        sideOffset={tooltipSideOffset}
      >
        {tooltip ?? label}
      </TooltipContent>
    </Tooltip>
  );
}

export { IconButton, iconButtonVariants };
