import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

import { cn } from "@/shared/lib/utils";

const textareaVariants = cva(
  "box-border block [field-sizing:content] h-auto max-h-[var(--textarea-max-h)] min-h-[var(--textarea-min-h)] w-full min-w-0 resize-y overflow-y-auto rounded-sm border border-line-control bg-surface px-[var(--space-3)] py-[var(--space-2)] font-sans text-body-sm text-ink outline-offset-[var(--focus-ring)] placeholder:text-faint hover:not-disabled:border-line-check focus-visible:outline focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-accent disabled:cursor-default disabled:bg-fill disabled:text-faint disabled:opacity-70 aria-invalid:border-danger",
  {
    variants: {
      tall: {
        true: "min-h-[calc(var(--textarea-min-h)*2)]",
        false: "",
      },
    },
    defaultVariants: { tall: false },
  }
);

type TextareaProps = ComponentProps<"textarea"> &
  VariantProps<typeof textareaVariants> & {
    /** Состояние ошибки валидации: красная рамка и aria-invalid. */
    error?: boolean;
  };

/** Многострочное поле с авторостом до max-h и вертикальной прокруткой. */
function Textarea({
  className,
  tall,
  error,
  "aria-invalid": ariaInvalid,
  ...props
}: TextareaProps) {
  return (
    <textarea
      data-slot="textarea"
      aria-invalid={error ? true : ariaInvalid}
      className={cn(textareaVariants({ tall }), className)}
      {...props}
    />
  );
}

export { Textarea, textareaVariants, type TextareaProps };
