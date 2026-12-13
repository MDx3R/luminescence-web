"use client";

import { Switch as SwitchPrimitive } from "@base-ui/react/switch";
import type { ReactNode } from "react";

import { cn } from "@/shared/lib/utils";

type SwitchProps = SwitchPrimitive.Root.Props & {
  /** Необязательная подпись справа от переключателя (оформляет строку `.switch-row`). */
  label?: ReactNode;
  thumbClassName?: string;
};

/** Дорожка параметра: выключена fill, включена accent. Бегунок — icon-md. */
function Switch({
  className,
  thumbClassName,
  label,
  disabled,
  ...props
}: SwitchProps) {
  const hasLabel = label !== undefined;

  const control = (
    <SwitchPrimitive.Root
      data-slot="switch"
      disabled={disabled}
      className={cn(
        "group inline-flex h-[var(--status)] w-[var(--row-h)] shrink-0 cursor-pointer items-center rounded-pill border-0 bg-fill p-[var(--space-0-5)] outline-offset-[var(--focus-ring)] group-hover/switch-row:not-data-checked:not-data-disabled:bg-line-control group-active/switch-row:not-data-checked:not-data-disabled:bg-scroll hover:not-data-checked:not-data-disabled:bg-line-control focus-visible:outline focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-accent active:not-data-checked:not-data-disabled:bg-scroll data-checked:bg-accent data-checked:group-hover/switch-row:not-data-disabled:bg-accent-ink data-checked:group-active/switch-row:not-data-disabled:bg-accent-ink data-checked:group-active/switch-row:not-data-disabled:opacity-90 data-checked:hover:not-data-disabled:bg-accent-ink data-checked:active:not-data-disabled:bg-accent-ink data-checked:active:not-data-disabled:opacity-90 data-disabled:cursor-default",
        // При наличии подписи прозрачность disabled задаётся на всей строке, иначе — на дорожке.
        !hasLabel && "data-disabled:opacity-45",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          "size-[var(--icon-md)] rounded-pill bg-surface shadow-hairline transition-transform duration-[var(--duration-fast)] ease-[var(--ease-standard)] group-data-checked:translate-x-[var(--icon-md)]",
          thumbClassName
        )}
      />
    </SwitchPrimitive.Root>
  );

  if (!hasLabel) {
    return control;
  }

  return (
    <label
      className={cn(
        "group/switch-row inline-flex h-[var(--row-h)] items-center gap-[var(--space-2)] text-ui-row text-ink",
        disabled ? "cursor-default opacity-45" : "cursor-pointer"
      )}
    >
      {control}
      {label}
    </label>
  );
}

export { Switch, type SwitchProps };
