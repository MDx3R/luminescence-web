"use client";

import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import type { ComponentType } from "react";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

type SegmentedOption<Value extends string> = {
  value: Value;
  label: string;
  /** С описанием вариант становится двухстрочным: название и пояснение. */
  description?: string;
  /** С иконкой вариант — кнопка-иконка, название уходит в подсказку. */
  icon?: ComponentType<{ className?: string }>;
  /** Счётчик после названия: сколько карточек за вариантом. */
  count?: number;
  /** Вариант виден, но его нельзя выбрать. */
  disabled?: boolean;
};

type SegmentedControlProps<Value extends string> = {
  label: string;
  options: readonly SegmentedOption<Value>[];
  value: Value;
  onValueChange: (value: Value) => void;
  /** md — переключатель на экране или в шапке окна, а не в панели настроек. */
  size?: "sm" | "md";
  className?: string;
  /** Классы пункта поверх размера. Нужны, когда макет рисует только эти сегменты. */
  itemClassName?: string;
};

const segmentClassName =
  "cursor-pointer rounded-[5px] text-muted-foreground data-pressed:bg-surface data-pressed:text-foreground data-pressed:shadow-node";

/** Переключатель из двух-трёх равных вариантов; один выбран всегда. */
function SegmentedControl<Value extends string>({
  label,
  options,
  value,
  onValueChange,
  size = "sm",
  className,
  itemClassName,
}: SegmentedControlProps<Value>) {
  const iconOnly = options.every((option) => option.icon);

  return (
    <ToggleGroup<Value>
      aria-label={label}
      value={[value]}
      onValueChange={([next]) => {
        // Повторный клик снимает выбор в ToggleGroup; здесь вариант остаётся.
        if (next === undefined) return;
        if (options.find((option) => option.value === next)?.disabled) return;
        onValueChange(next);
      }}
      className={cn(
        "gap-0.5 rounded-md bg-separator p-0.5",
        iconOnly
          ? "inline-flex rounded-[7px]"
          : "grid auto-cols-fr grid-flow-col",
        className
      )}
    >
      {options.map((option) =>
        option.icon ? (
          <IconSegment key={option.value} option={option} icon={option.icon} />
        ) : (
          <Toggle<Value>
            key={option.value}
            value={option.value}
            disabled={option.disabled}
            aria-disabled={option.disabled || undefined}
            className={cn(
              segmentClassName,
              "truncate",
              option.disabled && "pointer-events-none opacity-40",
              option.description
                ? "flex flex-col items-start px-2.5 py-1.5 text-left text-foreground"
                : size === "md"
                  ? "px-2.5 py-1 text-ui"
                  : "p-1 text-meta",
              itemClassName
            )}
          >
            {option.description ? (
              <>
                <span className="text-ui font-medium">{option.label}</span>
                <span className="text-caption text-subtle-foreground">
                  {option.description}
                </span>
              </>
            ) : (
              <span className="inline-flex items-center gap-1.5">
                {option.label}
                {option.count !== undefined && (
                  <>
                    {/* Пробел нужен в доступном имени: «Пресеты 5». */}{" "}
                    <span className="text-caption text-subtle-foreground">
                      {option.count}
                    </span>
                  </>
                )}
              </span>
            )}
          </Toggle>
        )
      )}
    </ToggleGroup>
  );
}

function IconSegment<Value extends string>({
  option,
  icon: SegmentIcon,
}: {
  option: SegmentedOption<Value>;
  icon: ComponentType<{ className?: string }>;
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={<Toggle<Value> value={option.value} />}
        aria-label={option.label}
        className={cn(
          segmentClassName,
          "inline-flex h-6 w-7 items-center justify-center"
        )}
      >
        <SegmentIcon className="size-[15px]" />
      </TooltipTrigger>
      <TooltipContent>{option.label}</TooltipContent>
    </Tooltip>
  );
}

export { SegmentedControl };
