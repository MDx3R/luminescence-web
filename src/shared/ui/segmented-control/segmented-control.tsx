"use client";

import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";

import { cn } from "@/shared/lib/utils";
import { Icon, type IconName } from "@/shared/ui/icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shared/ui/tooltip";

type SegmentedOption<Value extends string> = {
  value: Value;
  label: string;
  /** С описанием вариант становится двухстрочным: название и пояснение. */
  description?: string;
  /** С иконкой вариант — кнопка-иконка, название уходит в подсказку. */
  icon?: IconName;
  /** Счётчик после названия: сколько карточек за вариантом. */
  count?: number;
  /** Вариант виден, но его нельзя выбрать. */
  disabled?: boolean;
};

type SegmentedControlProps<Value extends string> = {
  label: string;
  options: readonly SegmentedOption<Value>[];
  value?: Value;
  onValueChange: (value: Value) => void;
  /** md — переключатель на экране или в шапке окна, а не в панели настроек. */
  size?: "sm" | "md";
  /** Ширина по содержимому вместо растягивания на 100% контейнера. */
  autoWidth?: boolean;
  className?: string;
  /** Классы пункта поверх размера. Нужны, когда макет рисует только эти сегменты. */
  itemClassName?: string;
  /** Отключает всплывающую подсказку у сегментов с иконками. */
  disableTooltip?: boolean;
};

const segmentClassName =
  "flex flex-1 cursor-pointer items-center justify-center gap-[var(--space-1-5)] rounded-sm border-0 bg-transparent p-0 font-normal whitespace-nowrap text-muted outline-offset-[var(--focus-ring)] transition-[background-color,color,box-shadow] duration-[var(--duration-fast)] ease-[var(--ease-standard)] hover:not-disabled:text-ink focus-visible:outline focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-accent disabled:cursor-default disabled:text-muted disabled:opacity-40 data-pressed:bg-surface data-pressed:font-medium data-pressed:text-ink data-pressed:shadow-seg";

/** Переключатель из двух-четырёх равных вариантов; один выбран всегда. */
function SegmentedControl<Value extends string>({
  label,
  options,
  value,
  onValueChange,
  size = "sm",
  autoWidth = false,
  className,
  itemClassName,
  disableTooltip = false,
}: SegmentedControlProps<Value>) {
  return (
    <ToggleGroup<Value>
      aria-label={label}
      value={value === undefined ? [] : [value]}
      onValueChange={([next]) => {
        // Повторный клик снимает выбор в ToggleGroup; здесь вариант остаётся.
        if (next === undefined) return;
        if (options.find((option) => option.value === next)?.disabled) return;
        onValueChange(next);
      }}
      className={cn(
        "box-border flex w-full gap-[var(--space-0-5)] rounded-md bg-fill p-[var(--space-0-5)]",
        autoWidth && "inline-flex w-auto",
        className
      )}
    >
      {options.map((option) =>
        option.icon ? (
          <IconSegment
            key={option.value}
            option={option}
            icon={option.icon}
            disableTooltip={disableTooltip}
            itemClassName={itemClassName}
          />
        ) : (
          <Toggle<Value>
            key={option.value}
            value={option.value}
            disabled={option.disabled}
            aria-disabled={option.disabled || undefined}
            className={cn(
              segmentClassName,
              option.description
                ? "flex-col items-start px-[var(--space-2)] py-[var(--space-1-5)] text-left text-ink"
                : size === "md"
                  ? "h-[var(--seg-h)] px-[var(--space-2)] text-ui-row font-normal"
                  : "h-[var(--seg-h)] px-[var(--space-1-5)] text-ui-meta font-normal",
              autoWidth && "flex-none px-[var(--space-3)]",
              itemClassName
            )}
          >
            {option.description ? (
              <>
                <span className="text-ui-row font-medium">{option.label}</span>
                <span className="text-ui-meta text-subtle">
                  {option.description}
                </span>
              </>
            ) : (
              <span className="inline-flex items-center gap-[var(--space-1-5)]">
                {option.label}
                {option.count !== undefined && (
                  <>
                    {/* Пробел нужен в доступном имени: «Пресеты 5». */}{" "}
                    <span className="text-ui-meta text-subtle">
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
  icon,
  disableTooltip,
  itemClassName,
}: {
  option: SegmentedOption<Value>;
  icon: IconName;
  disableTooltip: boolean;
  itemClassName?: string;
}) {
  const toggle = (
    <Toggle<Value>
      value={option.value}
      disabled={option.disabled}
      aria-disabled={option.disabled || undefined}
      aria-label={option.label}
      className={cn(segmentClassName, "h-[var(--seg-h)] p-0", itemClassName)}
    >
      <Icon name={icon} size="md" />
    </Toggle>
  );

  if (disableTooltip) {
    return toggle;
  }

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Toggle<Value>
            value={option.value}
            disabled={option.disabled}
            aria-disabled={option.disabled || undefined}
          />
        }
        aria-label={option.label}
        className={cn(segmentClassName, "h-[var(--seg-h)] p-0", itemClassName)}
      >
        <Icon name={icon} size="md" />
      </TooltipTrigger>
      <TooltipContent>{option.label}</TooltipContent>
    </Tooltip>
  );
}

export { SegmentedControl, type SegmentedControlProps, type SegmentedOption };
