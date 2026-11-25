import { cn } from "@/lib/utils";

/** Вертикальный разделитель групп кнопок в шапке. */
function ToolbarDivider({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "mx-[var(--space-1)] h-[var(--status)] w-px shrink-0 bg-line-strong",
        className
      )}
    />
  );
}

export { ToolbarDivider };
