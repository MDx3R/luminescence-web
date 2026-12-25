import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

import { cn } from "@/shared/lib/utils";

const textInputVariants = cva(
  "box-border block h-[var(--row-h)] w-full min-w-0 rounded-sm border border-line-control bg-surface px-[var(--space-3)] font-sans text-body-sm text-ink outline-offset-[var(--focus-ring)] placeholder:text-faint hover:not-disabled:border-line-check focus-visible:outline focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-accent disabled:cursor-default disabled:bg-fill disabled:text-faint disabled:opacity-70 aria-invalid:border-danger",
  {
    variants: {
      inline: {
        true: "h-[var(--palette-row-h)] w-auto flex-1 rounded-none border-0 bg-transparent px-0 focus-visible:outline-none",
        false: "",
      },
    },
    defaultVariants: { inline: false },
  }
);

type TextInputProps = ComponentProps<"input"> &
  VariantProps<typeof textInputVariants> & {
    /** Состояние ошибки валидации: красная рамка и aria-invalid. */
    error?: boolean;
  };

/** Однострочное поле ввода. */
function TextInput({
  className,
  type = "text",
  inline,
  error,
  "aria-invalid": ariaInvalid,
  ...props
}: TextInputProps) {
  return (
    <input
      type={type}
      data-slot="input"
      aria-invalid={error ? true : ariaInvalid}
      className={cn(textInputVariants({ inline }), className)}
      {...props}
    />
  );
}

/** Обёртка для поля ввода с правой кнопкой (например, переключение видимости пароля). */
function TextInputWrap({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "relative flex items-center [&_[data-slot=input]]:w-full [&_[data-slot=input]]:pr-[calc(var(--control-sm)+var(--space-2))]",
        className
      )}
      {...props}
    />
  );
}

export { TextInput, TextInputWrap, textInputVariants, type TextInputProps };
