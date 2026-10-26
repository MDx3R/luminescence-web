import { cn } from "@/lib/utils";

/** Вертикальный разделитель групп кнопок в шапке. */
function ToolbarDivider({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("mx-1 h-5 w-px shrink-0 bg-border-strong", className)}
    />
  );
}

export { ToolbarDivider };
