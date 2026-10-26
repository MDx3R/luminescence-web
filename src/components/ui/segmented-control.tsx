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
};

type SegmentedControlProps<Value extends string> = {
  label: string;
  options: readonly SegmentedOption<Value>[];
  value: Value;
  onValueChange: (value: Value) => void;
  className?: string;
};

const segmentClassName =
  "cursor-pointer rounded-[5px] text-muted-foreground data-pressed:bg-surface data-pressed:text-foreground data-pressed:shadow-node";

/** Переключатель из двух-трёх равных вариантов; один выбран всегда. */
function SegmentedControl<Value extends string>({
  label,
  options,
  value,
  onValueChange,
  className,
}: SegmentedControlProps<Value>) {
  const iconOnly = options.every((option) => option.icon);

  return (
    <ToggleGroup<Value>
      aria-label={label}
      value={[value]}
      onValueChange={([next]) => {
        // Повторный клик снимает выбор в ToggleGroup; здесь вариант остаётся.
        if (next !== undefined) onValueChange(next);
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
            className={cn(
              segmentClassName,
              "truncate",
              option.description
                ? "flex flex-col items-start px-2.5 py-1.5 text-left text-foreground"
                : "p-1 text-meta"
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
              option.label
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
