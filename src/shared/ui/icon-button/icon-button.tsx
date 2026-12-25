"use client";

import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/shared/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shared/ui/tooltip";

const iconButtonVariants = cva(
  "relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0 text-muted outline-offset-[var(--focus-ring)] transition-[background-color,color,opacity] duration-[var(--duration-fast)] ease-[var(--ease-standard)] hover:not-disabled:bg-hover hover:not-disabled:text-ink focus-visible:outline focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-accent active:not-disabled:bg-selected active:not-disabled:text-ink disabled:cursor-default disabled:opacity-40 aria-disabled:cursor-default aria-disabled:opacity-40 data-disabled:cursor-default data-disabled:opacity-40",
  {
    variants: {
      size: {
        xs: "size-[calc(var(--status)+var(--space-0-5))]",
        /** Действия под сообщением чата. */
        action: "size-[var(--seg-h)]",
        sm: "size-[var(--seg-h)]",
        md: "size-[var(--control-sm)]",
        lg: "size-[var(--control-lg)]",
        toolbar: "size-[var(--control-lg)]",
      },
      /** Открытый раздел или включённый режим. */
      active: {
        true: "bg-selected text-ink hover:not-disabled:bg-selected",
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
    /** Текст подсказки, если он длиннее доступного имени; false отключает тултип. */
    tooltip?: ReactNode | false;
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
  const classes = cn(iconButtonVariants({ size, active }), className);

  if (tooltip === false && !render) {
    // Без render и тултипа компонент всегда рендерит нативный <button>.
    const buttonProps = props as ComponentProps<"button">;
    return (
      <button
        type="button"
        aria-label={label}
        disabled={disabled}
        className={classes}
        {...buttonProps}
      >
        {children}
      </button>
    );
  }

  return (
    <Tooltip>
      <TooltipTrigger
        aria-label={label}
        disabled={disabled}
        render={render ?? <button type="button" disabled={disabled} />}
        className={classes}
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

export { IconButton, iconButtonVariants, type IconButtonProps };
