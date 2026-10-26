import { cn } from "@/lib/utils";

/** Дуга-лоадер: шаг или действие выполняется. Цвет задаёт text-*. */
function Spinner({
  label,
  className,
}: {
  /** Подпись для скринридера; без неё лоадер декоративный. */
  label?: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
      strokeLinecap="round"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn("size-3 shrink-0 animate-spin-fast", className)}
    >
      <path d="M12 3a9 9 0 1 1-9 9" />
    </svg>
  );
}

export { Spinner };
