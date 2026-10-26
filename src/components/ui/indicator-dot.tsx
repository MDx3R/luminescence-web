import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const indicatorDotVariants = cva(
  "pointer-events-none absolute rounded-full bg-warning",
  {
    variants: {
      /** Обводка цветом фона под кнопкой отделяет точку от иконки. */
      ring: {
        chrome: "top-[3px] right-[3px] size-3 border-2 border-chrome",
        background: "top-1 right-1 size-2.5 border-[1.5px] border-background",
        none: "top-1 right-1 size-[7px]",
      },
    },
    defaultVariants: { ring: "none" },
  }
);

/** Янтарная точка на иконке: что-то ждёт внимания. */
function IndicatorDot({
  ring,
  className,
}: VariantProps<typeof indicatorDotVariants> & { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(indicatorDotVariants({ ring }), className)}
    />
  );
}

export { IndicatorDot };
