import { cn } from "@/shared/lib/utils";

type ToolbarDividerProps = {
  className?: string;
};

/** Вертикальный разделитель групп кнопок в шапке. */
function ToolbarDivider({ className }: ToolbarDividerProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "mx-[var(--space-1)] inline-block h-[var(--status)] w-px shrink-0 bg-line-strong",
        className
      )}
    />
  );
}

export { ToolbarDivider, type ToolbarDividerProps };
